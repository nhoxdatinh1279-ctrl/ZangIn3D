-- Bucket lưu ảnh sản phẩm trên Supabase Storage (public để khách xem được ảnh).
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- TẠM THỜI: chưa có đăng nhập nên cho khóa anon đọc, tải lên và xóa ảnh trong bucket này.
create policy "tam thoi: anon doc anh san pham"
  on storage.objects for select to anon
  using (bucket_id = 'product-images');

create policy "tam thoi: anon tai anh san pham"
  on storage.objects for insert to anon
  with check (bucket_id = 'product-images');

create policy "tam thoi: anon xoa anh san pham"
  on storage.objects for delete to anon
  using (bucket_id = 'product-images');
