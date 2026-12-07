import type { Spool } from '../types/filament'

// Dữ liệu mẫu để test giao diện khi chưa kết nối Supabase. Giống với supabase/seed/test_filament.sql.
export const SAMPLE_SPOOLS: Spool[] = [
  { id: 'sample-1', brand: 'Bambu Lab', material: 'PLA', color: 'Đen', net_weight_g: 1000, remaining_g: 850, purchase_price: 350000 },
  { id: 'sample-2', brand: 'Bambu Lab', material: 'PLA', color: 'Trắng', net_weight_g: 1000, remaining_g: 620, purchase_price: 350000 },
  { id: 'sample-3', brand: 'Polymaker', material: 'PETG', color: 'Trong suốt', net_weight_g: 1000, remaining_g: 95, purchase_price: 380000 },
  { id: 'sample-4', brand: 'Sunlu', material: 'PLA', color: 'Xanh dương', net_weight_g: 1000, remaining_g: 430, purchase_price: 300000 },
  { id: 'sample-5', brand: 'Sunlu', material: 'TPU', color: 'Đỏ', net_weight_g: 1000, remaining_g: 210, purchase_price: 420000 },
  { id: 'sample-6', brand: 'Bambu Lab', material: 'PETG', color: 'Xám', net_weight_g: 1000, remaining_g: 1000, purchase_price: 390000 },
]
