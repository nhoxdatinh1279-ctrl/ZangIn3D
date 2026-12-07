import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useConfirm } from '../components/ConfirmDialog'
import RecordForm from '../components/RecordForm'
import type { FieldDef } from '../components/RecordForm'
import StickyNote from '../components/StickyNote'
import type { Offset } from '../components/StickyNote'
import { useCollection } from '../hooks/useCollection'
import { createCustomer, listCustomers } from '../lib/customerRepo'
import { orderRepo } from '../lib/orderRepo'
import { productRepo } from '../lib/productRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Customer } from '../types/customer'
import type { Order, Priority } from '../types/order'

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

// Giá trị đặc biệt trong ô chọn khách: tạo khách hàng mới ngay khi lưu đơn.
const NEW_CUSTOMER = '__new__'

const PRIORITY_OPTIONS = [
  { value: 'high', label: 'Cao' },
  { value: 'medium', label: 'Trung bình' },
  { value: 'low', label: 'Thấp' },
]

const STATUS_OPTIONS = [
  { value: 'todo', label: 'Cần làm' },
  { value: 'done', label: 'Đã xong' },
]

const todayIso = () => new Date().toISOString().slice(0, 10)

const emptyInput: Omit<Order, 'id'> = {
  customer_id: null,
  customer_name: '',
  items: [],
  priority: 'medium',
  due_date: todayIso(),
  status: 'todo',
  note: '',
}

// Vị trí giấy note đã kéo, lưu theo trình duyệt để tải lại trang vẫn giữ nguyên.
const OFFSETS_KEY = 'zang-in-3d.note-offsets'

function readOffsets(): Record<string, Offset> {
  try {
    const raw = localStorage.getItem(OFFSETS_KEY)
    if (raw) return JSON.parse(raw) as Record<string, Offset>
  } catch {
    // Không đọc được thì bắt đầu với vị trí mặc định.
  }
  return {}
}

type FormState = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; row: Order }

