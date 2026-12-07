import ManagementPage from '../components/ManagementPage'
import type { FieldDef } from '../components/RecordForm'
import { transactionRepo } from '../lib/transactionRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Transaction } from '../types/transaction'

const CATEGORY_OPTIONS = [
  'Bán hàng',
  'Nhựa',
  'Điện',
  'Máy & bảo trì',
  'Bao bì',
  'Marketing',
  'Vận chuyển',
  'Khác',
].map((c) => ({ value: c, label: c }))

const KIND_OPTIONS = [
  { value: 'thu', label: 'Thu' },
  { value: 'chi', label: 'Chi' },
]

const fields: FieldDef<Transaction>[] = [
  { key: 'occurred_on', label: 'Ngày', type: 'date', required: true },
  { key: 'kind', label: 'Loại', type: 'select', required: true, options: KIND_OPTIONS },
  { key: 'amount', label: 'Số tiền (đ)', type: 'number', required: true, min: 1 },
  { key: 'category', label: 'Danh mục', type: 'select', required: true, options: CATEGORY_OPTIONS },
  { key: 'note', label: 'Ghi chú', type: 'text', full: true },
]

const emptyInput: Omit<Transaction, 'id'> = {
  occurred_on: new Date().toISOString().slice(0, 10),
  kind: 'chi',
  amount: 0,
  category: 'Khác',
  note: '',
}

// Ngày YYYY-MM-DD hiển thị theo kiểu Việt Nam.
const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return d && m && y ? `${d}/${m}/${y}` : iso
}

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

export default function TransactionsPage() {
  return (
    <ManagementPage<Transaction>
      title="Sổ thu chi"
      repo={transactionRepo}
      fields={fields}
      emptyInput={emptyInput}
      addLabel="Thêm giao dịch"
      notice={
        <p className={`mt-1 text-sm ${supabaseConfigured ? 'text-slate-600' : 'text-amber-900'}`}>
          {supabaseConfigured
            ? 'Dữ liệu lưu trên Supabase.'
            : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.'}
        </p>
      }
      rowLabel={(t) => `${formatDate(t.occurred_on)} ${t.kind === 'thu' ? 'thu' : 'chi'} ${formatVnd(t.amount)}`}
      summary={(rows) => {
        const totalIn = rows.filter((r) => r.kind === 'thu').reduce((s, r) => s + r.amount, 0)
        const totalOut = rows.filter((r) => r.kind === 'chi').reduce((s, r) => s + r.amount, 0)
        const balance = totalIn - totalOut
        return (
          <div className="grid grid-cols-3 gap-4">
            <SummaryBox label="Tổng thu" value={formatVnd(totalIn)} tone="text-emerald-700" />
            <SummaryBox label="Tổng chi" value={formatVnd(totalOut)} tone="text-red-600" />
            <SummaryBox
              label="Chênh lệch"
              value={formatVnd(balance)}
              tone={balance >= 0 ? 'text-brand-blue' : 'text-red-600'}
            />
          </div>
        )
      }}
      columns={[
        { label: 'Ngày', render: (t) => formatDate(t.occurred_on) },
        {
          label: 'Loại',
          render: (t) => (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                t.kind === 'thu' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
              }`}
            >
              {t.kind === 'thu' ? 'Thu' : 'Chi'}
            </span>
          ),
        },
        { label: 'Danh mục', render: (t) => t.category },
        {
          label: 'Số tiền',
          align: 'right',
          render: (t) => (
            <span className={t.kind === 'thu' ? 'text-emerald-700' : 'text-red-600'}>
              {t.kind === 'thu' ? '+' : '−'}
              {formatVnd(t.amount)}
            </span>
          ),
        },
        { label: 'Ghi chú', render: (t) => <span className="text-slate-500">{t.note || '—'}</span> },
      ]}
    />
  )
}

type SummaryBoxProps = {
  label: string
  value: string
  tone: string
}

function SummaryBox({ label, value, tone }: SummaryBoxProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className={`mt-1 text-xl font-bold ${tone}`}>{value}</div>
    </div>
  )
}
