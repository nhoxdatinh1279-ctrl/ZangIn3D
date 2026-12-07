import ManagementPage from '../components/ManagementPage'
import type { FieldDef } from '../components/RecordForm'
import { spoolRepo } from '../lib/filamentRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Spool } from '../types/filament'

// Ngưỡng cảnh báo sắp hết (gram). Đặt theo yêu cầu F3, có thể đưa vào cài đặt sau.
const LOW_STOCK_G = 100

// Các loại nhựa khớp với cách tính giá nhựa trong pricing.ts.
const MATERIAL_OPTIONS = ['PLA', 'PETG', 'ABS', 'TPU', 'ASA'].map((m) => ({ value: m, label: m }))

const fields: FieldDef<Spool>[] = [
  { key: 'brand', label: 'Thương hiệu', type: 'text', required: true },
  { key: 'material', label: 'Loại nhựa', type: 'select', required: true, options: MATERIAL_OPTIONS },
  { key: 'color', label: 'Màu', type: 'text', required: true },
  { key: 'net_weight_g', label: 'Khối lượng cuộn (g)', type: 'number', required: true, min: 1 },
  { key: 'remaining_g', label: 'Còn lại (g)', type: 'number', required: true, min: 0 },
  { key: 'purchase_price', label: 'Giá nhập (đ)', type: 'number', required: true, min: 0 },
]

const emptyInput: Omit<Spool, 'id'> = {
  brand: '',
  material: 'PLA',
  color: '',
  net_weight_g: 1000,
  remaining_g: 1000,
  purchase_price: 0,
}

export default function FilamentPage() {
  return (
    <ManagementPage<Spool>
      title="Kho filament"
      repo={spoolRepo}
      fields={fields}
      emptyInput={emptyInput}
      addLabel="Thêm cuộn"
      notice={
        <p className={`mt-1 text-sm ${supabaseConfigured ? 'text-slate-600' : 'text-amber-900'}`}>
          {supabaseConfigured
            ? 'Dữ liệu lưu trên Supabase.'
            : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.'}
        </p>
      }
      validate={(input) =>
        input.remaining_g > input.net_weight_g ? 'Còn lại không được lớn hơn khối lượng cuộn.' : null
      }
      rowLabel={(s) => `${s.material} ${s.color} (${s.brand})`}
      columns={[
        { label: 'Loại', render: (s) => s.material },
        { label: 'Màu', render: (s) => s.color },
        { label: 'Thương hiệu', render: (s) => s.brand },
        {
          label: 'Còn lại (g)',
          align: 'right',
          render: (s) => (
            <span className={s.remaining_g < LOW_STOCK_G ? 'font-semibold text-red-600' : ''}>
              {s.remaining_g.toLocaleString('vi-VN')}
            </span>
          ),
        },
        {
          label: 'Giá nhập',
          align: 'right',
          render: (s) => `${s.purchase_price.toLocaleString('vi-VN')}đ`,
        },
      ]}
    />
  )
}
