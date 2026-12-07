import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type ConfirmOptions = {
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'danger'  // danger: dùng cho thao tác xóa
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>

const ConfirmContext = createContext<ConfirmFn | null>(null)

// Bọc cả ứng dụng một lần. Các trang gọi useConfirm() để hỏi xác nhận bằng hộp đẹp thay cho window.confirm.
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const resolverRef = useRef<((ok: boolean) => void) | null>(null)

  const confirm = useCallback<ConfirmFn>(
    (next) =>
      new Promise<boolean>((resolve) => {
        resolverRef.current = resolve
        setOptions(next)
      }),
    [],
  )

  const close = useCallback((ok: boolean) => {
    resolverRef.current?.(ok)
    resolverRef.current = null
    setOptions(null)
  }, [])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && <ConfirmDialog options={options} onClose={close} />}
    </ConfirmContext.Provider>
  )
}

export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm phải dùng bên trong ConfirmProvider')
  return confirm
}

type DialogProps = {
  options: ConfirmOptions
  onClose: (ok: boolean) => void
}

function ConfirmDialog({ options, onClose }: DialogProps) {
  const { title, message, confirmLabel = 'Xác nhận', cancelLabel = 'Hủy', tone = 'default' } = options
  const danger = tone === 'danger'
  // Thao tác xóa: đặt con trỏ vào nút Hủy để tránh bấm Enter xóa nhầm.
  const primaryRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    primaryRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(false)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [onClose])

  const focusRing = 'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50'

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(false)
      }}
      className="animate-backdrop-in fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={message ? 'confirm-message' : undefined}
        className="animate-zoom-in w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
            danger ? 'bg-red-50 text-red-600' : 'bg-brand-sky/15 text-brand-blue'
          }`}
          aria-hidden="true"
        >
          {danger ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M6 6l1 14h10l1-14" />
            </svg>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
        </div>

        <h2 id="confirm-title" className="mt-5 text-center font-display text-lg leading-snug text-ink">
          {title}
        </h2>
        {message && (
          <p id="confirm-message" className="mt-2 text-center text-sm leading-relaxed text-slate-600">
            {message}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            ref={danger ? primaryRef : undefined}
            onClick={() => onClose(false)}
            className={`rounded-full px-4 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 ${focusRing}`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            ref={danger ? undefined : primaryRef}
            onClick={() => onClose(true)}
            className={`rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-blue hover:bg-ink'
            } ${focusRing}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
