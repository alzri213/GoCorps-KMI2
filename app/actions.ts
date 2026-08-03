'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import {
  getUserByEmail,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserDependencyCounts,
  createRequest,
  updateRequest,
  getRequestById,
  decideSpv,
  decideRequest,
  decideDivisi,
  decideDireksi,
  registerGoCorpTrip,
  assignMobilOperasional,
  completeTrip,
  getActiveTripForRequest,
  hasActiveRequest,
  type Role,
} from '@/lib/db'
import { setSessionCookie, clearSessionCookie, getSession, roleHomePath } from '@/lib/auth'

export interface ActionState {
  error?: string
}

// --- auth ---

const loginSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})

export async function loginAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const rawUsername = formData.get('username') || formData.get('email')
  const parsed = loginSchema.safeParse({
    username: rawUsername,
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Data tidak valid' }
  }

  // Authenticate via backend API (Laravel). Backend will validate credentials
  // against CompanyPortalData_DEV.AdminUserAccount table.
  const backend = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:8000'
  try {
    const resp = await fetch(`${backend}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: parsed.data.username, password: parsed.data.password }),
      cache: 'no-store',
    })

    if (!resp.ok) {
      const errJson = await resp.json().catch(() => ({}))
      return { error: errJson.message ?? 'Email atau password salah' }
    }

    const json = await resp.json()
    const user = json.user
    const role = (json.company_role as Role) ?? 'karyawan'
    const userLevel = (json.user_level as string) ?? null

    await setSessionCookie({ userId: user.id, role, name: user.name, userLevel })
    redirect(roleHomePath(role))
  } catch (err: any) {
    if (err?.digest?.startsWith('NEXT_REDIRECT')) {
      throw err
    }
    return { error: err.message ?? 'Gagal terhubung ke backend server' }
  }
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie()
  redirect('/login')
}

// --- karyawan: submit request ---

const phoneRegex = /^(\+62|62|0)8[0-9]{7,12}$/

const submitRequestSchema = z.object({
  transactionType: z.enum(['gocar', 'gofood'], { message: 'Pilih jenis transaksi' }),
  tanggalWaktu: z.string().min(1, 'Tanggal/waktu tugas wajib diisi'),
  tujuan: z.string().trim().min(1, 'Tujuan/keperluan wajib diisi').max(500),
  destinasi: z.string().trim().min(1, 'Destinasi wajib diisi').max(300),
  nomorHp: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => phoneRegex.test(v), 'Format nomor HP tidak valid (contoh: 08123456789)'),
  jumlahTrip: z.coerce.number().int().min(1, 'Jumlah trip minimal 1').max(30, 'Jumlah trip maksimal 30'),
  kodeReferensi: z.string().trim().max(100).optional(),
})

export async function submitRequestAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) {
    return { error: 'Sesi tidak valid, silakan login ulang.' }
  }
  const parsed = submitRequestSchema.safeParse({
    transactionType: formData.get('transactionType'),
    tanggalWaktu: formData.get('tanggalWaktu'),
    tujuan: formData.get('tujuan'),
    destinasi: formData.get('destinasi'),
    nomorHp: formData.get('nomorHp'),
    jumlahTrip: formData.get('jumlahTrip'),
    kodeReferensi: formData.get('kodeReferensi') || undefined,
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Data tidak valid' }
  }
  if (await hasActiveRequest(session.userId)) {
    return { error: 'Anda masih punya pengajuan yang belum tuntas. Selesaikan (tandai Selesai) dulu sebelum mengajukan yang baru.' }
  }
  await createRequest({
    karyawanId: session.userId,
    transactionType: parsed.data.transactionType,
    tanggalWaktu: parsed.data.tanggalWaktu,
    tujuan: parsed.data.tujuan,
    destinasi: parsed.data.destinasi,
    nomorHp: parsed.data.nomorHp,
    jumlahTrip: parsed.data.jumlahTrip,
    kodeReferensi: parsed.data.kodeReferensi ?? '',
  })
  revalidatePath('/karyawan')
  redirect('/karyawan')
}

const updateRequestSchema = submitRequestSchema.extend({
  requestId: z.coerce.number().int().positive(),
})

export async function updateRequestAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) {
    return { error: 'Sesi tidak valid, silakan login ulang.' }
  }
  const parsed = updateRequestSchema.safeParse({
    requestId: formData.get('requestId'),
    transactionType: formData.get('transactionType'),
    tanggalWaktu: formData.get('tanggalWaktu'),
    tujuan: formData.get('tujuan'),
    destinasi: formData.get('destinasi'),
    nomorHp: formData.get('nomorHp'),
    jumlahTrip: formData.get('jumlahTrip'),
    kodeReferensi: formData.get('kodeReferensi') || undefined,
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Data tidak valid' }
  }
  const updated = await updateRequest(parsed.data.requestId, session.userId, {
    transactionType: parsed.data.transactionType,
    tanggalWaktu: parsed.data.tanggalWaktu,
    tujuan: parsed.data.tujuan,
    destinasi: parsed.data.destinasi,
    nomorHp: parsed.data.nomorHp,
    jumlahTrip: parsed.data.jumlahTrip,
    kodeReferensi: parsed.data.kodeReferensi ?? '',
  })
  if (!updated) {
    return { error: 'Pengajuan ini sudah tidak bisa diedit (mungkin sudah diproses dept. head).' }
  }
  revalidatePath('/karyawan')
  redirect('/karyawan')
}

// --- atasan: approve / reject ---

const decideSchema = z.object({
  requestId: z.coerce.number().int().positive(),
  decision: z.enum(['approve', 'reject']),
  catatan: z.string().trim().max(500).optional(),
})

export async function decideSpvAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session) {
    throw new Error('Tidak diizinkan')
  }
  const parsed = decideSchema.parse({
    requestId: formData.get('requestId'),
    decision: formData.get('decision'),
    catatan: formData.get('catatan') || undefined,
  })
  await decideSpv(parsed.requestId, parsed.decision === 'approve', parsed.catatan ?? null, session.userId)
  revalidatePath('/atasan')
}

export async function decideRequestAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session || session.role !== 'atasan') {
    throw new Error('Tidak diizinkan')
  }
  const parsed = decideSchema.parse({
    requestId: formData.get('requestId'),
    decision: formData.get('decision'),
    catatan: formData.get('catatan') || undefined,
  })
  await decideRequest(parsed.requestId, parsed.decision === 'approve', parsed.catatan ?? null, session.userId)
  revalidatePath('/atasan')
}

// --- divisi: approve / reject ---

export async function decideDivisiAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session || session.role !== 'divisi') {
    throw new Error('Tidak diizinkan')
  }
  const parsed = decideSchema.parse({
    requestId: formData.get('requestId'),
    decision: formData.get('decision'),
    catatan: formData.get('catatan') || undefined,
  })
  await decideDivisi(parsed.requestId, parsed.decision === 'approve', parsed.catatan ?? null, session.userId)
  revalidatePath('/divisi')
}

export async function decideDireksiAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session) {
    throw new Error('Tidak diizinkan')
  }
  const parsed = decideSchema.parse({
    requestId: formData.get('requestId'),
    decision: formData.get('decision'),
    catatan: formData.get('catatan') || undefined,
  })
  await decideDireksi(parsed.requestId, parsed.decision === 'approve', parsed.catatan ?? null, session.userId)
  revalidatePath('/hrd')
}

// --- hrd: choose GoCorp vs Mobil Operasional ---

const requestIdSchema = z.object({ requestId: z.coerce.number().int().positive() })

const registerGoCorpTripSchema = requestIdSchema.extend({
  kodeRegistrasi: z.string().trim().min(1, 'Kode registrasi wajib diisi').max(100),
})

export async function registerGoCorpTripAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session || session.role !== 'hrd') {
    throw new Error('Tidak diizinkan')
  }
  const parsed = registerGoCorpTripSchema.parse({
    requestId: formData.get('requestId'),
    kodeRegistrasi: formData.get('kodeRegistrasi'),
  })
  const req = await getRequestById(parsed.requestId)
  if (!req || (req.status !== 'disetujui_divisi' && req.status !== 'didaftarkan')) {
    throw new Error('Pengajuan tidak ditemukan atau bukan status yang bisa didaftarkan')
  }
  await registerGoCorpTrip(parsed.requestId, parsed.kodeRegistrasi)
  revalidatePath('/hrd')
}

const assignMobilOperasionalSchema = requestIdSchema.extend({
  nomorMobil: z.string().trim().min(1, 'Nomor mobil wajib diisi').max(50),
  namaSupir: z.string().trim().min(1, 'Nama supir wajib diisi').max(200),
  kmMobil: z.coerce.number().int().min(0, 'Angka kilometer tidak valid'),
})

export async function assignMobilOperasionalAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session || session.role !== 'hrd') {
    throw new Error('Tidak diizinkan')
  }
  const parsed = assignMobilOperasionalSchema.parse({
    requestId: formData.get('requestId'),
    nomorMobil: formData.get('nomorMobil'),
    namaSupir: formData.get('namaSupir'),
    kmMobil: formData.get('kmMobil'),
  })
  const req = await getRequestById(parsed.requestId)
  if (!req || req.status !== 'disetujui_divisi') {
    throw new Error('Pengajuan tidak ditemukan atau bukan status disetujui divisi')
  }
  await assignMobilOperasional(
    parsed.requestId,
    { nomorMobil: parsed.nomorMobil, namaSupir: parsed.namaSupir, kmMobil: parsed.kmMobil },
    session.userId,
  )
  revalidatePath('/hrd')
}

// --- karyawan: mark trip done ---

export async function completeTripAction(formData: FormData): Promise<void> {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) {
    throw new Error('Tidak diizinkan')
  }
  const parsed = requestIdSchema.parse({ requestId: formData.get('requestId') })
  const req = await getRequestById(parsed.requestId)
  if (!req || Number(req.karyawan_id) !== Number(session.userId) || req.status !== 'didaftarkan') {
    throw new Error('Pengajuan tidak ditemukan atau bukan status aktif di GoCorp')
  }
  const trip = await getActiveTripForRequest(parsed.requestId)
  if (!trip) {
    throw new Error('Tidak ada trip yang sedang aktif untuk ditandai selesai')
  }
  await completeTrip(trip.id, 'karyawan')
  revalidatePath('/karyawan')
}

// --- hrd: user management ---

const nomorHpSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ''))
  .refine((v) => phoneRegex.test(v), 'Format nomor HP tidak valid (contoh: 08123456789)')
  .optional()

const createUserSchema = z
  .object({
    name: z.string().trim().min(1, 'Nama wajib diisi').max(200),
    email: z.string().trim().email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    role: z.enum(['karyawan', 'atasan', 'divisi']),
    atasanId: z.coerce.number().int().positive().optional(),
    nomorHp: nomorHpSchema,
  })

export async function createUserAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()
  if (!session || session.role !== 'hrd') {
    return { error: 'Sesi tidak valid, silakan login ulang.' }
  }
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    role: formData.get('role'),
    atasanId: formData.get('atasanId') || undefined,
    nomorHp: formData.get('nomorHp') || undefined,
  }
  const parsed = createUserSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Data tidak valid' }
  }
  if (await getUserByEmail(parsed.data.email)) {
    return { error: 'Email sudah terdaftar' }
  }
  await createUser({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: parsed.data.password,
    role: parsed.data.role as Role,
    atasanId: parsed.data.role === 'divisi' ? null : (parsed.data.atasanId ?? null),
    nomorHp: parsed.data.role === 'karyawan' ? (parsed.data.nomorHp ?? null) : null,
  })
  revalidatePath('/hrd/karyawan')
  return {}
}

const updateUserSchema = z.object({
  userId: z.coerce.number().int().positive(),
  name: z.string().trim().min(1, 'Nama wajib diisi').max(200),
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().trim().min(6, 'Password minimal 6 karakter').optional(),
  atasanId: z.coerce.number().int().positive().optional(),
  nomorHp: nomorHpSchema,
})

export async function updateUserAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()
  if (!session || session.role !== 'hrd') {
    return { error: 'Sesi tidak valid, silakan login ulang.' }
  }
  const parsed = updateUserSchema.safeParse({
    userId: formData.get('userId'),
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password') || undefined,
    atasanId: formData.get('atasanId') || undefined,
    nomorHp: formData.get('nomorHp') || undefined,
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Data tidak valid' }
  }
  const target = await getUserById(parsed.data.userId)
  if (!target || target.role === 'hrd') {
    return { error: 'Akun tidak ditemukan' }
  }
  const existing = await getUserByEmail(parsed.data.email)
  if (existing && existing.id !== target.id) {
    return { error: 'Email sudah dipakai akun lain' }
  }
  await updateUser(target.id, {
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash: parsed.data.password ?? null,
    atasanId: target.role === 'divisi' ? null : (parsed.data.atasanId ?? null),
    nomorHp: target.role === 'karyawan' ? (parsed.data.nomorHp ?? null) : null,
  })
  revalidatePath('/hrd/karyawan')
  redirect('/hrd/karyawan')
}

const deleteUserSchema = z.object({ userId: z.coerce.number().int().positive() })

export async function deleteUserAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()
  if (!session || session.role !== 'hrd') {
    return { error: 'Sesi tidak valid, silakan login ulang.' }
  }
  const parsed = deleteUserSchema.safeParse({ userId: formData.get('userId') })
  if (!parsed.success) {
    return { error: 'Data tidak valid' }
  }
  const target = await getUserById(parsed.data.userId)
  if (!target || target.role === 'hrd') {
    return { error: 'Akun tidak ditemukan' }
  }
  await deleteUser(target.id)
  revalidatePath('/hrd/karyawan')
  return {}
}
