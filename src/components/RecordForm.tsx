import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { useConfirm } from './ConfirmDialog'
import ImageUploadField from './ImageUploadField'
import PartsField, { parseParts } from './PartsField'
import ItemsField from './ItemsField'

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'textarea' | 'lines' | 'images' | 'parts' | 'items' | 'bool' | 'color'

// Giá trị của lựa chọn "thêm mới" trong ô chọn. Chọn nó sẽ gọi onAddNew của ô đó.
export const ADD_NEW_OPTION = '__add_new__'

export type FieldDef<T> = {
  key: keyof T & string
  label: string
  type: FieldType
  onAddNew?: () => Promise<string | null>  // trả về giá trị mới để chọn, hoặc null để giữ lựa chọn cũ
  required?: boolean
  min?: number
  step?: number
  options?: { value: string; label: string }[]
  full?: boolean        // chiếm cả hàng trên màn hình rộng
  placeholder?: string
  optional?: boolean    // ô số để trống thì lưu null, không lưu 0
  // Gợi ý giá trị, hiện phía trên ô nhập. Bấm "Dùng gợi ý" sẽ điền giá trị đó vào ô.
  suggest?: (input: Omit<T, 'id'>) => number | null
}

type Values = Record<string, string>

// Chuyển dữ liệu thành chuỗi để hiển thị trong form.
function toValues<T>(fields: FieldDef<T>[], row: Partial<T>): Values {
  const values: Values = {}
  for (const f of fields) {
    const v = row[f.key] as unknown
    if (f.type === 'parts' || f.type === 'items') values[f.key] = JSON.stringify(v ?? [])
    else if (Array.isArray(v)) values[f.key] = v.join('\n')
    else if (v === undefined || v === null) values[f.key] = ''
    else values[f.key] = String(v)
  }
  return values
}

// Chuyển chuỗi trong form về đúng kiểu dữ liệu.
function fromValues<T>(fields: FieldDef<T>[], values: Values): Omit<T, 'id'> {
  const out: Record<string, unknown> = {}
  for (const f of fields) {
    const raw = (values[f.key] ?? '').trim()
    if (f.type === 'number') out[f.key] = raw === '' ? (f.optional ? null : 0) : Number(raw)
    else if (f.type === 'bool') out[f.key] = raw === 'true'
    else if (f.type === 'parts' || f.type === 'items') out[f.key] = parseParts(raw)
    else if (f.type === 'lines' || f.type === 'images') out[f.key] = raw.split('\n').map((s) => s.trim()).filter(Boolean)
    else out[f.key] = raw
  }
  return out as Omit<T, 'id'>
}

