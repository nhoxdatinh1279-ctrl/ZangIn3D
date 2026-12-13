import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import Gallery from '../components/Gallery'
import Lightbox from '../components/Lightbox'
import SegmentedControl from '../components/SegmentedControl'
import { readAdminSession } from '../lib/adminSession'
import { productRepo } from '../lib/productRepo'
import { MaterialTags } from '../components/MaterialTag'
import { materialsLabel, totalGrams } from '../lib/pricing'
import type { Product } from '../types/product'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

const GIFT_BOX_IMAGE = '/gift-box.svg'

type ImageView = 'photo' | 'render'

type LightboxState = {
  images: string[]
  index: number
  alt: string
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<ImageView>('photo')
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const closeLightbox = useCallback(() => setLightbox(null), [])

  useEffect(() => {
    productRepo
      .list()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  const product = products.find((p) => p.id === id)

  const priceText = useMemo(() => {
    if (!product) return ''
    if (loading) return '…'
    if (product.sale_price == null) return 'Liên hệ để báo giá'
    return formatVnd(product.sale_price)
  }, [product, loading])

  if (!product && loading) {
    return <section className="py-16 text-center text-slate-500">Đang tải...</section>
  }

  // Khách quay về trưng bày, quản trị quay về danh sách sản phẩm
  const admin = readAdminSession()
  const backTo = admin ? '/san-pham' : '/view'
  const backLabel = admin ? 'Quay lại danh sách sản phẩm' : 'Quay lại trưng bày'

  if (!product) {
    return (
      <section className="py-16 text-center">
        <h1 className="font-display text-2xl text-ink">Không tìm thấy sản phẩm</h1>
        <Link to={backTo} className="mt-4 inline-block text-brand-blue hover:underline">
          {backLabel}
        </Link>
      </section>
    )
  }

  const hasRenders = product.renders_3d.length > 0
  const galleryImages = view === 'render' && hasRenders ? product.renders_3d : product.photos

  return (
    <div className="space-y-20">
      <Link to={backTo} className="text-sm text-brand-blue hover:underline">
        {backLabel}
      </Link>

      <article className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-start md:gap-16">
        <div className="space-y-4 md:sticky md:top-6">
          {/* key theo kiểu ảnh để thư viện về ảnh đầu khi đổi giữa ảnh thực tế và 3D */}
          <Gallery
            key={view}
            images={galleryImages}
            alt={product.name}
            onOpen={(index) => setLightbox({ images: galleryImages, index, alt: product.name })}
          />

          {hasRenders && (
            <SegmentedControl<ImageView>
              label="Kiểu ảnh"
              value={view}
              onChange={setView}
              options={[
                { value: 'photo', label: 'Ảnh thực tế' },
                { value: 'render', label: 'Mô hình 3D' },
              ]}
            />
          )}
        </div>

        <div className="space-y-7">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-pink" aria-hidden="true" />
              <MaterialTags parts={product.parts} placement="below" />
            </span>
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">{totalGrams(product)} g</span>
          </div>

          <h1 className="font-display text-4xl leading-tight text-ink md:text-5xl">{product.name}</h1>

          <p className="font-display text-3xl text-brand-blue md:text-4xl">{priceText}</p>
        </div>
      </article>

      {product.description && (
        <section aria-labelledby="intro-heading" className="max-w-2xl">
          <h2 id="intro-heading" className="font-display text-2xl text-ink">
            Giới thiệu
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">{product.description}</p>
        </section>
      )}

      <section aria-labelledby="detail-heading" className="max-w-2xl">
        <h2 id="detail-heading" className="font-display text-2xl text-ink">
          Chi tiết sản phẩm
        </h2>
        <dl className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          <SpecRow label="Chất liệu" value={materialsLabel(product)} />
          <SpecRow label="Khối lượng" value={`${totalGrams(product)} g`} />
          {product.dimensions && <SpecRow label="Kích thước" value={product.dimensions} />}
          {product.model_file_url && (
            <SpecRow
              label="File 3D"
              value={
                <a
                  href={product.model_file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-blue hover:underline"
                >
                  Mở file 3D
                </a>
              }
            />
          )}
        </dl>
      </section>

      <section aria-label="Hộp quà tặng" className="overflow-hidden rounded-3xl bg-white">
        <button
          type="button"
          aria-label="Phóng to ảnh hộp quà"
          onClick={() => setLightbox({ images: [GIFT_BOX_IMAGE], index: 0, alt: 'Hộp quà tặng Zang In 3D' })}
          className="block w-full cursor-zoom-in focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand-sky/50"
        >
          <img src={GIFT_BOX_IMAGE} alt="Hộp quà tặng Zang In 3D" loading="lazy" className="w-full object-cover" />
        </button>
      </section>

      {lightbox && (
        <Lightbox
          images={lightbox.images}
          startIndex={lightbox.index}
          alt={lightbox.alt}
          onClose={closeLightbox}
        />
      )}
    </div>
  )
}

type SpecRowProps = {
  label: string
  value: ReactNode
}

function SpecRow({ label, value }: SpecRowProps) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  )
}
