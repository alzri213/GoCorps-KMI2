import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { listUsersManaged, listAtasan, listDivisi } from '@/lib/db'
import { roleLabels } from '@/lib/labels'
import AppHeader from '@/app/components/AppHeader'
import Avatar from '@/app/components/Avatar'
import CreateUserForm from './CreateUserForm'
import DeleteUserButton from './DeleteUserButton'

export default async function KelolaAkunPage() {
  const session = await getSession()
  if (!session || session.role !== 'hrd') redirect('/login')

  const users = await listUsersManaged()
  const atasanList = await listAtasan()
  const divisiList = await listDivisi()

  const atasanOptions = atasanList.map((a) => ({ id: a.id, name: a.name }))
  const divisiOptions = divisiList.map((d) => ({ id: d.id, name: d.name }))

  return (
    <div className="app-root">
      <div className="container">
        <AppHeader session={session} />

        <div className="card">
          <h2>Buat Akun Baru</h2>
          <p className="card-sub">Buat akun untuk karyawan, dept. head, atau divisi &mdash; karyawan wajib dikaitkan ke satu dept. head, dept. head wajib dikaitkan ke satu divisi</p>
          <CreateUserForm atasanOptions={atasanOptions} divisiOptions={divisiOptions} />
        </div>

        <div className="card">
          <h2>Daftar Akun Pengguna</h2>
          <p className="card-sub">Manajemen akun pengguna sistem GoCorp</p>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Atasan / Naungan</th>
                  <th>Nomor HP</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr className="empty-row">
                    <td colSpan={6}>Belum ada akun terdaftar.</td>
                  </tr>
                )}
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="avatar-row">
                        <Avatar name={u.name} />
                        <span className="primary-text">{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge badge-${u.role === 'karyawan' ? 'neutral' : u.role === 'atasan' ? 'info' : 'warning'}`}>
                        {roleLabels[u.role] ?? u.role}
                      </span>
                    </td>
                    <td>{u.atasan_name ?? '-'}</td>
                    <td>{u.nomor_hp ?? '-'}</td>
                    <td>
                      <div className="btn-row" style={{ flexWrap: 'nowrap' }}>
                        <a href={`/hrd/karyawan/edit/${u.id}`} className="btn btn-sm">Edit</a>
                        <DeleteUserButton userId={u.id} userName={u.name} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="footer-note">Menampilkan {users.length} akun terdaftar.</p>
        </div>
      </div>
    </div>
  )
}
