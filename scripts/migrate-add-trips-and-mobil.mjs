import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, '..', 'db', 'gocorp.db')

const db = new Database(dbPath)

const requestsColumns = db.prepare('PRAGMA table_info(requests)').all()
const hasJumlahTrip = requestsColumns.some((c) => c.name === 'jumlah_trip')
const tripsTableExists = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'trips'")
  .get()

if (hasJumlahTrip && tripsTableExists) {
  console.log('Migrasi sudah pernah dijalankan, tidak ada yang perlu dilakukan.')
  db.close()
  process.exit(0)
}

db.pragma('foreign_keys = OFF')

const migrate = db.transaction(() => {
  if (!hasJumlahTrip) {
    const oldRows = db.prepare('SELECT * FROM requests').all()

    db.exec(`
      CREATE TABLE requests_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        karyawan_id INTEGER NOT NULL REFERENCES users(id),
        tanggal_waktu TEXT NOT NULL,
        tujuan TEXT NOT NULL,
        destinasi TEXT NOT NULL,
        nomor_hp TEXT,
        jumlah_trip INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'diajukan'
          CHECK(status IN ('diajukan','ditolak','disetujui_atasan','disetujui_divisi','didaftarkan','mobil_operasional','selesai')),
        catatan_atasan TEXT,
        catatan_divisi TEXT,
        decided_by_id INTEGER REFERENCES users(id),
        decided_by_divisi_id INTEGER REFERENCES users(id),
        mobil_nomor TEXT,
        mobil_supir TEXT,
        mobil_km INTEGER,
        mobil_assigned_at TEXT,
        mobil_assigned_by_id INTEGER REFERENCES users(id),
        submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
        decided_at TEXT,
        decided_divisi_at TEXT,
        completed_at TEXT
      )
    `)

    const insert = db.prepare(`
      INSERT INTO requests_new (
        id, karyawan_id, tanggal_waktu, tujuan, destinasi, nomor_hp, jumlah_trip,
        status, catatan_atasan, catatan_divisi, decided_by_id, decided_by_divisi_id,
        submitted_at, decided_at, decided_divisi_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const r of oldRows) {
      insert.run(
        r.id, r.karyawan_id, r.tanggal_waktu, r.tujuan, r.destinasi, r.nomor_hp,
        r.status, r.catatan_atasan, r.catatan_divisi, r.decided_by_id, r.decided_by_divisi_id,
        r.submitted_at, r.decided_at, r.decided_divisi_at, r.completed_at,
      )
    }

    db.exec('DROP TABLE requests')
    db.exec('ALTER TABLE requests_new RENAME TO requests')

    db.exec('CREATE INDEX IF NOT EXISTS idx_requests_karyawan ON requests(karyawan_id)')
    db.exec('CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status)')

    console.log(`Tabel requests direkonstruksi (${oldRows.length} baris dipindahkan). kode_registrasi/registered_at lama dibuang karena kosong (tidak ada trip yang pernah terdaftar sebelum fitur ini).`)
  }

  if (!tripsTableExists) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id INTEGER NOT NULL REFERENCES requests(id),
        trip_number INTEGER NOT NULL,
        kode_registrasi TEXT,
        registered_at TEXT,
        completed_at TEXT,
        completed_by TEXT CHECK(completed_by IN ('karyawan','auto')),
        UNIQUE(request_id, trip_number)
      )
    `)
    db.exec('CREATE INDEX IF NOT EXISTS idx_trips_request ON trips(request_id)')
    console.log('Tabel trips dibuat.')
  }
})

migrate()

db.pragma('foreign_keys = ON')

const afterCount = db.prepare('SELECT COUNT(*) AS c FROM requests').get()
console.log('Migrasi selesai. Jumlah baris requests sekarang:', afterCount.c)

db.close()
