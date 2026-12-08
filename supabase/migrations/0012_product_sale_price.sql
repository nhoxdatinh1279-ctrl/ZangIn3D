-- Giá bán do người dùng nhập. Để trống (null) thì sản phẩm chưa có giá bán.
alter table public.products
  add column if not exists sale_price numeric check (sale_price is null or sale_price >= 0);
