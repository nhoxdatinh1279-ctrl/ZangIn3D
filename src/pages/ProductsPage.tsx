import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useConfirm } from '../components/ConfirmDialog'
import { PRODUCT_CATEGORIES } from '../config/categories'
import RecordForm from '../components/RecordForm'
import type { FieldDef } from '../components/RecordForm'
import { useCollection } from '../hooks/useCollection'
import { productRepo } from '../lib/productRepo'
import { spoolRepo } from '../lib/filamentRepo'
import { calcBreakdown, pricePerGramByMaterial } from '../lib/pricing'
import { supabaseConfigured } from '../lib/supabase'
import type { Product } from '../types/product'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

const MATERIAL_OPTIONS = ['PLA', 'PETG', 'ABS', 'TPU', 'ASA'].map((m) => ({ value: m, label: m }))

const fields: FieldDef<Product>[] = [
  { key: 'name', label: 'Tên sản phẩm', type: 'text', required: true },
  { key: 'category', label: 'Danh mục', type: 'select', required: true, options: PRODUCT_CATEGORIES },
  { key: 'material', label: 'Loại nhựa', type: 'select', required: true, options: MATERIAL_OPTIONS },
  { key: 'grams', label: 'Nhựa (g)', type: 'number', required: true, min: 0 },
  { key: 'print_hours', label: 'Thời gian in (giờ)', type: 'number', required: true, min: 0, step: 0.1 },
  { key: 'labor_minutes', label: 'Nhân công (phút)', type: 'number', min: 0 },
  { key: 'packaging_cost', label: 'Bao bì (đ)', type: 'number', min: 0 },
  { key: 'waste_pct', label: 'Hao hụt (%)', type: 'number', min: 0 },
  { key: 'markup_pct', label: 'Lợi nhuận (%)', type: 'number', min: 0 },
  { key: 'dimensions', label: 'Kích thước hiển thị', type: 'text', placeholder: 'Ví dụ: khoảng 4 × 3 cm' },
  { key: 'model_file_url', label: 'Link file 3D', type: 'text', placeholder: 'https://...' },
  { key: 'description', label: 'Giới thiệu (cho khách xem)', type: 'textarea', full: true },
  { key: 'photos', label: 'Ảnh thực tế (mỗi dòng một đường dẫn)', type: 'lines', full: true },
  { key: 'renders_3d', label: 'Ảnh 3D (mỗi dòng một đường dẫn)', type: 'lines', full: true },
]

const emptyInput: Omit<Product, 'id'> = {
  name: '',
  category: 'mo-hinh',
  material: 'PLA',
  grams: 0,
  print_hours: 0,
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
          validate={(input) => (input.photos.length === 0 ? 'Thêm ít nhất một ảnh thực tế.' : null)}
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
                <th className="px-3 py-2 text-right">Nhựa (g)</th>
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
                const perGram = pricePerGram.get(p.material)
                const missingMaterial = perGram === undefined
                const b = calcBreakdown(p, perGram ?? 0)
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
                    <td className="px-3 py-2">{p.material}</td>
                    <td className="px-3 py-2 text-right">{p.grams}</td>
                    <td className="px-3 py-2 text-right">{missingMaterial ? '—' : formatVnd(b.material)}</td>
                    <td className="px-3 py-2 text-right">{formatVnd(b.electricity)}</td>
                    <td className="px-3 py-2 text-right">{formatVnd(b.labor)}</td>
                    <td className="px-3 py-2 text-right">{formatVnd(b.packaging)}</td>
                    <td className="px-3 py-2 text-right">{formatVnd(b.waste)}</td>
                    <td className="px-3 py-2 text-right">{formatVnd(b.cost)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-brand-blue">
                      {missingMaterial ? 'Thiếu giá nhựa' : formatVnd(b.price)}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-700">
                      {missingMaterial ? '—' : formatVnd(b.profit)}
                    </td>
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
        Giá bán = giá vốn × (1 + % lợi nhuận), làm tròn lên 1.000đ. Giá nhựa lấy trung bình từ kho filament.
      </p>
    </section>
  )
}
