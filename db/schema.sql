CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('karyawan','atasan','divisi','hrd')),
  atasan_id INTEGER REFERENCES users(id),
  nomor_hp TEXT
);

CREATE TABLE IF NOT EXISTS requests (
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
);

CREATE TABLE IF NOT EXISTS trips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL REFERENCES requests(id),
  trip_number INTEGER NOT NULL,
  kode_registrasi TEXT,
  registered_at TEXT,
  completed_at TEXT,
  completed_by TEXT CHECK(completed_by IN ('karyawan','auto')),
  UNIQUE(request_id, trip_number)
);

CREATE INDEX IF NOT EXISTS idx_requests_karyawan ON requests(karyawan_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_users_atasan ON users(atasan_id);
CREATE INDEX IF NOT EXISTS idx_trips_request ON trips(request_id);
