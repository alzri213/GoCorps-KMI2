import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')

const db = new Database(dbPath)

const columns = db.prepare('PRAGMA table_info(users)').all()
const hasColumn = columns.some((c) => c.name === 'nomor_hp')

if (hasColumn) {
  console.log('Kolom nomor_hp di tabel users sudah ada, tidak ada yang perlu dimigrasikan.')
} else {
  db.exec('ALTER TABLE users ADD COLUMN nomor_hp TEXT')
  console.log('Kolom nomor_hp berhasil ditambahkan ke tabel users.')
  console.log('Catatan: akun karyawan yang sudah ada akan kosong nomor HP-nya sampai diisi lewat Edit Akun.')
}

db.close()
