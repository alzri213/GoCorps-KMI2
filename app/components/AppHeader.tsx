import { logoutAction } from '@/app/actions'
import { roleLabels } from '@/lib/labels'
import type { SessionPayload } from '@/lib/auth'
import ThemeToggle from './ThemeToggle'

const navByRole: Record<SessionPayload['role'], { href: string; label: string }[]> = {
  karyawan: [
    { href: '/karyawan', label: 'Riwayat Saya' },
    { href: '/karyawan/ajukan', label: 'Ajukan Baru' },
  ],
  atasan: [
    { href: '/atasan', label: 'Antrian Persetujuan' },
    { href: '/karyawan', label: 'Riwayat Saya' },
    { href: '/karyawan/ajukan', label: 'Ajukan Baru' },
  ],
  divisi: [
    { href: '/divisi', label: 'Antrian Persetujuan' },
    { href: '/karyawan', label: 'Riwayat Saya' },
    { href: '/karyawan/ajukan', label: 'Ajukan Baru' },
  ],
  hrd: [
    { href: '/hrd', label: 'Antrian Proses' },
    { href: '/hrd/riwayat', label: 'Riwayat Semua Pengajuan' },
    { href: '/hrd/karyawan', label: 'Kelola Akun' },
  ],
}

export default function AppHeader({ session }: { session: SessionPayload }) {
  const navItems = navByRole[session.role]

  return (
    <header className="app-header">
      <div>
        <div className="brand-row">
          <div className="brand-logo">
            <img src="/logo-kmi.jpg" alt="KMI Wire and Cable" />
          </div>
          <h1>GoCorp-KMI</h1>
        </div>
        <p className="subtitle">Pengajuan penggunaan GoCorp untuk dinas luar</p>
        <nav className="app-nav">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">{item.label}</a>
          ))}
        </nav>
      </div>
      <div className="user-block">
        <div>
          <div className="user-name">{session.name}</div>
          <div className="user-role">{session.userLevel ?? roleLabels[session.role]}</div>
        </div>
        <ThemeToggle />
        <form action={logoutAction}>
          <button type="submit" className="btn btn-sm">Keluar</button>
        </form>
      </div>
    </header>
  )
}