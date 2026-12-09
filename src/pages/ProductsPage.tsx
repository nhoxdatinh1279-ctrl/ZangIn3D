import { Fragment, useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useConfirm } from '../components/ConfirmDialog'
import RecordForm, { ADD_NEW_OPTION } from '../components/RecordForm'
import type { FieldDef } from '../components/RecordForm'
import TextPrompt from '../components/TextPrompt'
import { MAX_FEATURED } from '../config/showcase'
import { useCollection } from '../hooks/useCollection'
import { spoolRepo } from '../lib/filamentRepo'
import { categoryRepo, slugify } from '../lib/categoryRepo'
import { productRepo } from '../lib/productRepo'
import { materialList, normalizeMaterial } from '../lib/materials'
import { calcBreakdown, materialsLabel, pricePerGramByMaterial, totalGrams } from '../lib/pricing'
import type { CostBreakdown } from '../lib/pricing'
import { supabaseConfigured } from '../lib/supabase'
import type { Product } from '../types/product'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

// Ô danh mục có thêm lựa chọn "+ Thêm danh mục mới", mở hộp nhập khi được chọn.
const buildFields = (
  categoryOptions: { value: string; label: string }[],
  onAddNew: () => Promise<string | null>,
  suggestPrice: (input: Omit<Product, 'id'>) => number | null,
  materials: string[],
): FieldDef<Product>[] => [
  { key: 'name', label: 'Tên sản phẩm', type: 'text', required: true },
  {
    key: 'category',
    label: 'Danh mục',
    type: 'select',
    required: true,
    options: [...categoryOptions, { value: ADD_NEW_OPTION, label: '+ Thêm danh mục mới' }],
    onAddNew,
  },
  { key: 'featured', label: `Ghim ở tab Tất cả (tối đa ${MAX_FEATURED} sản phẩm)`, type: 'bool', full: true },
  {
    key: 'parts',
    label: 'Loại nhựa, số gram và giờ in (mỗi loại một dòng)',
    type: 'parts',
    required: true,
    full: true,
    options: materials.map((m) => ({ value: m, label: m })),
  },
  { key: 'labor_minutes', label: 'Nhân công (phút)', type: 'number', min: 0 },
  { key: 'packaging_cost', label: 'Bao bì (đ)', type: 'number', min: 0 },
  { key: 'waste_pct', label: 'Hao hụt (%)', type: 'number', min: 0 },
  { key: 'markup_pct', label: 'Lợi nhuận (%)', type: 'number', min: 0 },
  {
    key: 'sale_price',
    label: 'Giá bán (đ), để trống nếu chưa định giá',
    type: 'number',
    min: 0,
    optional: true,
    suggest: suggestPrice,
  },
  { key: 'dimensions', label: 'Kích thước hiển thị', type: 'text', placeholder: 'Ví dụ: khoảng 4 × 3 cm' },
  { key: 'model_file_url', label: 'Link file 3D', type: 'text', placeholder: 'https://...' },
  { key: 'description', label: 'Giới thiệu (cho khách xem)', type: 'textarea', full: true },
  { key: 'photos', label: 'Ảnh thực tế (chọn nhiều ảnh)', type: 'images', full: true },
  { key: 'renders_3d', label: 'Ảnh 3D (chọn nhiều ảnh)', type: 'images', full: true },
]

const emptyInput: Omit<Product, 'id'> = {
  name: '',
  category: 'mo-hinh',
  featured: false,
  parts: [{ material: 'PLA', grams: 0, print_hours: 0 }],
  labor_minutes: 0,
  packaging_cost: 0,
  waste_pct: 0,
  markup_pct: 50,
  dimensions: '',
  model_file_url: '',
  description: '',
  photos: [],
  renders_3d: [],
}

const validateProduct = (input: Omit<Product, 'id'>): string | null => {
  if (input.parts.length === 0) return 'Thêm ít nhất một loại nhựa.'
  if (input.parts.some((p) => p.grams <= 0 || p.print_hours <= 0)) {
    return 'Mỗi loại nhựa cần số gram và giờ in lớn hơn 0.'
  }
  if (input.photos.length === 0) return 'Thêm ít nhất một ảnh thực tế.'
  return null
}

type FormState = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; row: Product }

