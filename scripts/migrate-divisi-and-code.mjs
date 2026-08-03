import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')

const db = new Database(dbPath)

const requestsColumns = db.prepare('PRAGMA table_info(requests)').all()
const alreadyMigrated = requestsColumns.some((c) => c.name === 'kode_registrasi')

if (alreadyMigrated) {
  console.log('Migrasi sudah pernah dijalankan (kolom kode_registrasi sudah ada). Tidak ada yang dilakukan.')
  db.close()
  process.exit(0)
}

console.log('Menjalankan migrasi: level approval Divisi + kode registrasi Gojek...')

// Rekonstruksi tabel (drop+rename) butuh FK checks nonaktif sementara, sesuai
// rekomendasi resmi SQLite untuk migrasi skema yang melibatkan tabel yang direferensikan.
db.pragma('foreign_keys = OFF')

const migrate = db.transaction(() => {
  // --- users: tambah role 'divisi' ---
  db.exec(`
    CREATE TABLE users_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('karyawan','atasan','divisi','hrd')),
      atasan_id INTEGER REFERENCES users(id)
    )
  `)
  db.exec('INSERT INTO users_new SELECT * FROM users')
  db.exec('DROP TABLE users')
  db.exec('ALTER TABLE users_new RENAME TO users')

  // --- requests: status baru (disetujui -> disetujui_atasan/disetujui_divisi) + kolom baru ---
  db.exec(`
    CREATE TABLE requests_new (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      karyawan_id INTEGER NOT NULL REFERENCES users(id),
      tanggal_waktu TEXT NOT NULL,
      tujuan TEXT NOT NULL,
      destinasi TEXT NOT NULL,
      nomor_hp TEXT,
      status TEXT NOT NULL DEFAULT 'diajukan'
        CHECK(status IN ('diajukan','ditolak','disetujui_atasan','disetujui_divisi','didaftarkan','selesai')),
      catatan_atasan TEXT,
      catatan_divisi TEXT,
      kode_registrasi TEXT,
      submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      decided_at TEXT,
      decided_divisi_at TEXT,
      registered_at TEXT,
      completed_at TEXT
    )
  `)
  db.exec(`
    INSERT INTO requests_new
      (id, karyawan_id, tanggal_waktu, tujuan, destinasi, nomor_hp, status, catatan_atasan, submitted_at, decided_at, registered_at, completed_at)
    SELECT
      id, karyawan_id, tanggal_waktu, tujuan, destinasi, nomor_hp,
      CASE status WHEN 'disetujui' THEN 'disetujui_divisi' ELSE status END,
      catatan_atasan, submitted_at, decided_at, registered_at, completed_at
    FROM requests
  `)
  db.exec('DROP TABLE requests')
  db.exec('ALTER TABLE requests_new RENAME TO requests')

  db.exec('CREATE INDEX IF NOT EXISTS idx_requests_karyawan ON requests(karyawan_id)')
  db.exec('CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status)')
  db.exec('CREATE INDEX IF NOT EXISTS idx_users_atasan ON users(atasan_id)')
})

migrate()
db.pragma('foreign_keys = ON')

console.log('Skema berhasil dimigrasikan.')

// --- data demo: 1 akun Divisi, membawahi Budi Santoso & Siti Rahayu ---
const DIVISI_EMAIL = 'divisi1@gocorp.local'
const DIVISI_PASSWORD = 'password123'

let divisi = db.prepare('SELECT id FROM users WHERE email = ?').get(DIVISI_EMAIL)
if (!divisi) {
  const passwordHash = bcrypt.hashSync(DIVISI_PASSWORD, 10)
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, atasan_id) VALUES (?, ?, ?, ?, ?)')
    .run('Hendra Wijaya', DIVISI_EMAIL, passwordHash, 'divisi', null)
  divisi = { id: Number(result.lastInsertRowid) }
  console.log(`Akun Divisi demo dibuat: ${DIVISI_EMAIL} / ${DIVISI_PASSWORD}`)
} else {
  console.log('Akun Divisi demo sudah ada, tidak dibuat ulang.')
}

const updateAtasan = db.prepare(
  "UPDATE users SET atasan_id = ? WHERE email IN ('budi.atasan@gocorp.local','siti.atasan@gocorp.local') AND atasan_id IS NULL",
)
const result = updateAtasan.run(divisi.id)
console.log(`  ${result.changes} akun Atasan dikaitkan ke Divisi demo (yang sebelumnya belum punya Divisi).`)

db.close()
console.log('\nSelesai.')
