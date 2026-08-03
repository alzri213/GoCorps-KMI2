import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { listAllRequestsForHrd } from '@/lib/db'
import { formatDateTime, formatTripDateTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import Avatar from '@/app/components/Avatar'
import StatusStepper from '@/app/components/StatusStepper'
import MapsLink from '@/app/components/MapsLink'

export default async function HrdRiwayatPage() {
  const session = await getSession()
  if (!session || session.role !== 'hrd') redirect('/login')

  const requests = await listAllRequestsForHrd()

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="stat-grid">
          <div className="stat-tile">
            <div className="stat-label">Total Pengajuan</div>
            <div className="stat-value">{requests.length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Selesai</div>
            <div className="stat-value accent-good">{requests.filter((r) => r.status === 'selesai').length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Mobil Operasional</div>
            <div className="stat-value accent-accent">{requests.filter((r) => r.status === 'mobil_operasional').length}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Ditolak</div>
            <div className="stat-value accent-critical">{requests.filter((r) => r.status === 'ditolak').length}</div>
          </div>
        </div>

        <div className="card">
          <h2>Semua Riwayat Pengajuan</h2>
          <p className="card-sub">Rekapitulasi lengkap penggunaan GoCorp &amp; Mobil Operasional di seluruh perusahaan</p>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pemohon</th>
                  <th>Tanggal/Waktu Tugas</th>
                  <th>Tujuan</th>
                  <th>Destinasi</th>
                  <th>Status</th>
                  <th>Diajukan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 && (
                  <tr className="empty-row">
                    <td colSpan={7}>Belum ada riwayat pengajuan dalam sistem.</td>
                  </tr>
                )}
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Pemohon">
                      <div className="avatar-row">
                        <Avatar name={r.karyawan_name} />
                        <span>{r.karyawan_name}</span>
                      </div>
                    </td>
                    <td className="primary-text" data-label="Tanggal/Waktu Tugas">{formatTripDateTime(r.tanggal_waktu)}</td>
                    <td data-label="Tujuan">{r.tujuan}</td>
                    <td data-label="Destinasi">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span>{r.destinasi}</span>
                        <MapsLink destinasi={r.destinasi} />
                      </div>
                    </td>
                    <td data-label="Status"><StatusStepper status={r.status} /></td>
                    <td className="muted-text" data-label="Diajukan">{formatDateTime(r.submitted_at)}</td>
                    <td data-label="Aksi"><a href={`/karyawan/riwayat/${r.id}`} className="btn btn-sm">Lihat Detail</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="footer-note">Menampilkan total {requests.length} pengajuan.</p>
        </div>
      </div>
    </div>
  )
}
