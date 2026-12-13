import type { CSSProperties } from 'react'
import { MaterialTags } from './MaterialTag'
import type { Product } from '../types/product'

type Props = {
  product: Product
  priceText: string
  index: number            // thứ tự hiện, dùng để các thẻ xuất hiện lần lượt
  onOpen: (product: Product) => void
}

// Thẻ sản phẩm trong trang trưng bày. Rê chuột vào thì các thẻ khác mờ đi (xem index.css).
export default function ShowcaseCard({ product, priceText, index, onOpen }: Props) {
  const cover = product.photos[0] ?? product.renders_3d[0]

  // Lớp ngoài chạy hiệu ứng xuất hiện. Lớp trong nhận hiệu ứng rê chuột, tách ra để hai hiệu ứng không đè nhau.
  return (
    <div
      className="animate-fade-in"
      style={{ animationDelay: `${index * 90}ms`, animationFillMode: 'both' } as CSSProperties}
    >
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="showcase-card group flex h-full w-full flex-col overflow-hidden rounded-3xl bg-white text-left shadow-[0_6px_20px_rgba(15,31,61,0.08)] transition-[opacity,filter,transform,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-[0_24px_40px_rgba(15,31,61,0.18)] focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
      >
        <div className="layer-lines relative aspect-[4/5] overflow-hidden bg-slate-50">
          {cover ? (
            <img
              src={cover}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain p-6 transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">Chưa có ảnh</div>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">
            {/* Nằm trong nút của thẻ nên không đặt tab được, ghi chú hiện dưới tên nhựa */}
            <MaterialTags parts={product.parts} placement="below" focusable={false} />
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-1 p-5">
          <h3 className="font-display text-lg leading-snug text-ink">{product.name}</h3>
          {product.dimensions && <p className="text-sm text-slate-500">{product.dimensions}</p>}
          <div className="mt-auto flex items-end justify-between pt-3">
            <span className="font-display text-xl text-brand-blue">{priceText}</span>
            <span className="translate-x-2 text-sm font-semibold text-brand-pink opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100">
              Xem
            </span>
          </div>
        </div>
      </button>
    </div>
  )
}
