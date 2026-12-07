import type { Order } from '../types/order'

// Dữ liệu mẫu cho bảng Công việc. Khách và sản phẩm khớp với dữ liệu mẫu của các mục khác.
export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'o-1',
    customer_id: 'c-1',
    customer_name: 'Nguyễn Minh Anh',
    items: [
      { product_id: 'p-1', quantity: 10 },
      { product_id: 'p-4', quantity: 1 },
    ],
    priority: 'high',
    due_date: '2026-11-29',
    status: 'todo',
    note: 'Giao trước 12 giờ trưa',
  },
  {
    id: 'o-2',
    customer_id: 'c-2',
    customer_name: 'Trần Đức Thịnh',
    items: [{ product_id: 'p-2', quantity: 2 }],
    priority: 'medium',
    due_date: '2026-12-02',
    status: 'todo',
    note: '',
  },
  {
    id: 'o-3',
    customer_id: 'c-3',
    customer_name: 'Lê Thu Hà',
    items: [
      { product_id: 'p-3', quantity: 1 },
      { product_id: 'p-4', quantity: 2 },
    ],
    priority: 'high',
    due_date: '2026-11-27',
    status: 'todo',
    note: 'Quà sinh nhật, đóng gói riêng',
  },
  {
    id: 'o-4',
    customer_id: 'c-4',
    customer_name: 'Phạm Quốc Bảo',
    items: [{ product_id: 'p-1', quantity: 4 }],
    priority: 'low',
    due_date: '2026-12-05',
    status: 'todo',
    note: '',
  },
  {
    id: 'o-5',
    customer_id: 'c-1',
    customer_name: 'Nguyễn Minh Anh',
    items: [{ product_id: 'p-2', quantity: 1 }],
    priority: 'medium',
    due_date: '2026-11-25',
    status: 'done',
    note: 'Đã giao',
  },
]
