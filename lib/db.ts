import { fetchApi } from './api-client'

export type Role = 'karyawan' | 'atasan' | 'divisi' | 'hrd'
export type RequestStatus =
  | 'diajukan'
  | 'disetujui_spv'
  | 'disetujui_atasan'
  | 'disetujui_divisi'
  | 'disetujui_direksi'
  | 'ditolak'
  | 'didaftarkan'
  | 'mobil_operasional'
  | 'selesai'

export interface User {
  id: number
  name: string
  email: string
  password_hash?: string
  role: Role
  atasan_id: number | null
  nomor_hp: string | null
}

export interface Request {
  id: number
  karyawan_id: number
  tanggal_waktu: string
  tujuan: string
  destinasi: string
  nomor_hp: string | null
  jumlah_trip: number
  status: RequestStatus
  catatan_spv: string | null
  catatan_atasan: string | null
  catatan_divisi: string | null
  catatan_direksi: string | null
  decided_by_spv_id: number | null
  decided_by_id: number | null
  decided_by_divisi_id: number | null
  decided_by_direksi_id: number | null
  mobil_nomor: string | null
  mobil_supir: string | null
  mobil_km: number | null
  mobil_assigned_at: string | null
  mobil_assigned_by_id: number | null
  submitted_at: string
  decided_at: string | null
  decided_divisi_at: string | null
  completed_at: string | null
}

export interface Trip {
  id: number
  request_id: number
  trip_number: number
  kode_registrasi: string | null
  registered_at: string | null
  completed_at: string | null
  completed_by: 'karyawan' | 'auto' | null
}

export interface RequestWithKaryawan extends Request {
  karyawan_name: string
  position_level?: string
  superior_level?: string
  next_required_level?: string
}

export interface RequestHistory extends RequestWithKaryawan {
  decided_by_spv_name: string | null
  decided_by_name: string | null
  decided_by_divisi_name: string | null
  decided_by_direksi_name: string | null
  mobil_assigned_by_name: string | null
}

// --- users ---

export async function getUserByEmail(email: string): Promise<User | undefined> {
  try {
    const users = await fetchApi<any[]>('/api/users')
    return users.find((u) => u.email === email)
  } catch {
    return undefined
  }
}

export async function getUserById(id: number): Promise<User | undefined> {
  try {
    return await fetchApi<User>(`/api/users/${id}`)
  } catch {
    return undefined
  }
}

export async function listAtasan(): Promise<User[]> {
  try {
    const users = await fetchApi<User[]>('/api/users')
    return users.filter((u) => u.role === 'atasan')
  } catch {
    return []
  }
}

export async function listDivisi(): Promise<User[]> {
  try {
    const users = await fetchApi<User[]>('/api/users')
    return users.filter((u) => u.role === 'divisi')
  } catch {
    return []
  }
}

export async function listUsersManaged(): Promise<(User & { atasan_name: string | null })[]> {
  try {
    const users = await fetchApi<any[]>('/api/users')
    return users
      .filter((u) => u.role !== 'hrd')
      .map((u) => ({ ...u, atasan_name: u.atasan_name ?? null }))
  } catch {
    return []
  }
}

export async function createUser(input: {
  name: string
  email: string
  passwordHash: string
  role: Role
  atasanId: number | null
  nomorHp: string | null
}): Promise<number> {
  const res = await fetchApi<{ id: number }>('/api/users', {
    method: 'POST',
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      password: 'password123',
      role: input.role,
      nomor_hp: input.nomorHp,
    }),
  })
  return res.id
}

export async function updateUser(
  id: number,
  input: { name: string; email: string; passwordHash: string | null; atasanId: number | null; nomorHp: string | null },
): Promise<void> {
  await fetchApi(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      nomor_hp: input.nomorHp,
    }),
  })
}

export async function getUserDependencyCounts(id: number): Promise<{ requestCount: number; subordinateCount: number }> {
  return { requestCount: 0, subordinateCount: 0 }
}

export async function deleteUser(id: number): Promise<void> {
  await fetchApi(`/api/users/${id}`, { method: 'DELETE' })
}

