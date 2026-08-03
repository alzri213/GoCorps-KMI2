import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')

const db = new Database(dbPath)

const columns = db.prepare('PRAGMA table_info(requests)').all()
const names = columns.map((c) => c.name)

if (!names.includes('decided_by_id')) {
  db.exec('ALTER TABLE requests ADD COLUMN decided_by_id INTEGER REFERENCES users(id)')
  console.log('Kolom decided_by_id berhasil ditambahkan ke tabel requests.')
} else {
  console.log('Kolom decided_by_id sudah ada, dilewati.')
}

if (!names.includes('decided_by_divisi_id')) {
  db.exec('ALTER TABLE requests ADD COLUMN decided_by_divisi_id INTEGER REFERENCES users(id)')
  console.log('Kolom decided_by_divisi_id berhasil ditambahkan ke tabel requests.')
} else {
  console.log('Kolom decided_by_divisi_id sudah ada, dilewati.')
}

console.log('Catatan: baris lama (sebelum migrasi ini) akan kosong pada kedua kolom ini — riwayat siapa yang memutuskan untuk data lama tidak bisa direkonstruksi secara pasti.')

db.close()
