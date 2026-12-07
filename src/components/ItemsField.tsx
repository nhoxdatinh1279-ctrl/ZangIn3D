import type { OrderItem } from '../types/order'
import { parseParts } from './PartsField'

type Option = { value: string; label: string }

type Props = {
  id: string
  value: string            // JSON của danh sách sản phẩm trong đơn
  options: Option[]        // danh mục sản phẩm để chọn
  onChange: (value: string) => void
}

// Danh sách sản phẩm trong một đơn: chọn sản phẩm từ danh mục và nhập số lượng.
export default function ItemsField({ id, value, options, onChange }: Props) {
  const items = parseParts(value) as unknown as OrderItem[]

  const write = (next: OrderItem[]) => onChange(JSON.stringify(next))
  const patch = (index: number, change: Partial<OrderItem>) =>
    write(items.map((item, i) => (i === index ? { ...item, ...change } : item)))
  const removeAt = (index: number) => write(items.filter((_, i) => i !== index))
  const add = () => write([...items, { product_id: options[0]?.value ?? '', quantity: 1 }])

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20'

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="grid grid-cols-[1fr_6rem_auto] items-end gap-2">
          <label className="space-y-1 text-xs text-slate-500">
            Sản phẩm
            <select
              id={i === 0 ? id : undefined}
              value={item.product_id}
              onChange={(e) => patch(i, { product_id: e.target.value })}
              className={inputClass}
            >
              <option value="">— Chọn sản phẩm —</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-slate-500">
            Số lượng
            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) => patch(i, { quantity: Math.max(1, Number(e.target.value) || 1) })}
              className={inputClass}
            />
          </label>
          <button
            type="button"
            aria-label={`Bỏ sản phẩm ${i + 1}`}
            onClick={() => removeAt(i)}
            disabled={items.length === 1}
            className="mb-0.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-40"
          >
            Bỏ
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        disabled={options.length === 0}
        className="rounded-lg border border-dashed border-brand-blue/40 bg-brand-sky/5 px-4 py-2 text-sm font-medium text-brand-blue hover:bg-brand-sky/10 disabled:opacity-40"
      >
        + Thêm sản phẩm
      </button>
    </div>
  )
}
