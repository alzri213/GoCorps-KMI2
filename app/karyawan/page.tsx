import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { listRequestsByKaryawan, getActiveTripForRequest } from '@/lib/db'
import { formatDateTime, formatTripDateTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import StatusStepper from '@/app/components/StatusStepper'
import MapsLink from '@/app/components/MapsLink'
import { completeTripAction } from '@/app/actions'

export default async function KaryawanPage() {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) redirect('/login')

  const requests = await listRequestsByKaryawan(session.userId)
  const sedangDiproses = requests.filter((r) => r.status !== 'selesai' && r.status !== 'ditolak' && r.status !== 'mobil_operasional').length
  const selesai = requests.filter((r) => r.status === 'selesai').length
  const mobilOperasional = requests.filter((r) => r.status === 'mobil_operasional').length
  const ditolak = requests.filter((r) => r.status === 'ditolak').length

  const activeTripEntries = await Promise.all(
    requests
      .filter((r) => r.status === 'didaftarkan')
      .map(async (r) => [r.id, await getActiveTripForRequest(r.id)] as const),
  )
  const activeTrips = new Map(activeTripEntries)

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
            <div className="stat-label">Sedang Diproses</div>
            <div className="stat-value accent-brand">{sedangDiproses}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Selesai</div>
            <div className="stat-value">{selesai}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Mobil Operasional</div>
            <div className="stat-value accent-accent">{mobilOperasional}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Ditolak</div>
            <div className="stat-value accent-critical">{ditolak}</div>
          </div>
        </div>

        <div className="card">
          <h2>Riwayat Pengajuan Saya</h2>
          <p className="card-sub">Semua pengajuan penggunaan GoCorp yang pernah Anda buat</p>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal/Waktu Tugas</th>
                  <th>Tujuan</th>
                  <th>Destinasi</th>
                  <th>Nomor HP</th>
                  <th>Status</th>
                  <th>Diajukan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 && (
                  <tr className="empty-row">
                    <td colSpan={7}>Belum ada pengajuan. Klik &quot;Ajukan Baru&quot; untuk membuat pengajuan pertama.</td>
                  </tr>
                )}
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="primary-text" data-label="Tanggal/Waktu Tugas">{formatTripDateTime(r.tanggal_waktu)}</td>
                    <td data-label="Tujuan">{r.tujuan}</td>
                    <td data-label="Destinasi">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <span>{r.destinasi}</span>
                        <MapsLink destinasi={r.destinasi} />
                      </div>
                    </td>
                    <td data-label="Nomor HP">{r.nomor_hp ?? '-'}</td>
                    <td data-label="Status">
                      <StatusStepper status={r.status} />
                      {r.status === 'didaftarkan' && (
                        <div className="muted-text" style={{ marginTop: 4 }}>
                          Trip {activeTrips.get(r.id)?.trip_number ?? '-'} dari {r.jumlah_trip}
                        </div>
                      )}
                    </td>
                    <td className="muted-text" data-label="Diajukan">{formatDateTime(r.submitted_at)}</td>
                    <td data-label="Aksi">
                      <div className="btn-row" style={{ flexWrap: 'nowrap' }}>
                        {r.status === 'diajukan' && (
                          <a href={`/karyawan/edit/${r.id}`} className="btn btn-sm">Edit</a>
                        )}
                        {r.status === 'didaftarkan' && activeTrips.get(r.id) && (
                          <form action={completeTripAction}>
                            <input type="hidden" name="requestId" value={r.id} />
                            <button type="submit" className="btn btn-primary btn-sm">Tandai Selesai</button>
                          </form>
                        )}
                        <a href={`/karyawan/riwayat/${r.id}`} className="btn btn-sm">Lihat Riwayat</a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="footer-note">Menampilkan {requests.length} pengajuan.</p>
        </div>
      </div>
    </div>
  )
}
