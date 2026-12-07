import { useState } from 'react'
import type { KeyboardEvent } from 'react'

type Props = {
  images: string[]
  alt: string
  onOpen?: (index: number) => void // gọi khi bấm vào ảnh lớn, dùng để mở trình xem toàn màn hình
}

// Thư viện ảnh: ảnh lớn, nút trước/sau, dải ảnh nhỏ và điều khiển bằng phím mũi tên.
// Đặt key theo nhóm ảnh ở nơi dùng để reset về ảnh đầu khi đổi nhóm.
export default function Gallery({ images, alt, onOpen }: Props) {
  const [index, setIndex] = useState(0)
  const count = images.length

  if (count === 0) {
    return (
      <div className="layer-lines flex aspect-square items-center justify-center rounded-3xl bg-white text-slate-400">
        Chưa có ảnh
      </div>
    )
  }

  const go = (next: number) => setIndex((next + count) % count)

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') go(index + 1)
    if (e.key === 'ArrowLeft') go(index - 1)
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label={`Thư viện ảnh ${alt}`}
      className="space-y-3 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50 rounded-3xl"
    >
      <div className="layer-lines relative aspect-square overflow-hidden rounded-3xl bg-white">
        <button
          type="button"
          aria-label="Phóng to ảnh"
          onClick={() => onOpen?.(index)}
          className="absolute inset-0 cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-sky/50"
        >
          <img
            key={index}
            src={images[index]}
            alt={`${alt}, ảnh ${index + 1} trên ${count}`}
            className="animate-fade-in h-full w-full object-contain p-6"
          />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Ảnh trước"
              onClick={() => go(index - 1)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-ink shadow ring-1 ring-slate-200 transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Ảnh sau"
              onClick={() => go(index + 1)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-ink shadow ring-1 ring-slate-200 transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
            >
              ›
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {images.map((src, i) => (
            <li key={i}>
              <button
                type="button"
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`aspect-square w-full overflow-hidden rounded-xl bg-white ring-2 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50 ${
                  i === index ? 'ring-brand-blue' : 'ring-transparent hover:ring-slate-300'
                }`}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
