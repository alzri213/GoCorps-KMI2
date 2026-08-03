'use client'

import { useActionState } from 'react'
import { updateUserAction, type ActionState } from '@/app/actions'

const initialState: ActionState = {}

export default function EditUserForm({
  userId,
  name,
  email,
  role,
  currentAtasanId,
  currentNomorHp,
  parentOptions,
  parentLabel,
}: {
  userId: number
  name: string
  email: string
  role: 'karyawan' | 'atasan' | 'divisi'
  currentAtasanId: number | null
  currentNomorHp: string | null
  parentOptions: { id: number; name: string }[]
  parentLabel: string
}) {
  const [state, formAction, pending] = useActionState(updateUserAction, initialState)

  return (
    <form action={formAction}>
      <input type="hidden" name="userId" value={userId} />
      <div className="form-row">
        <label htmlFor="name">Nama</label>
        <input id="name" name="name" type="text" required defaultValue={name} />
      </div>
      <div className="form-row">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required defaultValue={email} />
      </div>
      <div className="form-row">
        <label htmlFor="password">Password Baru (opsional)</label>
        <input id="password" name="password" type="text" minLength={6} placeholder="Kosongkan jika tidak diganti" />
      </div>
      {role === 'karyawan' && (
        <div className="form-row">
          <label htmlFor="nomorHp">Nomor HP</label>
          <input id="nomorHp" name="nomorHp" type="tel" placeholder="08123456789" defaultValue={currentNomorHp ?? ''} />
        </div>
      )}
      {role !== 'divisi' && (
        <div className="form-row">
          <label htmlFor="atasanId">{parentLabel}</label>
          <select id="atasanId" name="atasanId" required defaultValue={currentAtasanId ?? ''}>
            <option value="">Pilih {parentLabel.toLowerCase()}...</option>
            {parentOptions.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
      )}
      {state.error && <p className="form-error">{state.error}</p>}
      <div className="btn-row">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
        <a href="/hrd/karyawan" className="btn">Batal</a>
      </div>
    </form>
  )
}