// --- requests ---

export async function expireStaleTrips(): Promise<void> {}

export async function listRequestsByKaryawan(karyawanId: number): Promise<RequestHistory[]> {
  try {
    return await fetchApi<RequestHistory[]>(`/api/requests?user_id=${karyawanId}&role=karyawan`)
  } catch {
    return []
  }
}

export async function listAllRequestsForHrd(): Promise<RequestHistory[]> {
  try {
    return await fetchApi<RequestHistory[]>('/api/requests')
  } catch {
    return []
  }
}

export async function listPendingRequestsForSpv(spvId: number): Promise<RequestWithKaryawan[]> {
  try {
    return await fetchApi<RequestWithKaryawan[]>('/api/requests?target_level=spv')
  } catch {
    return []
  }
}

export async function listPendingRequestsForAtasan(atasanId: number): Promise<RequestWithKaryawan[]> {
  try {
    return await fetchApi<RequestWithKaryawan[]>('/api/requests?target_level=atasan')
  } catch {
    return []
  }
}

export async function listPendingRequestsForDivisi(divisiId: number): Promise<RequestWithKaryawan[]> {
  try {
    return await fetchApi<RequestWithKaryawan[]>('/api/requests?target_level=divisi')
  } catch {
    return []
  }
}

export async function listPendingRequestsForDireksi(direksiId: number): Promise<RequestWithKaryawan[]> {
  try {
    return await fetchApi<RequestWithKaryawan[]>('/api/requests?target_level=direksi')
  } catch {
    return []
  }
}

export async function listRequestsAwaitingHrdDecision(): Promise<RequestWithKaryawan[]> {
  try {
    const resDivisi = await fetchApi<RequestWithKaryawan[]>('/api/requests?status=disetujui_divisi')
    const resDireksi = await fetchApi<RequestWithKaryawan[]>('/api/requests?status=disetujui_direksi')
    return [...resDivisi, ...resDireksi]
  } catch {
    return []
  }
}

export async function listRequestsAwaitingNextTrip(): Promise<(RequestWithKaryawan & { next_trip_number: number })[]> {
  try {
    const list = await fetchApi<any[]>('/api/requests?status=didaftarkan')
    return list.map((r) => ({ ...r, next_trip_number: 1 }))
  } catch {
    return []
  }
}

export async function listActiveTripRequests(): Promise<
  (RequestWithKaryawan & {
    active_trip_number: number
    active_kode_registrasi: string
    active_registered_at: string
  })[]
> {
  try {
    const list = await fetchApi<any[]>('/api/requests?status=didaftarkan')
    return list.map((r) => {
      const activeTrip = (r.trips || []).find((t: any) => t.kode_registrasi && !t.completed_at)
      return {
        ...r,
        active_trip_number: activeTrip?.trip_number ?? 1,
        active_kode_registrasi: activeTrip?.kode_registrasi ?? '',
        active_registered_at: activeTrip?.registered_at ?? r.submitted_at,
      }
    })
  } catch {
    return []
  }
}

export async function getRequestById(id: number): Promise<Request | undefined> {
  try {
    return await fetchApi<Request>(`/api/requests/${id}`)
  } catch (e) {
    console.error(`[getRequestById] Failed to fetch request ${id}:`, e)
    return undefined
  }
}

export async function getRequestHistoryById(id: number): Promise<RequestHistory | undefined> {
  try {
    return await fetchApi<RequestHistory>(`/api/requests/${id}`)
  } catch {
    return undefined
  }
}

export async function listTripsForRequest(requestId: number): Promise<Trip[]> {
  try {
    const req = await fetchApi<any>(`/api/requests/${requestId}`)
    return req.trips || []
  } catch {
    return []
  }
}

export async function getActiveTripForRequest(requestId: number): Promise<Trip | undefined> {
  try {
    const req = await fetchApi<any>(`/api/requests/${requestId}`)
    return (req.trips || []).find((t: any) => t.kode_registrasi && !t.completed_at)
  } catch {
    return undefined
  }
}

