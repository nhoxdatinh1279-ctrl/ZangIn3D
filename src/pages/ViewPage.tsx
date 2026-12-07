import { useEffect, useMemo, useState } from 'react'
import ProductSpotlight from '../components/ProductSpotlight'
import SegmentedControl from '../components/SegmentedControl'
import ShowcaseCard from '../components/ShowcaseCard'
import { useCollection } from '../hooks/useCollection'
import { categoryRepo } from '../lib/categoryRepo'
import { MAX_FEATURED } from '../config/showcase'
import { loadSpools } from '../lib/filamentRepo'
import { productRepo } from '../lib/productRepo'
import { calcBreakdown, pricePerGramByMaterial } from '../lib/pricing'
import type { Spool } from '../types/filament'
import type { Product } from '../types/product'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

// Trang trưng bày cho khách xem. Chỉ hiển thị ảnh, giá bán và thông tin sản phẩm, không hiện chi phí nội bộ.
export default function ViewPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [spools, setSpools] = useState<Spool[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [selected, setSelected] = useState<Product | null>(null)
  const categories = useCollection(categoryRepo)

  useEffect(() => {
    Promise.all([productRepo.list(), loadSpools().catch(() => [] as Spool[])])
      .then(([p, s]) => {
        setProducts(p)
        setSpools(s)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const pricePerGram = useMemo(() => pricePerGramByMaterial(spools), [spools])

  // Tab Tất cả chỉ hiện các sản phẩm được ghim. Danh mục hiện toàn bộ sản phẩm thuộc danh mục đó.
  const visible =
    filter === 'all'
      ? products.filter((p) => p.featured).slice(0, MAX_FEATURED)
      : products.filter((p) => p.category === filter)

  const priceOf = (p: Product) => {
    const b = calcBreakdown(p, pricePerGram)
    return b ? formatVnd(b.price) : 'Liên hệ'
  }

  const filterOptions = [
    { value: 'all', label: 'Tất cả' },
    ...categories.rows.map((c) => ({ value: c.value, label: c.label })),
  ]

  return (
    <section className="space-y-10">
      <header className="space-y-4">
        <h1 className="font-display text-4xl leading-tight text-ink md:text-5xl">Trưng bày sản phẩm</h1>
        <p className="max-w-xl text-base leading-relaxed text-slate-600">
          Các món đã được in tại xưởng Zang In 3D. Chọn một món để xem chi tiết.
        </p>
        {!loading && !error && products.length > 0 && (
          <SegmentedControl<string>
            label="Lọc theo danh mục"
            value={filter}
            onChange={setFilter}
            options={filterOptions}
          />
        )}
      </header>

      {error && <p className="text-sm text-red-600">Lỗi tải dữ liệu: {error}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && visible.length === 0 && (
        <p className="py-16 text-center text-slate-500">
          {filter === 'all'
            ? 'Chưa có sản phẩm được ghim. Chọn một danh mục để xem các sản phẩm khác.'
            : 'Chưa có sản phẩm nào trong danh mục này.'}
        </p>
      )}

      {visible.length > 0 && (
        // Đặt key theo bộ lọc để lưới chạy lại hiệu ứng xuất hiện khi đổi danh mục.
        <div key={filter} className="showcase grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <ShowcaseCard key={p.id} product={p} priceText={priceOf(p)} index={i} onOpen={setSelected} />
          ))}
        </div>
      )}

      {selected && (
        <ProductSpotlight product={selected} priceText={priceOf(selected)} onClose={() => setSelected(null)} />
      )}
    </section>
  )
}
