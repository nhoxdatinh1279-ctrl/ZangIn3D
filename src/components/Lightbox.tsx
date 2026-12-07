import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  images: string[]
  startIndex: number
  alt: string
  onClose: () => void
}

// Xem ảnh toàn màn hình. Đóng bằng nút ×, phím Esc, hoặc bấm ra ngoài ảnh.
// Chuyển ảnh bằng nút ‹ ›, phím mũi tên. Nơi gọi cần truyền onClose ổn định (useCallback).
export default function Lightbox({ images, startIndex, alt, onClose }: Props) {
  const [index, setIndex] = useState(startIndex)
  const closeRef = useRef<HTMLButtonElement>(null)
  const count = images.length

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % count)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [count, onClose])

  const buttonClass =
    'absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/60'

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Xem ảnh ${alt}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm"
    >
      <span className="absolute left-5 top-5 text-sm text-white/80">
        {index + 1} / {count}
      </span>

      <button
        ref={closeRef}
        type="button"
        aria-label="Đóng"
        onClick={onClose}
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/60"
      >
        ×
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={() => setIndex((i) => (i - 1 + count) % count)}
            className={`${buttonClass} left-4 md:left-6`}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Ảnh sau"
            onClick={() => setIndex((i) => (i + 1) % count)}
            className={`${buttonClass} right-4 md:right-6`}
          >
            ›
          </button>
        </>
      )}

      <img
        key={index}
        src={images[index]}
        alt={`${alt}, ảnh ${index + 1} trên ${count}`}
        className="animate-zoom-in max-h-[85vh] max-w-[92vw] object-contain"
      />
    </div>,
    document.body,
  )
}
