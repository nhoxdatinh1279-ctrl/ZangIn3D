import type { Customer } from '../types/customer'

// Dữ liệu mẫu để test trang Khách hàng khi chưa kết nối Supabase.
export const SAMPLE_CUSTOMERS: Customer[] = [
  { id: 'c-1', name: 'Nguyễn Minh Anh', phone: '0912345678', address: 'Quận 7, TP.HCM', note: 'Khách quen, hay mua móc khóa' },
  { id: 'c-2', name: 'Trần Đức Thịnh', phone: '0987654321', address: 'Thủ Đức, TP.HCM', note: '' },
  { id: 'c-3', name: 'Lê Thu Hà', phone: '0905123456', address: 'Biên Hòa, Đồng Nai', note: 'Đặt chậu cây làm quà' },
  { id: 'c-4', name: 'Phạm Quốc Bảo', phone: '0334567890', address: '', note: '' },
]
