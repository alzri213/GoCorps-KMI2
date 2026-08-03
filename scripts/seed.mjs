import DatabaseSync from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')
const DEV_PASSWORD = 'password123'

const db = new DatabaseSync(dbPath)

function upsertUser({ name, email, password, role, atasanEmail }) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (existing) {
    console.log(`  (sudah ada) ${role.padEnd(8)} ${email}`)
    return existing.id
  }
  const atasanId = atasanEmail
    ? db.prepare('SELECT id FROM users WHERE email = ?').get(atasanEmail)?.id ?? null
    : null
  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, atasan_id) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, passwordHash, role, atasanId)
  console.log(`  (baru)      ${role.padEnd(8)} ${email} / ${password}`)
  return Number(result.lastInsertRowid)
}

console.log('Membuat akun dummy...')

upsertUser({ name: 'Admin HRD', email: 'hrd@gocorp.local', password: 'admin123', role: 'hrd' })

upsertUser({ name: 'Budi Santoso', email: 'budi.atasan@gocorp.local', password: DEV_PASSWORD, role: 'atasan' })
upsertUser({ name: 'Siti Rahayu', email: 'siti.atasan@gocorp.local', password: DEV_PASSWORD, role: 'atasan' })

upsertUser({
  name: 'Andi Wijaya',
  email: 'andi@gocorp.local',
  password: DEV_PASSWORD,
  role: 'karyawan',
  atasanEmail: 'budi.atasan@gocorp.local',
})
const dewiId = upsertUser({
  name: 'Dewi Lestari',
  email: 'dewi@gocorp.local',
  password: DEV_PASSWORD,
  role: 'karyawan',
  atasanEmail: 'budi.atasan@gocorp.local',
})
const rudiId = upsertUser({
  name: 'Rudi Hartono',
  email: 'rudi@gocorp.local',
  password: DEV_PASSWORD,
  role: 'karyawan',
  atasanEmail: 'siti.atasan@gocorp.local',
})

console.log('\nMembuat contoh pengajuan (satu untuk tiap status)...')

const existingRequests = db.prepare('SELECT COUNT(*) AS n FROM requests').get()
if (existingRequests.n > 0) {
  console.log('  (dilewati) sudah ada data pengajuan di database.')
} else {
  const insert = db.prepare(
    `INSERT INTO requests
      (karyawan_id, tanggal_waktu, tujuan, destinasi, status, catatan_atasan, submitted_at, decided_at, registered_at, completed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )

  const now = Date.now()
  const daysAgo = (n) => new Date(now - n * 86400000).toISOString().slice(0, 19).replace('T', ' ')

  insert.run(
    // 1) baru diajukan, menunggu atasan
    rudiId, '2026-08-02T09:00', 'Meeting dengan vendor', 'Kantor vendor, Sudirman',
    'diajukan', null, daysAgo(0), null, null, null,
  )
  insert.run(
    // 2) disetujui atasan, menunggu HRD daftarkan
    dewiId, '2026-08-01T13:00', 'Antar dokumen ke klien', 'Kantor klien, Kuningan',
    'disetujui', 'Silakan, jangan lupa laporan setelahnya.', daysAgo(2), daysAgo(1), null, null,
  )
  insert.run(
    // 3) sudah didaftarkan HRD, sedang aktif dipakai
    rudiId, '2026-07-30T08:30', 'Kunjungan ke gudang', 'Gudang Cikarang',
    'didaftarkan', 'Disetujui.', daysAgo(4), daysAgo(3), daysAgo(2), null,
  )
  insert.run(
    // 4) selesai, sudah dinonaktifkan HRD
    dewiId, '2026-07-25T10:00', 'Survei lokasi', 'Bandung',
    'selesai', 'Disetujui.', daysAgo(7), daysAgo(6), daysAgo(6), daysAgo(4),
  )
  insert.run(
    // 5) ditolak atasan
    rudiId, '2026-07-26T09:00', 'Keperluan pribadi terselubung', 'Mall Kelapa Gading',
    'ditolak', 'Bukan keperluan dinas, ditolak.', daysAgo(6), daysAgo(5), null, null,
  )

  console.log('  5 contoh pengajuan dibuat (diajukan, disetujui, didaftarkan, selesai, ditolak).')
}

db.close()

console.log('\nSelesai. Login sebagai HRD (hrd@gocorp.local / admin123) untuk kelola akun lainnya.')
