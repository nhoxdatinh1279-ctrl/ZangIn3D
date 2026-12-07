import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useConfirm } from '../components/ConfirmDialog'
import RecordForm from '../components/RecordForm'
import type { FieldDef } from '../components/RecordForm'
import { PRODUCT_CATEGORIES } from '../config/categories'
import { useCollection } from '../hooks/useCollection'
import { spoolRepo } from '../lib/filamentRepo'
import { productRepo } from '../lib/productRepo'
import { calcBreakdown, materialsLabel, pricePerGramByMaterial, totalGrams } from '../lib/pricing'
import { supabaseConfigured } from '../lib/supabase'
import type { Product } from '../types/product'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

const fields: FieldDef<Product>[] = [
  { key: 'name', label: 'Tên sản phẩm', type: 'text', required: true },
  { key: 'category', label: 'Danh mục', type: 'select', required: true, options: PRODUCT_CATEGORIES },
  { key: 'parts', label: 'Loại nhựa, số gram và giờ in (mỗi loại một dòng)', type: 'parts', required: true, full: true },
  { key: 'labor_minutes', label: 'Nhân công (phút)', type: 'number', min: 0 },
  { key: 'packaging_cost', label: 'Bao bì (đ)', type: 'number', min: 0 },
  { key: 'waste_pct', label: 'Hao hụt (%)', type: 'number', min: 0 },
  { key: 'markup_pct', label: 'Lợi nhuận (%)', type: 'number', min: 0 },
  { key: 'dimensions', label: 'Kích thước hiển thị', type: 'text', placeholder: 'Ví dụ: khoảng 4 × 3 cm' },
  { key: 'model_file_url', label: 'Link file 3D', type: 'text', placeholder: 'https://...' },
  { key: 'description', label: 'Giới thiệu (cho khách xem)', type: 'textarea', full: true },
  { key: 'photos', label: 'Ảnh thực tế (chọn nhiều ảnh)', type: 'images', full: true },
  { key: 'renders_3d', label: 'Ảnh 3D (chọn nhiều ảnh)', type: 'images', full: true },
]

const emptyInput: Omit<Product, 'id'> = {
  name: '',
  category: 'mo-hinh',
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
  const confirm = useConfirm()

  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Giá nhựa trung bình trên mỗi gram, tính theo từng loại nhựa trong kho.
  const pricePerGram = useMemo(() => pricePerGramByMaterial(spools.rows), [spools.rows])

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

  const loading = products.loading || spools.loading
  const error = products.error ?? spools.error

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Sản phẩm và giá bán</h1>
          <p className="mt-1 text-sm text-amber-900">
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
          validate={validateProduct}
          onSave={save}
          onCancel={closeForm}
        />
      )}

      {error && <p className="text-sm text-red-600">Lỗi tải dữ liệu: {error}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && products.rows.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
          Chưa có sản phẩm. Bấm "Thêm sản phẩm" để bắt đầu.
        </p>
      )}

      {!loading && !error && products.rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">Ảnh</th>
                <th className="px-3 py-2">Sản phẩm</th>
                <th className="px-3 py-2">Nhựa</th>
                <th className="px-3 py-2 text-right">Tổng (g)</th>
                <th className="px-3 py-2 text-right">Tiền nhựa</th>
                <th className="px-3 py-2 text-right">Điện</th>
                <th className="px-3 py-2 text-right">Công</th>
                <th className="px-3 py-2 text-right">Bao bì</th>
                <th className="px-3 py-2 text-right">Hao hụt</th>
                <th className="px-3 py-2 text-right">Giá vốn</th>
                <th className="px-3 py-2 text-right">Giá bán</th>
                <th className="px-3 py-2 text-right">Lãi/sp</th>
                <th className="px-3 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.rows.map((p) => {
                const b = calcBreakdown(p, pricePerGram)
                return (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-3 py-2">
                      {p.photos[0] ? (
                        <Link to={`/san-pham/${p.id}`}>
                          <img src={p.photos[0]} alt={p.name} loading="lazy" className="h-12 w-12 rounded-md object-cover" />
                        </Link>
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-400">
                          Không ảnh
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 font-medium">
                      <Link to={`/san-pham/${p.id}`} className="hover:text-brand-blue hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{materialsLabel(p)}</td>
                    <td className="px-3 py-2 text-right">{totalGrams(p)}</td>
                    <td className="px-3 py-2 text-right">{b ? formatVnd(b.material) : '—'}</td>
                    <td className="px-3 py-2 text-right">{b ? formatVnd(b.electricity) : '—'}</td>
                    <td className="px-3 py-2 text-right">{b ? formatVnd(b.labor) : '—'}</td>
                    <td className="px-3 py-2 text-right">{b ? formatVnd(b.packaging) : '—'}</td>
                    <td className="px-3 py-2 text-right">{b ? formatVnd(b.waste) : '—'}</td>
                    <td className="px-3 py-2 text-right">{b ? formatVnd(b.cost) : '—'}</td>
                    <td className="px-3 py-2 text-right font-semibold text-brand-blue">
                      {b ? formatVnd(b.price) : 'Thiếu giá nhựa'}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-700">{b ? formatVnd(b.profit) : '—'}</td>
                    <td className="space-x-2 px-3 py-2 text-right whitespace-nowrap">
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
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-500">
        Giá bán = giá vốn × (1 + % lợi nhuận), làm tròn lên 1.000đ. Mỗi loại nhựa tính theo giá trung bình trong kho filament.
      </p>
    </section>
  )
}
