import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getRequestHistoryById, listTripsForRequest } from '@/lib/db'
import { formatTripDateTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import Avatar from '@/app/components/Avatar'
import MapsLink from '@/app/components/MapsLink'
import RequestHistoryTimeline from '@/app/components/RequestHistoryTimeline'

export default async function HrdRiwayatDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session || session.role !== 'hrd') redirect('/login')

  const { id } = await params
  const requestId = Number(id)
  const request = Number.isInteger(requestId) ? await getRequestHistoryById(requestId) : undefined

  if (!request) redirect('/hrd/riwayat')

  const trips = await listTripsForRequest(request.id)

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="card" style={{ maxWidth: 640 }}>
          <a href="/hrd/riwayat" className="btn btn-sm" style={{ marginBottom: 16 }}>&larr; Kembali ke Riwayat</a>

          <div className="avatar-row" style={{ marginBottom: 14 }}>
            <Avatar name={request.karyawan_name} />
            <div>
              <div style={{ fontWeight: 600 }}>{request.karyawan_name}</div>
              <div className="muted-text">Pemohon</div>
            </div>
          </div>

          <h2 style={{ marginBottom: 4 }}>{formatTripDateTime(request.tanggal_waktu)}</h2>
          <p className="card-sub" style={{ marginBottom: 16 }}>
            {request.tujuan} &mdash; Destinasi: {request.destinasi} <MapsLink destinasi={request.destinasi} />
          </p>

          <RequestHistoryTimeline request={request} trips={trips} />
        </div>
      </div>
    </div>
  )
}
