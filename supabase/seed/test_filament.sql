-- Dữ liệu test cho bảng filament_spools.
-- Chạy trong Supabase SQL Editor sau khi đã chạy migration 0001.
-- Xóa toàn bộ dữ liệu test (khi cần): delete from public.filament_spools;

insert into public.filament_spools (brand, material, color, net_weight_g, remaining_g, purchase_price) values
  ('Bambu Lab', 'PLA', 'Đen', 1000, 850, 350000),
  ('Bambu Lab', 'PLA', 'Trắng', 1000, 620, 350000),
  ('Polymaker', 'PETG', 'Trong suốt', 1000, 95, 380000),        -- dưới 100g: kiểm tra cảnh báo đỏ
  ('Sunlu', 'PLA', 'Xanh dương', 1000, 430, 300000),
  ('Sunlu', 'TPU', 'Đỏ', 1000, 210, 420000),
  ('Bambu Lab', 'PETG', 'Xám', 1000, 1000, 390000);               -- cuộn mới
