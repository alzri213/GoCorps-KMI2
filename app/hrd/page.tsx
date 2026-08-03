import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import {
  listRequestsAwaitingHrdDecision,
  listRequestsAwaitingNextTrip,
  listActiveTripRequests,
  listPendingRequestsForDireksi,
} from '@/lib/db'
import { formatDateTime, formatTripDateTime, formatExpiryTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import Avatar from '@/app/components/Avatar'
import MapsLink from '@/app/components/MapsLink'
import { registerGoCorpTripAction, assignMobilOperasionalAction, decideDireksiAction } from '@/app/actions'

const inputStyle = { width: '100%', padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--border)', fontSize: 12.5 }

export default async function HrdPage() {
  const session = await getSession()
  if (!session || session.role !== 'hrd') redirect('/login')

  const direksiRequests = await listPendingRequestsForDireksi(session.userId)
  const awaitingDecision = await listRequestsAwaitingHrdDecision()
  const awaitingNextTrip = await listRequestsAwaitingNextTrip()
  const activeTrips = await listActiveTripRequests()

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="stat-grid">
          <div className="stat-tile">
            <div className="stat-label">Menunggu Tindakan</div>
            <div className="stat-value accent-brand">{awaitingDecision.length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Menunggu Direksi</div>
            <div className="stat-value accent-warning">{direksiRequests.length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Menunggu Trip Berikutnya</div>
            <div className="stat-value accent-info">{awaitingNextTrip.length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Aktif di GoCorp</div>
            <div className="stat-value accent-good">{activeTrips.length}</div>
          </div>
        </div>

        {/* Section 0: Fresh approvals from Direksi (Rules 3 — Manager under Direksi, 1x approval) */}
        <div className="card">
          <h2>Antrian Persetujuan Direksi</h2>
          <p className="card-sub">Pengajuan dari Manager (yang atasan langsungnya Direksi) menunggu persetujuan 1x Direksi</p>

          {direksiRequests.length === 0 && (
            <p className="footer-note">Tidak ada pengajuan yang menunggu persetujuan Direksi saat ini.</p>
          )}

          {direksiRequests.map((r) => (
            <form action={decideDireksiAction} key={r.id} className="card" style={{ background: 'var(--page-plane)' }}>
              <input type="hidden" name="requestId" value={r.id} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                <div className="avatar-row">
                  <Avatar name={r.karyawan_name} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.karyawan_name}</div>
                    <div className="muted-text">{r.position_level ?? 'Manager'} · {formatDateTime(r.submitted_at)}</div>
                  </div>
                </div>
                <div className="badge badge-warning">Menunggu Direksi</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 12 }}>
                <div>
                  <div className="muted-text">Jenis Transaksi</div>
                  <div style={{ fontWeight: 500 }}>{(r as any).transaction_type === 'gofood' ? '🍔 GoFood' : '🚗 GoCar/GoRide'}</div>
                </div>
                <div>
                  <div className="muted-text">Tanggal/Waktu Tugas</div>
                  <div style={{ fontWeight: 500 }}>{formatTripDateTime(r.tanggal_waktu)}</div>
                </div>
                <div>
                  <div className="muted-text">Tujuan</div>
                  <div>{r.tujuan}</div>
                </div>
                <div>
                  <div className="muted-text">Destinasi</div>
                  <div>
                    {r.destinasi} <MapsLink destinasi={r.destinasi} />
                  </div>
                </div>
                <div>
                  <div className="muted-text">Jumlah Rute</div>
                  <div>{r.jumlah_trip} rute</div>
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label htmlFor={`catatan-direksi-${r.id}`} style={{ fontSize: 12.5, fontWeight: 500, display: 'block', marginBottom: 4 }}>Catatan Direksi (Opsional)</label>
                <input id={`catatan-direksi-${r.id}`} name="catatan" type="text" placeholder="Catatan atau alasan..." style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--border)', fontSize: 12.5 }} />
              </div>

              <div className="btn-row">
                <button type="submit" name="decision" value="approve" className="btn btn-primary btn-sm">Setujui</button>
                <button type="submit" name="decision" value="reject" className="btn btn-critical btn-sm">Tolak</button>
              </div>
            </form>
          ))}
        </div>

        {/* Section 1: Fresh approvals from Divisi — HRD chooses GoCorp vs Mobil Operasional */}
        <div className="card">
          <h2>Pengajuan Disetujui Divisi &mdash; Pilih Moda Transportasi</h2>
          <p className="card-sub">Daftarkan ke GoCorp (Trip 1) ATAU tugaskan Mobil Operasional perusahaan</p>

          {awaitingDecision.length === 0 && (
            <p className="footer-note">Tidak ada pengajuan baru yang menunggu keputusan HRD saat ini.</p>
          )}

          {awaitingDecision.map((r) => (
            <div key={r.id} className="card" style={{ background: 'var(--page-plane)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                <div className="avatar-row">
                  <Avatar name={r.karyawan_name} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.karyawan_name}</div>
                    <div className="muted-text">{formatDateTime(r.submitted_at)}</div>
                  </div>
                </div>
                <div className="badge badge-info">Menunggu HRD</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 12 }}>
                <div>
                  <div className="muted-text">Tanggal/Waktu Tugas</div>
                  <div style={{ fontWeight: 500 }}>{formatTripDateTime(r.tanggal_waktu)}</div>
                </div>
                <div>
                  <div className="muted-text">Tujuan</div>
                  <div>{r.tujuan}</div>
                </div>
                <div>
                  <div className="muted-text">Destinasi</div>
                  <div>
                    {r.destinasi} <MapsLink destinasi={r.destinasi} />
                  </div>
                </div>
                <div>
                  <div className="muted-text">Nomor HP</div>
                  <div>{r.nomor_hp ?? '-'}</div>
                </div>
                <div>
                  <div className="muted-text">Jumlah Trip</div>
                  <div>{r.jumlah_trip} trip</div>
                </div>
              </div>

              {r.catatan_divisi && (
                <div className="callout callout-info" style={{ marginBottom: 12 }}>
                  <strong>Catatan Divisi:</strong> {r.catatan_divisi}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginTop: 12 }}>
                {/* Option A: GoCorp */}
                <form action={registerGoCorpTripAction} className="card" style={{ background: 'var(--surface)' }}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <h3 style={{ fontSize: 14, marginBottom: 4 }}>Opsi A: Daftarkan ke GoCorp</h3>
                  <p className="card-sub" style={{ fontSize: 12, marginBottom: 10 }}>
                    {r.jumlah_trip > 1 ? `Trip 1 dari ${r.jumlah_trip} trip total` : 'Pengajuan trip tunggal'}
                  </p>

                  <div style={{ marginBottom: 10 }}>
                    <label htmlFor={`kode-${r.id}`} style={{ fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 4 }}>
                      Kode Registrasi Gojek
                    </label>
                    <input id={`kode-${r.id}`} name="kodeRegistrasi" type="text" required placeholder="Contoh: GO-8921-X" style={inputStyle} />
                  </div>

                  <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                    Simpan Kode &amp; Aktifkan GoCorp
                  </button>
                </form>

                {/* Option B: Mobil Operasional */}
                <form action={assignMobilOperasionalAction} className="card" style={{ background: 'var(--surface)' }}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <h3 style={{ fontSize: 14, marginBottom: 4 }}>Opsi B: Mobil Operasional</h3>
                  <p className="card-sub" style={{ fontSize: 12, marginBottom: 10 }}>Gunakan kendaraan operasional kantor</p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                    <div>
                      <label htmlFor={`mobil-${r.id}`} style={{ fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 4 }}>Nomor Mobil</label>
                      <input id={`mobil-${r.id}`} name="nomorMobil" type="text" required placeholder="B 1234 CD" style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor={`supir-${r.id}`} style={{ fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 4 }}>Nama Supir</label>
                      <input id={`supir-${r.id}`} name="namaSupir" type="text" required placeholder="Nama supir" style={inputStyle} />
                    </div>
                  </div>

                  <div style={{ marginBottom: 10 }}>
                    <label htmlFor={`km-${r.id}`} style={{ fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 4 }}>KM Awal Mobil</label>
                    <input id={`km-${r.id}`} name="kmMobil" type="number" required min="0" placeholder="125400" style={inputStyle} />
                  </div>

                  <button type="submit" className="btn btn-accent btn-sm" style={{ width: '100%' }}>
                    Tugaskan Mobil Operasional
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>

        {/* Section 2: Multi-trip requests awaiting registration of their NEXT trip */}
        <div className="card">
          <h2>Menunggu Registrasi Trip Berikutnya</h2>
          <p className="card-sub">Pengajuan GoCorp multi-trip yang trip sebelumnya sudah selesai dan perlu kode registrasi baru</p>

          {awaitingNextTrip.length === 0 && (
            <p className="footer-note">Tidak ada pengajuan multi-trip yang menunggu registrasi trip berikutnya.</p>
          )}

          {awaitingNextTrip.map((r) => (
            <div key={r.id} className="card" style={{ background: 'var(--page-plane)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                <div className="avatar-row">
                  <Avatar name={r.karyawan_name} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.karyawan_name}</div>
                    <div className="muted-text">Trip {r.next_trip_number} dari {r.jumlah_trip}</div>
                  </div>
                </div>
                <div className="badge badge-info">Perlu Kode Baru</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 12 }}>
                <div>
                  <div className="muted-text">Tujuan</div>
                  <div>{r.tujuan}</div>
                </div>
                <div>
                  <div className="muted-text">Destinasi</div>
                  <div>
                    {r.destinasi} <MapsLink destinasi={r.destinasi} />
                  </div>
                </div>
              </div>

              <form action={registerGoCorpTripAction} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', maxWidth: 460 }}>
                <input type="hidden" name="requestId" value={r.id} />
                <div style={{ flex: 1 }}>
                  <label htmlFor={`next-kode-${r.id}`} style={{ fontSize: 12, fontWeight: 500, display: 'block', marginBottom: 4 }}>
                    Kode Registrasi Gojek (Trip {r.next_trip_number})
                  </label>
                  <input id={`next-kode-${r.id}`} name="kodeRegistrasi" type="text" required placeholder="Contoh: GO-9912-Y" style={inputStyle} />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Daftarkan Trip {r.next_trip_number}</button>
              </form>
            </div>
          ))}
        </div>

        {/* Section 3: Active trips (registered, currently in progress) */}
        <div className="card">
          <h2>Pengajuan Aktif di GoCorp</h2>
          <p className="card-sub">Trip yang sedang berlangsung (berlaku 7 hari sejak didaftarkan)</p>

          {activeTrips.length === 0 && (
            <p className="footer-note">Tidak ada trip GoCorp yang sedang aktif saat ini.</p>
          )}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Karyawan</th>
                  <th>Trip Ke-</th>
                  <th>Kode Registrasi</th>
                  <th>Waktu Didaftarkan</th>
                  <th>Otomatis Selesai</th>
                </tr>
              </thead>
              <tbody>
                {activeTrips.map((r) => (
                  <tr key={r.id}>
                    <td className="primary-text" data-label="Karyawan">{r.karyawan_name}</td>
                    <td data-label="Trip Ke-">{r.active_trip_number} dari {r.jumlah_trip}</td>
                    <td data-label="Kode Registrasi"><code style={{ background: 'var(--surface)', padding: '2px 6px', borderRadius: 4 }}>{r.active_kode_registrasi}</code></td>
                    <td className="muted-text" data-label="Waktu Didaftarkan">{formatDateTime(r.active_registered_at)}</td>
                    <td className="muted-text" data-label="Otomatis Selesai">{formatExpiryTime(r.active_registered_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
