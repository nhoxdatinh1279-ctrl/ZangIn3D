import type { Order } from '../types/order'

// Dữ liệu mẫu cho bảng Công việc. Ngày là ngày giả để test, có đơn quá hạn và đơn đã xong.
export const SAMPLE_ORDERS: Order[] = [
  {
    id: 'o-1',
    customer_name: 'Nguyễn Minh Anh',
    items: ['Móc khóa Zang x10', 'Chậu cây mini x1'],
    priority: 'high',
    due_date: '2026-11-29',
    status: 'todo',
    note: 'Giao trước 12 giờ trưa',
  },
  {
    id: 'o-2',
    customer_name: 'Trần Đức Thịnh',
    items: ['Mèo tượng nhỏ x2'],
    priority: 'medium',
    due_date: '2026-12-02',
    status: 'todo',
    note: '',
  },
  {
    id: 'o-3',
    customer_name: 'Lê Thu Hà',
    items: ['Hộp đựng bút x1', 'Chậu cây mini x2'],
    priority: 'high',
    due_date: '2026-11-27',
    status: 'todo',
    note: 'Quà sinh nhật, đóng gói riêng',
  },
  {
    id: 'o-4',
    customer_name: 'Phạm Quốc Bảo',
    items: ['Móc khóa Zang x4'],
    priority: 'low',
    due_date: '2026-12-05',
    status: 'todo',
    note: '',
  },
  {
    id: 'o-5',
    customer_name: 'Nguyễn Minh Anh',
    items: ['Mèo tượng nhỏ x1'],
    priority: 'medium',
    due_date: '2026-11-25',
    status: 'done',
    note: 'Đã giao',
  },
]
