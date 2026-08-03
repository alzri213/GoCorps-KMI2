'use client'

import { useActionState } from 'react'
import { deleteUserAction, type ActionState } from '@/app/actions'

const initialState: ActionState = {}

export default function DeleteUserButton({ userId, userName }: { userId: number; userName: string }) {
  const [state, formAction, pending] = useActionState(deleteUserAction, initialState)

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm(`Hapus akun ${userName}? Tindakan ini tidak bisa dibatalkan.`)) {
          e.preventDefault()
        }
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <button type="submit" className="btn btn-sm btn-danger" disabled={pending}>
        {pending ? 'Menghapus...' : 'Hapus'}
      </button>
      {state.error && (
        <div className="form-error" style={{ margin: '4px 0 0', fontSize: 11.5 }}>{state.error}</div>
      )}
    </form>
  )
}
