import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getUserById, listAtasan, listDivisi } from '@/lib/db'
import { roleLabels } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import EditUserForm from './EditUserForm'

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session || session.role !== 'hrd') redirect('/login')

  const { id } = await params
  const userId = Number(id)
  const target = Number.isInteger(userId) ? await getUserById(userId) : undefined

  if (!target || target.role === 'hrd') {
    redirect('/hrd/karyawan')
  }

  const parentOptions =
    target.role === 'karyawan'
      ? (await listAtasan()).map((a) => ({ id: a.id, name: a.name }))
      : target.role === 'atasan'
        ? (await listDivisi()).map((d) => ({ id: d.id, name: d.name }))
        : []
  const parentLabel = target.role === 'karyawan' ? 'Dept. Head' : 'Divisi'

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="card" style={{ maxWidth: 520 }}>
          <h2>Edit Akun: {target.name}</h2>
          <p className="card-sub">Role akun: <strong>{roleLabels[target.role] ?? target.role}</strong> (role tidak dapat diubah)</p>
          <EditUserForm
            userId={target.id}
            name={target.name}
            email={target.email}
            currentAtasanId={target.atasan_id}
            currentNomorHp={target.nomor_hp ?? ''}
            role={target.role}
            parentOptions={parentOptions}
            parentLabel={parentLabel}
          />
        </div>
      </div>
    </div>
  )
}
