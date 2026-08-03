import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { listPendingRequestsForDivisi } from '@/lib/db'
import { formatDateTime, formatTripDateTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import Avatar from '@/app/components/Avatar'
import MapsLink from '@/app/components/MapsLink'
import { decideDivisiAction } from '@/app/actions'

export default async function DivisiPage() {
  const session = await getSession()
  if (!session || session.role !== 'divisi') redirect('/login')

  const requests = await listPendingRequestsForDivisi(session.userId)

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="stat-grid">
          <div className="stat-tile">
            <div className="stat-label">Menunggu Persetujuan</div>
            <div className="stat-value accent-brand">{requests.length}</div>
          </div>
        </div>

        <div className="card">
          <h2>Antrian Persetujuan Divisi</h2>
          <p className="card-sub">Pengajuan yang telah disetujui Dept. Head dan menunggu persetujuan Divisi</p>

          {requests.length === 0 && (
            <p className="footer-note">Tidak ada pengajuan yang menunggu persetujuan divisi saat ini.</p>
          )}

          {requests.map((r) => (
            <form action={decideDivisiAction} key={r.id} className="card" style={{ background: 'var(--page-plane)' }}>
              <input type="hidden" name="requestId" value={r.id} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
                <div className="avatar-row">
                  <Avatar name={r.karyawan_name} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.karyawan_name}</div>
                    <div className="muted-text">{formatDateTime(r.submitted_at)}</div>
                  </div>
                </div>
                <div className="badge badge-info">Menunggu Divisi</div>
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
                  <div className="muted-text">Jumlah Trip</div>
                  <div>{r.jumlah_trip} trip</div>
                </div>
              </div>

              {r.catatan_atasan && (
                <div className="callout callout-info" style={{ marginBottom: 12 }}>
                  <strong>Catatan Dept. Head:</strong> {r.catatan_atasan}
                </div>
              )}

              <div style={{ marginBottom: 12 }}>
                <label htmlFor={`catatan-${r.id}`} style={{ fontSize: 12.5, fontWeight: 500, display: 'block', marginBottom: 4 }}>Catatan Divisi (Opsional)</label>
                <input id={`catatan-${r.id}`} name="catatan" type="text" placeholder="Catatan persetujuan divisi..." style={{ width: '100%', padding: '6px 10px', borderRadius: 8, border: '1.5px solid var(--border)', fontSize: 12.5 }} />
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
