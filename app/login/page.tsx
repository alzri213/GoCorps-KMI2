'use client'

import { useActionState } from 'react'
import { loginAction, type ActionState } from '@/app/actions'

const initialState: ActionState = {}

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initialState)

  return (
    <div className="app-root">
      <div className="login-wrap">
        <div className="card login-card">
          <div className="brand-logo">
            <img src="/logo-kmi.jpg" alt="KMI Wire and Cable" />
          </div>
          <h1>GoCorp-KMI</h1>
          <p>Masuk untuk mengajukan atau memproses penggunaan GoCorp.</p>
          <form action={formAction}>
            <div className="form-row">
              <label htmlFor="username">Username</label>
              <input id="username" name="username" type="text" required placeholder="Masukkan username Anda" autoComplete="username" />
            </div>
            <div className="form-row">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required autoComplete="current-password" />
            </div>
            {state.error && <p className="form-error">{state.error}</p>}
            <button type="submit" className="btn btn-primary" disabled={pending} style={{ width: '100%' }}>
              {pending ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
