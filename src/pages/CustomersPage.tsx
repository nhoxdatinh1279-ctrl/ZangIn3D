import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useConfirm } from '../components/ConfirmDialog'
import { createCustomer, deleteCustomer, listCustomers, updateCustomer } from '../lib/customerRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Customer, CustomerInput } from '../types/customer'

// Số điện thoại Việt Nam: 9 đến 11 chữ số, cho phép khoảng trắng, dấu chấm và dấu gạch ngang.
const PHONE_PATTERN = /^[0-9\s.-]{9,14}$/

const emptyInput: CustomerInput = { name: '', phone: '', address: '', note: '' }

type FormState = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; customer: Customer }

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const reload = () => {
    setLoading(true)
    return listCustomers()
      .then((list) => {
        setCustomers(list)
        setError(null)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    reload()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return customers
    const digits = q.replace(/\D/g, '')
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (digits.length > 0 && c.phone.replace(/\D/g, '').includes(digits)),
    )
  }, [customers, query])

  const closeForm = () => {
    setForm({ mode: 'closed' })
    setFormError(null)
  }

  const handleSave = async (input: CustomerInput) => {
    setSaving(true)
    setFormError(null)
    try {
      if (form.mode === 'edit') await updateCustomer(form.customer.id, input)
      else await createCustomer(input)
      closeForm()
      await reload()
    } catch (e) {
      setFormError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const confirm = useConfirm()

  const handleDelete = async (c: Customer) => {
    const ok = await confirm({
      title: 'Xóa khách hàng này?',
      message: `"${c.name}" sẽ bị xóa và không khôi phục được.`,
      confirmLabel: 'Xóa',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteCustomer(c.id)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Khách hàng</h1>
          {!supabaseConfigured && (
            <p className="mt-1 text-sm text-amber-900">
              Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setForm({ mode: 'new' })}
          className="rounded-full bg-brand-blue px-5 py-2 text-sm font-semibold text-white hover:bg-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
        >
          Thêm khách hàng
        </button>
      </div>

      {form.mode !== 'closed' && (
        <CustomerForm
          key={form.mode === 'edit' ? form.customer.id : 'new'}
          initial={form.mode === 'edit' ? form.customer : emptyInput}
          title={form.mode === 'edit' ? 'Sửa khách hàng' : 'Khách hàng mới'}
          saving={saving}
          error={formError}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Tìm theo tên hoặc số điện thoại"
        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20 md:max-w-sm"
      />

      {error && <p className="text-sm text-red-600">Lỗi: {error}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && customers.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
          Chưa có khách hàng. Bấm "Thêm khách hàng" để bắt đầu.
        </p>
      )}

      {!loading && !error && customers.length > 0 && filtered.length === 0 && (
        <p className="text-sm text-slate-500">Không có khách hàng khớp với "{query}".</p>
      )}

      {filtered.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>
                <th className="px-4 py-2">Tên</th>
                <th className="px-4 py-2">Số điện thoại</th>
                <th className="px-4 py-2">Địa chỉ</th>
                <th className="px-4 py-2">Ghi chú</th>
                <th className="px-4 py-2 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="px-4 py-2 font-medium">{c.name}</td>
                  <td className="px-4 py-2">{c.phone || '—'}</td>
                  <td className="px-4 py-2">{c.address || '—'}</td>
                  <td className="px-4 py-2 text-slate-500">{c.note || '—'}</td>
                  <td className="space-x-2 px-4 py-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setForm({ mode: 'edit', customer: c })}
                      className="rounded-md px-2 py-1 text-brand-blue hover:bg-brand-blue/10"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50"
                    >
                      Xóa
                    </button>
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

type CustomerFormProps = {
  initial: CustomerInput
  title: string
  saving: boolean
  error: string | null
  onSave: (input: CustomerInput) => void
  onCancel: () => void
}

function CustomerForm({ initial, title, saving, error, onSave, onCancel }: CustomerFormProps) {
  const [values, setValues] = useState<CustomerInput>(initial)
  const [validation, setValidation] = useState<string | null>(null)

  const set = (field: keyof CustomerInput) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }))

  const confirm = useConfirm()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const input: CustomerInput = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      note: values.note.trim(),
    }
    if (!input.name) {
      setValidation('Nhập tên khách hàng.')
      return
    }
    if (input.phone && !PHONE_PATTERN.test(input.phone)) {
      setValidation('Số điện thoại chỉ gồm 9 đến 14 chữ số.')
      return
    }
    const ok = await confirm({
      title: 'Lưu khách hàng này?',
      message: 'Thông tin sẽ được cập nhật vào danh sách.',
      confirmLabel: 'Lưu',
    })
    if (!ok) return

    setValidation(null)
    onSave(input)
  }

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20'

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-700">{title}</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Tên khách hàng *</span>
          <input className={inputClass} value={values.name} onChange={set('name')} autoFocus />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Số điện thoại</span>
          <input className={inputClass} value={values.phone} onChange={set('phone')} inputMode="tel" />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Địa chỉ</span>
          <input className={inputClass} value={values.address} onChange={set('address')} />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Ghi chú nội bộ</span>
          <textarea className={inputClass} rows={2} value={values.note} onChange={set('note')} />
        </label>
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
          {saving ? 'Đang lưu...' : 'Lưu khách hàng'}
        </button>
      </div>
    </form>
  )
}
