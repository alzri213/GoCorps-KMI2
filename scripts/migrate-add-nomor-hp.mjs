import DatabaseSync from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')

const db = new DatabaseSync(dbPath)

const columns = db.prepare('PRAGMA table_info(requests)').all()
const hasColumn = columns.some((c) => c.name === 'nomor_hp')

if (hasColumn) {
  console.log('Kolom nomor_hp sudah ada, tidak ada yang perlu dimigrasikan.')
} else {
  db.exec('ALTER TABLE requests ADD COLUMN nomor_hp TEXT')
  console.log('Kolom nomor_hp berhasil ditambahkan ke tabel requests.')
  console.log('Catatan: pengajuan lama akan menampilkan nomor HP kosong karena data itu belum pernah dikumpulkan.')
}

db.close()
