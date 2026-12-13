import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { Product } from '../types/product'
import Gallery from './Gallery'
import { MaterialTags } from './MaterialTag'

type Props = {
  product: Product
  priceText: string
  onClose: () => void
}

// Khung xem lớn một sản phẩm: bộ ảnh, tên, giá và thông tin. Đóng bằng ×, Esc, hoặc bấm ra ngoài.
export default function ProductSpotlight({ product, priceText, onClose }: Props) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="animate-zoom-in relative grid w-full max-w-4xl gap-0 overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2"
      >
        <button
          type="button"
          aria-label="Đóng"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-2xl text-ink shadow ring-1 ring-slate-200 transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
        >
          ×
        </button>

        <div className="p-5 md:p-6">
          <Gallery images={product.photos.length ? product.photos : product.renders_3d} alt={product.name} />
        </div>

        <div className="flex flex-col gap-5 p-6 md:p-10">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-pink" aria-hidden="true" />
            <MaterialTags parts={product.parts} placement="below" />
          </span>

          <h2 className="font-display text-3xl leading-tight text-ink md:text-4xl">{product.name}</h2>

          <p className="font-display text-2xl text-brand-blue">{priceText}</p>

          {product.description && (
            <p className="text-base leading-relaxed text-slate-600">{product.description}</p>
          )}

          {product.dimensions && (
            <p className="text-sm text-slate-500">Kích thước: {product.dimensions}</p>
          )}

          <div className="mt-auto pt-2">
            <Link
              to={`/san-pham/${product.id}`}
              onClick={onClose}
              className="inline-flex items-center rounded-full bg-brand-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
            >
              Xem chi tiết sản phẩm
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
