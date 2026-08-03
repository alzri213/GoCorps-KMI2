import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getRequestHistoryById, listTripsForRequest } from '@/lib/db'
import { formatTripDateTime } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import MapsLink from '@/app/components/MapsLink'
import RequestHistoryTimeline from '@/app/components/RequestHistoryTimeline'

export default async function KaryawanRiwayatDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) redirect('/login')

  const { id } = await params
  const requestId = Number(id)
  const request = Number.isInteger(requestId) ? await getRequestHistoryById(requestId) : undefined

  if (!request || Number(request.karyawan_id) !== Number(session.userId)) redirect('/karyawan')

  const trips = await listTripsForRequest(request.id)

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="card" style={{ maxWidth: 640 }}>
          <a href="/karyawan" className="btn btn-sm" style={{ marginBottom: 16 }}>&larr; Kembali ke Riwayat Saya</a>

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
