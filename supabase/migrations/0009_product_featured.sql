-- Ghim sản phẩm để hiện ở tab Tất cả trong trang View (tối đa 8 sản phẩm, kiểm tra ở ứng dụng).
alter table public.products
  add column if not exists featured boolean not null default false;
