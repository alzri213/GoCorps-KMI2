'use client'

import { useActionState, useState } from 'react'
import { createUserAction, type ActionState } from '@/app/actions'

const initialState: ActionState = {}

export default function CreateUserForm({
  atasanOptions,
  divisiOptions,
}: {
  atasanOptions: { id: number; name: string }[]
  divisiOptions: { id: number; name: string }[]
}) {
  const [state, formAction, pending] = useActionState(createUserAction, initialState)
  const [role, setRole] = useState<'karyawan' | 'atasan' | 'divisi'>('karyawan')

  const parentOptions = role === 'karyawan' ? atasanOptions : divisiOptions
  const parentLabel = role === 'karyawan' ? 'Dept. Head' : 'Divisi'

  return (
    <form action={formAction}>
      <div className="form-row">
        <label htmlFor="name">Nama</label>
        <input id="name" name="name" type="text" required />
      </div>
      <div className="form-row">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
      </div>
      <div className="form-row">
        <label htmlFor="password">Password Awal</label>
        <input id="password" name="password" type="text" required minLength={6} />
      </div>
      <div className="form-row">
        <label htmlFor="role">Peran</label>
        <select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value as 'karyawan' | 'atasan' | 'divisi')}>
          <option value="karyawan">Karyawan</option>
          <option value="atasan">Dept. Head</option>
          <option value="divisi">Divisi</option>
        </select>
      </div>
      {role === 'karyawan' && (
        <div className="form-row">
          <label htmlFor="nomorHp">Nomor HP</label>
          <input id="nomorHp" name="nomorHp" type="tel" placeholder="08123456789" />
          <p className="form-note">Opsional &mdash; akan terisi otomatis saat karyawan mengajukan GoCorp, tapi tetap bisa diedit.</p>
        </div>
      )}
      {role !== 'divisi' && (
        <div className="form-row">
          <label htmlFor="atasanId">{parentLabel}</label>
          <select id="atasanId" name="atasanId" required>
            <option value="">Pilih {parentLabel.toLowerCase()}...</option>
            {parentOptions.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {parentOptions.length === 0 && (
            <p className="form-note">Belum ada akun {parentLabel.toLowerCase()} &mdash; buat akun {parentLabel.toLowerCase()} terlebih dahulu.</p>
          )}
        </div>
      )}
      {state.error && <p className="form-error">{state.error}</p>}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? 'Menyimpan...' : 'Buat Akun'}
      </button>
    </form>
  )
}
