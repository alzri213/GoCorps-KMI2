import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getUserById, hasActiveRequest } from '@/lib/db'
import AppHeader from '@/app/components/AppHeader'
import AjukanForm from './AjukanForm'

export default async function AjukanPage() {
  const session = await getSession()
  if (!session || (session.role !== 'karyawan' && session.role !== 'atasan' && session.role !== 'divisi')) redirect('/login')

  const me = await getUserById(session.userId)
  const blocked = await hasActiveRequest(session.userId)

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />
        <div className="card" style={{ maxWidth: 520 }}>
          <h2>Ajukan Penggunaan GoCorp</h2>
          {blocked ? (
            <>
              <p className="card-sub">Anda masih punya pengajuan yang belum tuntas &mdash; selesaikan (tandai &quot;Selesai&quot;) dulu sebelum bisa mengajukan yang baru.</p>
              <a href="/karyawan" className="btn">Lihat Riwayat Saya</a>
            </>
          ) : (
            <>
              <p className="card-sub">Isi detail rencana dinas luar Anda. Pengajuan akan dikirim ke dept. head untuk persetujuan.</p>
              <AjukanForm defaultNomorHp={me?.nomor_hp ?? ''} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
