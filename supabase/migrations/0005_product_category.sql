-- Thêm danh mục cho sản phẩm: mo-hinh, moc-khoa, do-gia-dung.
alter table public.products
  add column if not exists category text not null default 'mo-hinh';
