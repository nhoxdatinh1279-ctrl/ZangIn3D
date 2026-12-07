-- Bảng khách hàng.
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null default '',
  address text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;

-- TẠM THỜI: chưa có đăng nhập nên cho khóa anon đọc và ghi.
-- Khi thêm Supabase Auth, thay các chính sách này bằng "to authenticated".
create policy "tam thoi: anon doc khach hang"
  on public.customers for select to anon using (true);

create policy "tam thoi: anon ghi khach hang"
  on public.customers for all to anon using (true) with check (true);