// Kiểm tra từng trường: bắt buộc nhập, số có hợp lệ và không nhỏ hơn giá trị tối thiểu.
function validateValues<T>(fields: FieldDef<T>[], values: Values): string | null {
  for (const f of fields) {
    const raw = (values[f.key] ?? '').trim()
    if (f.required && raw === '') return `Nhập ${f.label.toLowerCase()}.`
    if (f.type === 'number' && raw !== '') {
      const n = Number(raw)
      if (!Number.isFinite(n)) return `${f.label} phải là số.`
      if (f.min !== undefined && n < f.min) return `${f.label} không được nhỏ hơn ${f.min}.`
    }
  }
  return null
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

// Ô gợi ý nằm phía trên ô nhập. Chưa đủ dữ liệu thì báo, không điền gì.
function Suggestion({ value, onUse }: { value: number | null; onUse: (n: number) => void }) {
  if (value === null) {
    return <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">Gợi ý: chưa đủ dữ liệu kho để tính.</p>
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-brand-sky/10 px-3 py-2 text-xs text-slate-700">
      <span>
        Gợi ý theo công thức: <strong className="text-sm text-brand-blue">{formatVnd(value)}</strong>
      </span>
      <button
        type="button"
        onClick={() => onUse(value)}
        className="rounded-full bg-white px-3 py-1 font-semibold text-brand-blue ring-1 ring-brand-blue/30 transition hover:bg-brand-blue hover:text-white"
      >
        Dùng gợi ý
      </button>
    </div>
  )
}

type Props<T extends { id: string }> = {
  title: string
  isNew: boolean
  fields: FieldDef<T>[]
  initial: Partial<T>
  saving: boolean
  error: string | null
  validate?: (input: Omit<T, 'id'>) => string | null
  onSave: (input: Omit<T, 'id'>) => void
  onCancel: () => void
}

// Form thêm hoặc sửa, sinh tự động từ danh sách trường.
export default function RecordForm<T extends { id: string }>({
  title,
  isNew,
  fields,
  initial,
  saving,
  error,
  validate,
  onSave,
  onCancel,
}: Props<T>) {
  const [values, setValues] = useState<Values>(() => toValues(fields, initial))
  const [validation, setValidation] = useState<string | null>(null)

  const setValue = (key: string) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }))

  // Ô chọn có lựa chọn "thêm mới": mở hộp nhập, rồi chọn giá trị vừa tạo. Hủy thì giữ lựa chọn cũ.
  const handleSelect = (f: FieldDef<T>) => async (e: ChangeEvent<HTMLSelectElement>) => {
    if (f.onAddNew && e.target.value === ADD_NEW_OPTION) {
      const created = await f.onAddNew()
      if (created) setValues((v) => ({ ...v, [f.key]: created }))
      return
    }
    setValues((v) => ({ ...v, [f.key]: e.target.value }))
  }

  const confirm = useConfirm()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const message = validateValues(fields, values)
    if (message) {
      setValidation(message)
      return
    }
    const input = fromValues(fields, values)
    const crossMessage = validate?.(input) ?? null
    if (crossMessage) {
      setValidation(crossMessage)
      return
    }
    // Hỏi xác nhận trước khi lưu, sau khi dữ liệu đã hợp lệ.
    const ok = await confirm({
      title: isNew ? 'Thêm mục mới này?' : 'Lưu thay đổi này?',
      message: isNew ? 'Mục sẽ được thêm vào danh sách.' : 'Thông tin sẽ được cập nhật.',
      confirmLabel: 'Lưu',
    })
    if (!ok) return

    setValidation(null)
    onSave(input)
  }

  const renderInput = (f: FieldDef<T>): ReactNode => {
    const id = `field-${f.key}`
    const value = values[f.key] ?? ''

    if (f.type === 'select') {
      return (
        <select id={id} className={inputClass} value={value} onChange={handleSelect(f)}>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    }

    if (f.type === 'color') {
      const isHex = /^#[0-9a-f]{6}$/i.test(value)
      return (
        <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="color"
            value={isHex ? value : '#000000'}
            onChange={setValue(f.key)}
            aria-label="Chọn màu"
            className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
          />
          <input
            id={id}
            type="text"
            value={value}
            onChange={setValue(f.key)}
            placeholder="#RRGGBB"
            maxLength={7}
            className={`${inputClass} w-36 font-mono uppercase`}
          />
        </div>
        {f.options && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Màu thông dụng">
            {f.options.map((o) => {
              const active = value.toLowerCase() === o.value.toLowerCase()
              return (
                <button
                  key={o.value}
                  type="button"
                  title={o.label}
                  aria-label={o.label}
                  aria-pressed={active}
                  onClick={() => setValues((v) => ({ ...v, [f.key]: o.value }))}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50 ${
                    active ? 'ring-2 ring-brand-blue ring-offset-2' : ''
                  }`}
                >
                  <span className="block h-6 w-6 rounded-full ring-1 ring-slate-300" style={{ background: o.value }} />
                </button>
              )
            })}
          </div>
        )}
        </div>
      )
    }

    if (f.type === 'bool') {
      return (
        <label className="flex items-center gap-2 pt-1 text-sm text-slate-700">
          <input
            id={id}
            type="checkbox"
            checked={value === 'true'}
            onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: String(e.target.checked) }))}
            className="h-4 w-4 accent-brand-blue"
          />
          Bật
        </label>
      )
    }

    if (f.type === 'items') {
      return (
        <ItemsField
          id={id}
          value={value}
          options={f.options ?? []}
          onChange={(v) => setValues((prev) => ({ ...prev, [f.key]: v }))}
        />
      )
    }

    if (f.type === 'parts') {
      return (
        <PartsField
          id={id}
          value={value}
          options={(f.options ?? []).map((o) => o.value)}
          onChange={(v) => setValues((prev) => ({ ...prev, [f.key]: v }))}
        />
      )
    }

    if (f.type === 'images') {
      return (
        <ImageUploadField
          id={id}
          value={value}
          onChange={(v) => setValues((prev) => ({ ...prev, [f.key]: v }))}
        />
      )
    }

    if (f.type === 'textarea' || f.type === 'lines') {
      return (
        <textarea
          id={id}
          className={inputClass}
          rows={f.type === 'lines' ? 3 : 2}
          placeholder={f.placeholder ?? (f.type === 'lines' ? 'Mỗi dòng một đường dẫn' : undefined)}
          value={value}
          onChange={setValue(f.key)}
        />
      )
    }

    return (
      <input
        id={id}
        className={inputClass}
        type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
        step={f.type === 'number' ? f.step ?? 1 : undefined}
        min={f.type === 'number' ? f.min : undefined}
        inputMode={f.type === 'number' ? 'decimal' : undefined}
        placeholder={f.placeholder}
        value={value}
        onChange={setValue(f.key)}
      />
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-700">{title}</h2>

      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={`space-y-1 text-sm ${f.full ? 'md:col-span-2' : ''}`}>
            <label htmlFor={`field-${f.key}`} className="text-slate-600">
              {f.label}
              {f.required && ' *'}
            </label>
            {f.suggest && (
              <Suggestion
                value={f.suggest(fromValues(fields, values))}
                onUse={(n) => setValues((v) => ({ ...v, [f.key]: String(n) }))}
              />
            )}
            {renderInput(f)}
          </div>
        ))}
      </div>

      {(validation || error) && <p className="text-sm text-red-600">{validation ?? error}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full px-5 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60"
        >
          {saving ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  )
}
