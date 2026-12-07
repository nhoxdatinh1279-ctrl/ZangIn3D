import ManagementPage from '../components/ManagementPage'
import type { FieldDef } from '../components/RecordForm'
import { categoryRepo } from '../lib/categoryRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Category } from '../types/category'

const fields: FieldDef<Category>[] = [
  { key: 'label', label: 'Tên danh mục', type: 'text', required: true, placeholder: 'Ví dụ: Trang trí' },
]

// Mã danh mục được tạo tự động từ tên lúc thêm, nên không cần nhập.
const emptyInput: Omit<Category, 'id'> = { value: '', label: '' }

export default function CategoriesPage() {
  return (
    <ManagementPage<Category>
      title="Danh mục sản phẩm"
      repo={categoryRepo}
      fields={fields}
      emptyInput={emptyInput}
      addLabel="Thêm danh mục"
      notice={
        <p className={`mt-1 text-sm ${supabaseConfigured ? 'text-slate-600' : 'text-amber-900'}`}>
          {supabaseConfigured
            ? 'Dữ liệu lưu trên Supabase. Danh mục có sản phẩm thì không xóa được.'
            : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.'}
        </p>
      }
      rowLabel={(c) => c.label}
      columns={[
        { label: 'Tên danh mục', render: (c) => <span className="font-medium">{c.label}</span> },
        { label: 'Mã', render: (c) => <code className="text-xs text-slate-500">{c.value}</code> },
      ]}
    />
  )
}
