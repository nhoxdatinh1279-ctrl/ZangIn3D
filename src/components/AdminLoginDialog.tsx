import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { ADMIN_PASSWORD } from '../config/admin'

type Props = {
  onSuccess: () => void
  onCancel: () => void
}

// Hộp nhập mật khẩu để mở khu quản trị. Sai thì xóa ô nhập và báo lại.
export default function AdminLoginDialog({ onSuccess, onCancel }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (value === ADMIN_PASSWORD) {
      onSuccess()
      return
    }
    setError('Mật khẩu chưa đúng.')
    setValue('')
  }

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
      className="animate-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
        className="animate-zoom-in w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-2xl"
      >
        <h2 id="admin-login-title" className="font-display text-lg leading-snug text-ink">
          Khu quản trị
        </h2>

        <label className="block space-y-1 text-sm text-slate-600">
          Nhập mật khẩu
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError(null)
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="rounded-full bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink"
          >
            Mở
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
