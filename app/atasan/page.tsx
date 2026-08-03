import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { listPendingRequestsForSpv, listPendingRequestsForAtasan } from '@/lib/db'
import { formatDateTime, formatTripDateTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import Avatar from '@/app/components/Avatar'
import MapsLink from '@/app/components/MapsLink'
import { decideSpvAction, decideRequestAction } from '@/app/actions'

export default async function AtasanPage() {
  const session = await getSession()
  if (!session || session.role !== 'atasan') redirect('/login')

  const spvRequests = await listPendingRequestsForSpv(session.userId)
  const atasanRequests = await listPendingRequestsForAtasan(session.userId)

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="stat-grid">
          <div className="stat-tile">
            <div className="stat-label">Menunggu SPV</div>
            <div className="stat-value accent-brand">{spvRequests.length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Menunggu Dept. Head</div>
            <div className="stat-value accent-brand">{atasanRequests.length}</div>
          </div>
        </div>

        {/* SPV Queue */}
        {spvRequests.length > 0 && (
          <div className="card">
            <h2>Antrian Persetujuan SPV</h2>
            <p className="card-sub">Pengajuan dari Staff yang menunggu persetujuan Supervisor</p>

            {spvRequests.map((r) => (
              <form action={decideSpvAction} key={`spv-${r.id}`} className="card" style={{ background: 'var(--page-plane)' }}>
                <input type="hidden" name="requestId" value={r.id} />
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                  <div className="avatar-row">
                    <Avatar name={r.karyawan_name} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.karyawan_name}</div>
                      <div className="muted-text">{r.position_level ?? 'Staff'} · {formatDateTime(r.submitted_at)}</div>
                    </div>
                  </div>
                  <div className="badge badge-warning">Menunggu SPV</div>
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
                  {(r as any).kode_referensi && (
                    <div>
                      <div className="muted-text">Kode Referensi</div>
                      <div>{(r as any).kode_referensi}</div>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label htmlFor={`catatan-spv-${r.id}`} style={{ fontSize: 12.5, fontWeight: 500, display: 'block', marginBottom: 4 }}>Catatan SPV (Opsional)</label>
                  <input id={`catatan-spv-${r.id}`} name="catatan" type="text" placeholder="Catatan atau alasan..." style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--border)', fontSize: 12.5 }} />
                </div>

                <div className="btn-row">
                  <button type="submit" name="decision" value="approve" className="btn btn-primary btn-sm">Setujui (SPV)</button>
                  <button type="submit" name="decision" value="reject" className="btn btn-critical btn-sm">Tolak</button>
                </div>
              </form>
            ))}
          </div>
        )}

        {/* Atasan / Dept. Head Queue */}
        <div className="card">
          <h2>Antrian Persetujuan Dept. Head</h2>
          <p className="card-sub">Pengajuan yang sudah disetujui SPV dan menunggu persetujuan Dept. Head</p>

          {atasanRequests.length === 0 && (
            <p className="footer-note">Tidak ada pengajuan yang menunggu persetujuan Dept. Head saat ini.</p>
          )}

          {atasanRequests.map((r) => (
            <form action={decideRequestAction} key={`atasan-${r.id}`} className="card" style={{ background: 'var(--page-plane)' }}>
              <input type="hidden" name="requestId" value={r.id} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                <div className="avatar-row">
                  <Avatar name={r.karyawan_name} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.karyawan_name}</div>
                    <div className="muted-text">{r.position_level ?? 'Staff'} · {formatDateTime(r.submitted_at)}</div>
                  </div>
                </div>
                <div className="badge badge-warning">Menunggu Dept. Head</div>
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

              {r.catatan_spv && (
                <div className="callout callout-info" style={{ marginBottom: 12 }}>
                  <strong>Catatan SPV:</strong> {r.catatan_spv}
                </div>
              )}

              <div style={{ marginBottom: 12 }}>
                <label htmlFor={`catatan-${r.id}`} style={{ fontSize: 12.5, fontWeight: 500, display: 'block', marginBottom: 4 }}>Catatan (Opsional)</label>
                <input id={`catatan-${r.id}`} name="catatan" type="text" placeholder="Catatan atau alasan..." style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--border)', fontSize: 12.5 }} />
              </div>

              <div className="btn-row">
                <button type="submit" name="decision" value="approve" className="btn btn-primary btn-sm">Setujui</button>
                <button type="submit" name="decision" value="reject" className="btn btn-critical btn-sm">Tolak</button>
              </div>
            </form>
          ))}
        </div>
      </div>
    </div>
  )
}
