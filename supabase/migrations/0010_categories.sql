-- Danh mục sản phẩm lưu trong database, người dùng thêm, đổi tên, xóa được.
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  value text not null unique,
  label text not null,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

-- TẠM THỜI: chưa có đăng nhập nên cho khóa anon đọc và ghi.
create policy "tam thoi: anon doc danh muc"
  on public.categories for select to anon using (true);

create policy "tam thoi: anon ghi danh muc"
  on public.categories for all to anon using (true) with check (true);

-- Bảng tạo bằng SQL cần cấp quyền cho anon (xem grants.sql).
grant select, insert, update, delete on table public.categories to anon;

-- Danh mục mặc định, giữ đúng mã đang dùng cho sản phẩm.
insert into public.categories (value, label) values
  ('mo-hinh', 'Mô hình'),
  ('moc-khoa', 'Móc khóa'),
  ('do-gia-dung', 'Đồ gia dụng')
on conflict (value) do nothing;
