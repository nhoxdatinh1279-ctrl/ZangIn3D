-- Tên màu hiển thị của cuộn, ví dụ "Đen" hoặc "Xanh dương". Mã màu hex vẫn lưu ở cột color.
alter table public.filament_spools
  add column if not exists color_name text;
