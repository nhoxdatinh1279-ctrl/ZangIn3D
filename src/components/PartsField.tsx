import type { ProductPart } from '../types/product'

// Đọc chuỗi JSON từ form thành danh sách loại nhựa. Chuỗi lỗi thì trả về danh sách rỗng.
export function parseParts(raw: string): ProductPart[] {
  try {
    const value = JSON.parse(raw || '[]')
    return Array.isArray(value) ? (value as ProductPart[]) : []
  } catch {
    return []
  }
}

type Props = {
  id: string
  value: string            // JSON của danh sách loại nhựa
  options: string[]        // các loại nhựa có thể chọn, lấy từ kho và danh sách thông dụng
  onChange: (value: string) => void
}

// Danh sách các loại nhựa của một sản phẩm. Mỗi dòng: loại nhựa, số gram, số giờ in.
export default function PartsField({ id, value, options, onChange }: Props) {
  const parts = parseParts(value)

  const write = (next: ProductPart[]) => onChange(JSON.stringify(next))
  const patch = (index: number, change: Partial<ProductPart>) =>
    write(parts.map((p, i) => (i === index ? { ...p, ...change } : p)))
  const removeAt = (index: number) => write(parts.filter((_, i) => i !== index))
  const add = () => write([...parts, { material: 'PLA', grams: 0, print_hours: 0 }])

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20'

  return (
    <div className="space-y-3">
      {parts.map((part, i) => (
        <div key={i} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <label className="space-y-1 text-xs text-slate-500">
            Loại nhựa
            <select
              id={i === 0 ? id : undefined}
              value={part.material}
              onChange={(e) => patch(i, { material: e.target.value })}
              className={`${inputClass} text-ink`}
            >
              {/* Giữ loại nhựa cũ của dòng này dù nó đã bị xóa khỏi kho */}
              {[...new Set([...options, part.material])].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-slate-500">
            Số gram
            <input
              type="number"
              min={0}
              value={part.grams}
              onChange={(e) => patch(i, { grams: Number(e.target.value) || 0 })}
              className={`${inputClass} text-ink`}
            />
          </label>
          <label className="space-y-1 text-xs text-slate-500">
            Giờ in
            <input
              type="number"
              min={0}
              step={0.1}
              value={part.print_hours}
              onChange={(e) => patch(i, { print_hours: Number(e.target.value) || 0 })}
              className={`${inputClass} text-ink`}
            />
          </label>
          <button
            type="button"
            aria-label={`Bỏ loại nhựa ${i + 1}`}
            onClick={() => removeAt(i)}
            disabled={parts.length === 1}
            className="col-span-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-40 sm:col-span-1 sm:mb-0.5"
          >
            Bỏ
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="rounded-lg border border-dashed border-brand-blue/40 bg-brand-sky/5 px-4 py-2 text-sm font-medium text-brand-blue hover:bg-brand-sky/10"
      >
        + Thêm loại nhựa
      </button>
    </div>
  )
}
