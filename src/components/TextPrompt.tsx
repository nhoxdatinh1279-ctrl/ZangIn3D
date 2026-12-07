import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  title: string
  label: string
  confirmLabel: string
  onConfirm: (value: string) => Promise<void>  // ném lỗi thì hiện thông báo trong hộp
  onCancel: () => void
}

// Hộp nhập một dòng chữ, dùng để đặt tên nhanh (ví dụ tên danh mục mới).
export default function TextPrompt({ title, label, confirmLabel, onConfirm, onCancel }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onCancel])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const text = value.trim()
    if (!text) {
      setError('Nhập tên.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await onConfirm(text)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
      className="animate-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="text-prompt-title"
        className="animate-zoom-in w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-2xl"
      >
        <h2 id="text-prompt-title" className="font-display text-lg leading-snug text-ink">
          {title}
        </h2>

        <label className="block space-y-1 text-sm text-slate-600">
          {label}
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink disabled:opacity-60"
          >
            {busy ? 'Đang lưu...' : confirmLabel}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