export default function TasksPage() {
  const { rows, loading, error, setError, reload } = useCollection(orderRepo)
  const confirm = useConfirm()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<{ id: string; name: string }[]>([])

  const [showDone, setShowDone] = useState(false)
  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [offsets, setOffsets] = useState<Record<string, Offset>>(readOffsets)
  const [zoomId, setZoomId] = useState<string | null>(null)
  const [returning, setReturning] = useState(false)
  const returnTimer = useRef<number | null>(null)

  const loadCustomers = () =>
    listCustomers()
      .then(setCustomers)
      .catch(() => setCustomers([]))

  useEffect(() => {
    loadCustomers()
    productRepo
      .list()
      .then((list) => setProducts(list.map((p) => ({ id: p.id, name: p.name }))))
      .catch(() => setProducts([]))
  }, [])

  useEffect(() => () => {
    if (returnTimer.current) clearTimeout(returnTimer.current)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(OFFSETS_KEY, JSON.stringify(offsets))
    } catch {
      // Trình duyệt chặn lưu trữ thì bỏ qua, vị trí chỉ giữ trong phiên này.
    }
  }, [offsets])

  const productNames = useMemo(() => new Map(products.map((p) => [p.id, p.name])), [products])

  // Các ô của form: khách chọn từ danh sách, sản phẩm chọn từ danh mục.
  const fields = useMemo<FieldDef<Order>[]>(
    () => [
      {
        key: 'customer_id',
        label: 'Khách hàng',
        type: 'select',
        required: true,
        options: [
          { value: '', label: '— Chọn khách hàng —' },
          ...customers.map((c) => ({ value: c.id, label: c.name })),
          { value: NEW_CUSTOMER, label: '+ Khách hàng mới' },
        ],
      },
      { key: 'customer_name', label: 'Tên khách hàng mới (khi chọn "Khách hàng mới")', type: 'text' },
      { key: 'priority', label: 'Độ ưu tiên', type: 'select', required: true, options: PRIORITY_OPTIONS },
      { key: 'due_date', label: 'Ngày giao', type: 'date', required: true },
      { key: 'status', label: 'Trạng thái', type: 'select', options: STATUS_OPTIONS },
      {
        key: 'items',
        label: 'Sản phẩm trong đơn',
        type: 'items',
        required: true,
        full: true,
        options: [...productNames].map(([value, label]) => ({ value, label })),
      },
      { key: 'note', label: 'Ghi chú', type: 'textarea', full: true },
    ],
    [customers, productNames],
  )

  const validateOrder = (input: Omit<Order, 'id'>): string | null => {
    if (input.items.length === 0) return 'Thêm ít nhất một sản phẩm.'
    if (input.items.some((i) => !i.product_id)) return 'Chọn sản phẩm cho mỗi dòng.'
    if (input.customer_id === NEW_CUSTOMER && !input.customer_name.trim()) return 'Nhập tên khách hàng mới.'
    return null
  }

  // Tên sản phẩm và số lượng hiển thị trên giấy note.
  const labelsOf = (order: Order) =>
    order.items.map((i) => `${productNames.get(i.product_id) ?? 'Sản phẩm đã xóa'} x${i.quantity}`)

  // Việc cần làm lên trước, xếp theo độ ưu tiên rồi đến ngày giao. Việc đã xong xuống cuối.
  const board = useMemo(
    () =>
      rows
        .filter((o) => showDone || o.status === 'todo')
        .sort(
          (a, b) =>
            Number(a.status === 'done') - Number(b.status === 'done') ||
            PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
            a.due_date.localeCompare(b.due_date),
        ),
    [rows, showDone],
  )

  const zoomed = zoomId ? rows.find((o) => o.id === zoomId) : undefined
  const todoCount = rows.filter((o) => o.status === 'todo').length

  // Phóng to: khóa cuộn trang và đóng bằng phím Esc.
  useEffect(() => {
    if (!zoomed) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [zoomed])

  const moveNote = (id: string, offset: Offset) => setOffsets((prev) => ({ ...prev, [id]: offset }))

  // Đưa mọi note về vị trí cũ. Các note trượt về chậm để người dùng thấy chuyển động.
  const resetPositions = () => {
    setReturning(true)
    setOffsets({})
    if (returnTimer.current) clearTimeout(returnTimer.current)
    returnTimer.current = window.setTimeout(() => setReturning(false), 700)
  }

  const closeForm = () => {
    setForm({ mode: 'closed' })
    setFormError(null)
  }

  const save = async (input: Omit<Order, 'id'>) => {
    setSaving(true)
    setFormError(null)
    try {
      let customerId: string | null = input.customer_id || null
      let customerName = input.customer_name

      if (input.customer_id === NEW_CUSTOMER) {
        const created = await createCustomer({ name: input.customer_name.trim(), phone: '', address: '', note: '' })
        customerId = created.id
        customerName = created.name
      } else if (customerId) {
        customerName = customers.find((c) => c.id === customerId)?.name ?? customerName
      }

      const payload: Omit<Order, 'id'> = { ...input, customer_id: customerId, customer_name: customerName }
      if (form.mode === 'edit') await orderRepo.update(form.row.id, payload)
      else await orderRepo.create(payload)

      closeForm()
      await Promise.all([reload(), loadCustomers()])
    } catch (e) {
      setFormError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const toggleDone = async (order: Order) => {
    const { id, ...rest } = order
    try {
      await orderRepo.update(id, { ...rest, status: order.status === 'done' ? 'todo' : 'done' })
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const edit = (order: Order) => {
    setZoomId(null)
    setForm({ mode: 'edit', row: order })
  }

  const remove = async (order: Order) => {
    const ok = await confirm({
      title: 'Xóa công việc này?',
      message: `Đơn của "${order.customer_name}" sẽ bị xóa và không khôi phục được.`,
      confirmLabel: 'Xóa',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await orderRepo.remove(order.id)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Công việc</h1>
          <p className="mt-1 text-sm text-slate-600">
            {todoCount} đơn cần làm. Kéo giấy note để sắp xếp, bấm để phóng to.{' '}
            {supabaseConfigured
              ? 'Dữ liệu lưu trên Supabase.'
              : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={showDone}
              onChange={(e) => setShowDone(e.target.checked)}
              className="h-4 w-4 accent-brand-blue"
            />
            Hiện đã xong
          </label>
          <button
            type="button"
            onClick={() => setForm({ mode: 'new' })}
            className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
          >
            Thêm công việc
          </button>
        </div>
      </div>

      {form.mode !== 'closed' && (
        <RecordForm<Order>
          key={form.mode === 'edit' ? form.row.id : 'new'}
          title={form.mode === 'edit' ? `Sửa đơn: ${form.row.customer_name}` : 'Công việc mới'}
          isNew={form.mode === 'new'}
          fields={fields}
          initial={form.mode === 'edit' ? form.row : emptyInput}
          saving={saving}
          error={formError}
          validate={validateOrder}
          onSave={save}
          onCancel={closeForm}
        />
      )}

      {error && <p className="text-sm text-red-600">Lỗi: {error}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && (
        <div className="chalkboard rounded-2xl border-[10px] border-[#8a5a33] p-6 shadow-xl md:p-8">
          {board.length === 0 ? (
            <p className="py-16 text-center font-display text-lg text-white/70">
              Không còn việc nào. Bấm "Thêm công việc" để ghi đơn mới lên bảng.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {board.map((order, i) => (
                <StickyNote
                  key={order.id}
                  order={order}
                  index={i}
                  itemLabels={labelsOf(order)}
                  offset={offsets[order.id]}
                  returning={returning}
                  onMove={(offset) => moveNote(order.id, offset)}
                  onZoom={(o) => setZoomId(o.id)}
                  onDone={toggleDone}
                  onEdit={edit}
                  onDelete={remove}
                />
              ))}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={resetPositions}
              disabled={Object.keys(offsets).length === 0}
              className="rounded-full px-4 py-2 text-sm text-white/80 ring-1 ring-white/30 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Đưa giấy note về vị trí cũ
            </button>
          </div>
        </div>
      )}

      {zoomed &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setZoomId(null)
            }}
            className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              aria-label="Đóng"
              onClick={() => setZoomId(null)}
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/60"
            >
              ×
            </button>
            <div className="w-full max-w-md">
              <StickyNote
                order={zoomed}
                index={0}
                variant="zoom"
                itemLabels={labelsOf(zoomed)}
                onDone={toggleDone}
                onEdit={edit}
                onDelete={remove}
              />
            </div>
          </div>,
          document.body,
        )}
    </section>
  )
}
