import ManagementPage from '../components/ManagementPage'
import type { FieldDef } from '../components/RecordForm'
import { printerRepo } from '../lib/printerRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Printer } from '../types/printer'

const fields: FieldDef<Printer>[] = [
  { key: 'name', label: 'Tên gọi', type: 'text', required: true, placeholder: 'Ví dụ: P2S số 1' },
  { key: 'model', label: 'Dòng máy', type: 'text', placeholder: 'Ví dụ: Bambu Lab P2S' },
  { key: 'power_w', label: 'Công suất khi in (W)', type: 'number', required: true, min: 1 },
  { key: 'purchase_price', label: 'Giá mua (đ)', type: 'number', min: 0 },
  { key: 'lifespan_hours', label: 'Tuổi thọ dự kiến (giờ)', type: 'number', required: true, min: 1 },
  { key: 'hours_used', label: 'Số giờ đã in', type: 'number', required: true, min: 0 },
  { key: 'note', label: 'Ghi chú', type: 'textarea', full: true },
]

const emptyInput: Omit<Printer, 'id'> = {
  name: '',
  model: '',
  power_w: 200,
  purchase_price: 0,
  lifespan_hours: 5000,
  hours_used: 0,
  note: '',
}

export default function PrintersPage() {
  return (
    <ManagementPage<Printer>
      title="Máy in"
      repo={printerRepo}
      fields={fields}
      emptyInput={emptyInput}
      addLabel="Thêm máy"
      notice={
        <p className={`mt-1 text-sm ${supabaseConfigured ? 'text-slate-600' : 'text-amber-900'}`}>
          {supabaseConfigured
            ? 'Dữ liệu lưu trên Supabase.'
            : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.'}
        </p>
      }
      rowLabel={(p) => p.name}
      columns={[
        {
          label: 'Máy',
          render: (p) => (
            <div>
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-slate-500">{p.model || '—'}</div>
            </div>
          ),
        },
        { label: 'Công suất', align: 'right', render: (p) => `${p.power_w} W` },
        { label: 'Đã in', align: 'right', render: (p) => `${p.hours_used.toLocaleString('vi-VN')} giờ` },
        {
          label: 'Còn lại',
          align: 'right',
          render: (p) => `${Math.max(p.lifespan_hours - p.hours_used, 0).toLocaleString('vi-VN')} giờ`,
        },
        {
          label: 'Giá mua',
          align: 'right',
          render: (p) => (p.purchase_price > 0 ? `${p.purchase_price.toLocaleString('vi-VN')}đ` : '—'),
        },
      ]}
    />
  )
}