export default function ProductsPage() {
  const products = useCollection(productRepo)
  const spools = useCollection(spoolRepo)
  const categories = useCollection(categoryRepo)
  const confirm = useConfirm()

  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [toggleError, setToggleError] = useState<string | null>(null)
  // Hộp nhập tên danh mục mới đang mở. resolve trả về mã danh mục, hoặc null nếu hủy.
  const [askingCategory, setAskingCategory] = useState<{ resolve: (value: string | null) => void } | null>(null)

  // Mở hộp nhập và chờ người dùng đặt tên. Trả về mã danh mục vừa chọn.
  const askNewCategory = useCallback(
    () => new Promise<string | null>((resolve) => setAskingCategory({ resolve })),
    [],
  )

  const cancelCategory = useCallback(() => {
    askingCategory?.resolve(null)
    setAskingCategory(null)
  }, [askingCategory])

  const confirmCategory = async (name: string) => {
    const value = slugify(name)
    if (!categories.rows.some((c) => c.value === value)) {
      await categoryRepo.create({ label: name, value: '' })
    }
    await categories.reload()
    askingCategory?.resolve(value)
    setAskingCategory(null)
  }

  // Giá nhựa trung bình trên mỗi gram, tính theo từng loại nhựa trong kho.
  const pricePerGram = useMemo(() => pricePerGramByMaterial(spools.rows), [spools.rows])

  // Gợi ý giá bán theo công thức. Người dùng vẫn nhập giá bán thật.
  const suggestPrice = useCallback(
    (input: Omit<Product, 'id'>) => calcBreakdown(input, pricePerGram)?.price ?? null,
    [pricePerGram],
  )

  // Loại nhựa để chọn trong sản phẩm: lấy theo kho, để loại mới thêm ở kho cũng dùng được ở đây.
  const materials = useMemo(() => materialList(spools.rows.map((s) => s.material)), [spools.rows])

  const fields = useMemo(
    () =>
      buildFields(
        categories.rows.map((c) => ({ value: c.value, label: c.label })),
        askNewCategory,
        suggestPrice,
        materials,
      ),
    [categories.rows, askNewCategory, suggestPrice, materials],
  )

  // Giới hạn số sản phẩm được ghim. Không tính sản phẩm đang sửa.
  const featuredLimit = (input: Omit<Product, 'id'>): string | null => {
    if (!input.featured) return null
    const editingId = form.mode === 'edit' ? form.row.id : ''
    const others = products.rows.filter((p) => p.featured && p.id !== editingId).length
    return others >= MAX_FEATURED
      ? `Chỉ ghim tối đa ${MAX_FEATURED} sản phẩm. Bỏ ghim một sản phẩm khác trước.`
      : null
  }

  const closeForm = () => {
    setForm({ mode: 'closed' })
    setFormError(null)
  }

  const save = async (input: Omit<Product, 'id'>) => {
    setSaving(true)
    setFormError(null)
    try {
      if (form.mode === 'edit') await productRepo.update(form.row.id, input)
      else await productRepo.create(input)
      closeForm()
      await products.reload()
    } catch (e) {
      setFormError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (p: Product) => {
    const ok = await confirm({
      title: 'Xóa sản phẩm này?',
      message: `"${p.name}" sẽ bị xóa và không khôi phục được.`,
      confirmLabel: 'Xóa',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await productRepo.remove(p.id)
      await products.reload()
    } catch (e) {
      products.setError((e as Error).message)
    }
  }

  // Bật hoặc tắt ghim ngay trong danh sách. Đổi giao diện trước, lưu lên server ở nền, lỗi thì quay lại.
  const toggleFeatured = async (p: Product) => {
    setToggleError(null)
    if (!p.featured) {
      const pinned = products.rows.filter((r) => r.featured).length
      if (pinned >= MAX_FEATURED) {
        setToggleError(`Chỉ ghim tối đa ${MAX_FEATURED} sản phẩm. Bỏ ghim một sản phẩm khác trước.`)
        return
      }
    }
    const next = !p.featured
    const setFeatured = (value: boolean) =>
      products.setRows((prev) => prev.map((r) => (r.id === p.id ? { ...r, featured: value } : r)))

    setFeatured(next)
    try {
      const { id, ...rest } = p
      await productRepo.update(id, { ...rest, featured: next })
    } catch (e) {
      setFeatured(!next)
      setToggleError((e as Error).message)
    }
  }

  const loading = products.loading || spools.loading || categories.loading
  const error = products.error ?? spools.error

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Sản phẩm và giá bán</h1>
          <p className={`mt-1 text-sm ${supabaseConfigured ? 'text-slate-600' : 'text-amber-900'}`}>
            {supabaseConfigured
              ? 'Dữ liệu lưu trên Supabase. Chi phí điện và nhân công là giả định, chưa xác nhận.'
              : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này. Chi phí điện và nhân công là giả định.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setForm({ mode: 'new' })}
          className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
        >
          Thêm sản phẩm
        </button>
      </div>

      {form.mode !== 'closed' && (
        <RecordForm<Product>
          key={form.mode === 'edit' ? form.row.id : 'new'}
          title={form.mode === 'edit' ? `Sửa: ${form.row.name}` : 'Sản phẩm mới'}
          isNew={form.mode === 'new'}
          fields={fields}
          initial={form.mode === 'edit' ? form.row : emptyInput}
          saving={saving}
          error={formError}
          validate={(input) => validateProduct(input) ?? featuredLimit(input)}
          onSave={save}
          onCancel={closeForm}
        />
      )}

      {askingCategory && (
        <TextPrompt
          title="Thêm danh mục mới"
          label="Tên danh mục"
          confirmLabel="Thêm"
          onConfirm={confirmCategory}
          onCancel={cancelCategory}
        />
      )}

      {error && <p className="text-sm text-red-600">Lỗi tải dữ liệu: {error}</p>}
      {toggleError && <p className="text-sm text-red-600">{toggleError}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && products.rows.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
          Chưa có sản phẩm. Bấm "Thêm sản phẩm" để bắt đầu.
        </p>
      )}

      {!loading && !error && products.rows.length > 0 && (
        <>
          {/* Máy tính bảng và máy tính: bảng đầy đủ, chi tiết giá mở ra khi bấm */}
          <div className="hidden overflow-x-auto rounded-lg border border-slate-200 bg-white md:block">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-2">Ảnh</th>
                  <th className="px-4 py-2">Sản phẩm</th>
                  <th className="px-4 py-2 text-right">Giá vốn</th>
                  <th className="px-4 py-2 text-right">Giá bán</th>
                  <th className="px-4 py-2 text-right">Lãi/sp</th>
                  <th className="px-4 py-2 text-center">Ghim</th>
                  <th className="px-4 py-2 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.rows.map((p) => {
                  const b = calcBreakdown(p, pricePerGram)
                  const open = expandedId === p.id
                  return (
                    <Fragment key={p.id}>
                      <tr className="border-t border-slate-100 align-middle">
                        <td className="px-4 py-2">
                          <Thumb src={p.photos[0]} alt={p.name} />
                        </td>
                        <td className="px-4 py-2">
                          <Link to={`/san-pham/${p.id}`} className="font-medium hover:text-brand-blue hover:underline">
                            {p.name}
                          </Link>
                          <div className="text-xs text-slate-500">
                            {materialsLabel(p)} · {totalGrams(p)} g
                          </div>
                          {!b && <MissingMaterial parts={p.parts} pricePerGram={pricePerGram} />}
                        </td>
                        <td className="px-4 py-2 text-right">{b ? formatVnd(b.cost) : '—'}</td>
                        <td className="px-4 py-2 text-right font-semibold text-brand-blue">
                          {p.sale_price != null ? formatVnd(p.sale_price) : <NoSalePrice />}
                        </td>
                        <td className="px-4 py-2 text-right text-emerald-700">
                          {b && p.sale_price != null ? formatVnd(p.sale_price - b.cost) : '—'}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <FeaturedSwitch on={p.featured} onToggle={() => toggleFeatured(p)} />
                        </td>
                        <td className="space-x-1 px-4 py-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={!b}
                            aria-expanded={open}
                            onClick={() => setExpandedId(open ? null : p.id)}
                            className="rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          >
                            {open ? 'Ẩn' : 'Chi tiết'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ mode: 'edit', row: p })}
                            className="rounded-md px-2 py-1 text-brand-blue hover:bg-brand-blue/10"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(p)}
                            className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50"
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                      {open && b && (
                        <tr className="bg-slate-50">
                          <td colSpan={7} className="px-4 py-3">
                            <BreakdownList b={b} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Điện thoại: mỗi sản phẩm một thẻ, các nút to để bấm dễ */}
          <ul className="space-y-3 md:hidden">
            {products.rows.map((p) => {
              const b = calcBreakdown(p, pricePerGram)
              const open = expandedId === p.id
              return (
                <li key={p.id} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex gap-3">
                    <Thumb src={p.photos[0]} alt={p.name} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/san-pham/${p.id}`} className="block truncate font-medium hover:text-brand-blue">
                        {p.name}
                      </Link>
                      <div className="text-xs text-slate-500">
                        {materialsLabel(p)} · {totalGrams(p)} g
                      </div>
                      {!b && <MissingMaterial parts={p.parts} pricePerGram={pricePerGram} />}
                      {p.sale_price != null ? (
                        <div className="mt-2 flex items-baseline gap-3">
                          <span className="font-display text-lg text-brand-blue">{formatVnd(p.sale_price)}</span>
                          {b && <span className="text-xs text-emerald-700">lãi {formatVnd(p.sale_price - b.cost)}</span>}
                        </div>
                      ) : (
                        <div className="mt-2">
                          <NoSalePrice />
                        </div>
                      )}
                    </div>
                  </div>

                  {open && b && (
                    <div className="mt-3 border-t border-slate-100 pt-3">
                      <BreakdownList b={b} />
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-slate-600">Ghim ở tab Tất cả</span>
                    <FeaturedSwitch on={p.featured} onToggle={() => toggleFeatured(p)} />
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                    <button
                      type="button"
                      disabled={!b}
                      aria-expanded={open}
                      onClick={() => setExpandedId(open ? null : p.id)}
                      className="rounded-lg bg-slate-100 py-2 font-medium text-slate-700 disabled:opacity-40"
                    >
                      {open ? 'Ẩn' : 'Chi tiết'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ mode: 'edit', row: p })}
                      className="rounded-lg bg-brand-blue/10 py-2 font-medium text-brand-blue"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      className="rounded-lg bg-red-50 py-2 font-medium text-red-600"
                    >
                      Xóa
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <p className="text-xs text-slate-500">
        Giá vốn do app tính: nhựa theo giá trung bình trong kho filament, cộng điện, công, bao bì và hao hụt. Giá bán do bạn nhập.
        Ô gợi ý trong form theo công thức giá vốn × (1 + % lợi nhuận), làm tròn lên 1.000đ.
      </p>
    </section>
  )
}

// Hiện khi sản phẩm chưa có giá bán.
function NoSalePrice() {
  return <span className="text-xs font-normal text-slate-400">chưa nhập</span>
}

function Thumb({ src, alt }: { src?: string; alt: string }) {
  if (!src) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] text-slate-400">
        Không ảnh
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" className="h-12 w-12 shrink-0 rounded-md object-cover" />
}

// Gợi ý khi kho chưa có cuộn của một loại nhựa, kèm liên kết tới trang Kho.
function MissingMaterial({ parts, pricePerGram }: { parts: Product['parts']; pricePerGram: Map<string, number> }) {
  const missing = [...new Set(parts.map((p) => p.material).filter((m) => !pricePerGram.has(normalizeMaterial(m))))]
  return (
    <p className="mt-1 text-xs text-red-600">
      Thiếu giá {missing.join(', ')}.{' '}
      <Link to="/kho" className="font-semibold underline underline-offset-2">
        Thêm cuộn trong Kho filament
      </Link>
    </p>
  )
}

// Nút gạt bật/tắt ghim. Viên tròn trượt sang phải khi bật.
function FeaturedSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Ghim ở tab Tất cả"
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50 ${
        on ? 'bg-brand-blue' : 'bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
          on ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}

function BreakdownList({ b }: { b: CostBreakdown }) {
  const rows: [string, number][] = [
    ['Tiền nhựa', b.material],
    ['Điện', b.electricity],
    ['Công', b.labor],
    ['Bao bì', b.packaging],
    ['Hao hụt', b.waste],
  ]
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-5">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-2 sm:block">
          <dt className="text-slate-500">{label}</dt>
          <dd className="font-medium text-ink">{formatVnd(value)}</dd>
        </div>
      ))}
    </dl>
  )
}
