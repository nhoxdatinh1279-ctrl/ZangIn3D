import type { Printer } from '../types/printer'

// Dữ liệu mẫu cho trang Máy in. Giá mua và số giờ là số giả để test.
export const SAMPLE_PRINTERS: Printer[] = [
  {
    id: 'pr-1',
    name: 'P2S số 1',
    model: 'Bambu Lab P2S',
    power_w: 200,
    purchase_price: 0,
    lifespan_hours: 5000,
    hours_used: 120,
    note: 'Giá mua chưa nhập',
  },
]