export async function hasActiveRequest(karyawanId: number): Promise<boolean> {
  try {
    const reqs = await listRequestsByKaryawan(karyawanId)
    return reqs.some((r) => r.status !== 'selesai' && r.status !== 'ditolak' && r.status !== 'mobil_operasional')
  } catch {
    return false
  }
}

export async function createRequest(input: {
  karyawanId: number
  transactionType: string
  tanggalWaktu: string
  tujuan: string
  destinasi: string
  nomorHp: string
  jumlahTrip: number
  kodeReferensi?: string
}): Promise<number> {
  const res = await fetchApi<{ id: number }>('/api/requests', {
    method: 'POST',
    body: JSON.stringify({
      karyawan_id: input.karyawanId,
      transaction_type: input.transactionType,
      tanggal_waktu: input.tanggalWaktu,
      tujuan: input.tujuan,
      destinasi: input.destinasi,
      nomor_hp: input.nomorHp,
      jumlah_trip: input.jumlahTrip,
      kode_referensi: input.kodeReferensi ?? '',
    }),
  })
  return res.id
}

export async function updateRequest(
  id: number,
  karyawanId: number,
  input: {
    transactionType?: string
    tanggalWaktu: string
    tujuan: string
    destinasi: string
    nomorHp: string
    jumlahTrip: number
    kodeReferensi?: string
  },
): Promise<boolean> {
  try {
    await fetchApi(`/api/requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        transaction_type: input.transactionType,
        tanggal_waktu: input.tanggalWaktu,
        tujuan: input.tujuan,
        destinasi: input.destinasi,
        nomor_hp: input.nomorHp,
        jumlah_trip: input.jumlahTrip,
        kode_referensi: input.kodeReferensi ?? '',
      }),
    })
    return true
  } catch {
    return false
  }
}

export async function decideSpv(id: number, approve: boolean, catatan: string | null, decidedById: number): Promise<void> {
  await fetchApi(`/api/requests/${id}/decide-spv`, {
    method: 'POST',
    body: JSON.stringify({ approve, catatan, decided_by_id: decidedById }),
  })
}

export async function decideRequest(id: number, approve: boolean, catatan: string | null, decidedById: number): Promise<void> {
  await fetchApi(`/api/requests/${id}/decide-atasan`, {
    method: 'POST',
    body: JSON.stringify({ approve, catatan, decided_by_id: decidedById }),
  })
}

export async function decideDivisi(id: number, approve: boolean, catatan: string | null, decidedByDivisiId: number): Promise<void> {
  await fetchApi(`/api/requests/${id}/decide-divisi`, {
    method: 'POST',
    body: JSON.stringify({ approve, catatan, decided_by_id: decidedByDivisiId }),
  })
}

export async function decideDireksi(id: number, approve: boolean, catatan: string | null, decidedByDireksiId: number): Promise<void> {
  await fetchApi(`/api/requests/${id}/decide-direksi`, {
    method: 'POST',
    body: JSON.stringify({ approve, catatan, decided_by_id: decidedByDireksiId }),
  })
}

export async function registerGoCorpTrip(requestId: number, kodeRegistrasi: string): Promise<void> {
  await fetchApi(`/api/requests/${requestId}/register-trip`, {
    method: 'POST',
    body: JSON.stringify({ kode_registrasi: kodeRegistrasi }),
  })
}

export async function assignMobilOperasional(
  requestId: number,
  input: { nomorMobil: string; namaSupir: string; kmMobil: number },
  assignedById: number,
): Promise<void> {
  await fetchApi(`/api/requests/${requestId}/assign-vehicle`, {
    method: 'POST',
    body: JSON.stringify({
      nomor_mobil: input.nomorMobil,
      nama_supir: input.namaSupir,
      km_mobil: input.kmMobil,
      assigned_by_id: assignedById,
    }),
  })
}

export async function completeTrip(tripId: number, completedBy: 'karyawan' | 'auto'): Promise<void> {
  await fetchApi(`/api/trips/${tripId}/complete`, { method: 'POST' })
}
