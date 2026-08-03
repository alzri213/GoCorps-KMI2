import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getRequestById } from '@/lib/db'
import AppHeader from '@/app/components/AppHeader'
import EditForm from './EditForm'

export default async function EditRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) redirect('/login')

  const { id } = await params
  const requestId = Number(id)
  const req = Number.isInteger(requestId) ? await getRequestById(requestId) : undefined

  if (!req || Number(req.karyawan_id) !== Number(session.userId) || req.status !== 'diajukan') {
    redirect('/karyawan')
  }

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />
        <div className="card" style={{ maxWidth: 520 }}>
          <h2>Edit Pengajuan</h2>
          <p className="card-sub">Bisa diubah selama dept. head belum memproses pengajuan ini.</p>
          <EditForm
            requestId={req.id}
            transactionType={(req as any).transaction_type ?? 'gocar'}
            tanggalWaktu={req.tanggal_waktu}
            tujuan={req.tujuan}
            destinasi={req.destinasi}
            nomorHp={req.nomor_hp ?? ''}
            jumlahTrip={req.jumlah_trip}
            kodeReferensi={(req as any).kode_referensi ?? ''}
          />
        </div>
      </div>
    </div>
  )
}
