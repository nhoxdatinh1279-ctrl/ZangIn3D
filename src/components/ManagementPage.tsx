import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Repo } from '../lib/createRepo'
import { useCollection } from '../hooks/useCollection'
import { useConfirm } from './ConfirmDialog'
import RecordForm from './RecordForm'
import type { FieldDef } from './RecordForm'
import SegmentedControl from './SegmentedControl'

export type Column<T> = {
  label: string
  render: (row: T) => ReactNode
  align?: 'right'
}

// Bộ lọc các dòng trong bảng. match trả về true nếu dòng khớp giá trị đang chọn.
export type RowFilter<T> = {
  label: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  match: (row: T, value: string) => boolean
}

// Các hàm mà nút riêng của một dòng có thể dùng để tải lại danh sách hoặc báo lỗi.
export type ManagementContext = {
  reload: () => Promise<void>
  setError: (message: string | null) => void
  closeForm: () => void
}

type Props<T extends { id: string }> = {
  title: string
  repo: Repo<T>
  fields: FieldDef<T>[]
  columns: Column<T>[]
  emptyInput: Omit<T, 'id'>
  validate?: (input: Omit<T, 'id'>) => string | null
  rowLabel: (row: T) => string        // tên hiển thị trong hộp xác nhận xóa
  summary?: (rows: T[]) => ReactNode  // khối tổng hợp phía trên bảng
  notice?: ReactNode                  // thông báo, ví dụ chưa kết nối Supabase
  addLabel?: string
  formExtra?: (row: T, ctx: ManagementContext) => ReactNode    // nội dung thêm dưới form sửa, ví dụ nút thao tác
  rowClassName?: (row: T) => string   // class thêm cho từng dòng, ví dụ làm mờ
  allowDelete?: boolean               // mặc định là có nút Xóa
  filter?: RowFilter<T>               // bộ lọc phía trên bảng
}

type FormState<T> = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; row: T }

// Trang quản lý dùng chung: bảng dữ liệu, nút thêm, sửa, xóa, và form sinh từ danh sách trường.
export default function ManagementPage<T extends { id: string }>({
  title,
  repo,
  fields,
  columns,
  emptyInput,
  validate,
  rowLabel,
  summary,
  notice,
  addLabel = 'Thêm',
  formExtra,
  rowClassName,
  allowDelete = true,
  filter,
}: Props<T>) {
  const { rows, loading, error, setError, reload } = useCollection(repo)
  const confirm = useConfirm()
  const [form, setForm] = useState<FormState<T>>({ mode: 'closed' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const closeForm = () => {
    setForm({ mode: 'closed' })
    setFormError(null)
  }

  const save = async (input: Omit<T, 'id'>) => {
    setSaving(true)
    setFormError(null)
    try {
      if (form.mode === 'edit') await repo.update(form.row.id, input)
      else await repo.create(input)
      closeForm()
      await reload()
    } catch (e) {
      setFormError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (row: T) => {
    const ok = await confirm({
      title: 'Xóa mục này?',
      message: `"${rowLabel(row)}" sẽ bị xóa và không khôi phục được.`,
      confirmLabel: 'Xóa',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await repo.remove(row.id)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const context: ManagementContext = { reload, setError, closeForm }

  const shownRows = filter ? rows.filter((row) => filter.match(row, filter.value)) : rows

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">{title}</h1>
          {notice}
        </div>
        <button
          type="button"
          onClick={() => setForm({ mode: 'new' })}
          className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
        >
          {addLabel}
        </button>
      </div>

      {form.mode !== 'closed' && (
        <RecordForm<T>
          key={form.mode === 'edit' ? form.row.id : 'new'}
          title={form.mode === 'edit' ? `Sửa: ${rowLabel(form.row)}` : `${addLabel} mới`}
          isNew={form.mode === 'new'}
          fields={fields}
          initial={form.mode === 'edit' ? form.row : (emptyInput as Partial<T>)}
          saving={saving}
          error={formError}
          validate={validate}
          onSave={save}
          onCancel={closeForm}
        />
      )}

      {form.mode === 'edit' && formExtra?.(form.row, context)}

      {summary && !loading && !error && rows.length > 0 && summary(rows)}

      {error && <p className="text-sm text-red-600">Lỗi: {error}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && rows.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
          Chưa có dữ liệu. Bấm "{addLabel}" để bắt đầu.
        </p>
      )}

      {rows.length > 0 && filter && (
        <SegmentedControl label={filter.label} options={filter.options} value={filter.value} onChange={filter.onChange} />
      )}

      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>
                {columns.map((c) => (
                  <th key={c.label} className={`px-4 py-2 ${c.align === 'right' ? 'text-right' : ''}`}>
                    {c.label}
                  </th>
                ))}
                <th className="px-4 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-6 text-center text-slate-500">
                    Không có mục nào khớp bộ lọc.
                  </td>
                </tr>
              )}
              {shownRows.map((row) => (
                <tr key={row.id} className={`border-t border-slate-100 transition-opacity ${rowClassName?.(row) ?? ''}`}>
                  {columns.map((c) => (
                    <td key={c.label} className={`px-4 py-2 ${c.align === 'right' ? 'text-right' : ''}`}>
                      {c.render(row)}
                    </td>
                  ))}
                  <td className="space-x-2 px-4 py-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setForm({ mode: 'edit', row })}
                      className="rounded-md px-2 py-1 text-brand-blue hover:bg-brand-blue/10"
                    >
                      Sửa
                    </button>
                    {allowDelete && (
                      <button
                        type="button"
                        onClick={() => remove(row)}
                        className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50"
                      >
                        Xóa
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
