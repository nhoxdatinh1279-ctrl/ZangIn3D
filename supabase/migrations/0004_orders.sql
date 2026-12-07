-- Bảng đơn hàng cho mục Công việc.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  items text[] not null default '{}',
  priority text not null check (priority in ('high', 'medium', 'low')),
  due_date date not null,
  status text not null default 'todo' check (status in ('todo', 'done')),
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- TẠM THỜI: chưa có đăng nhập nên cho khóa anon đọc và ghi.
-- Khi thêm Supabase Auth, thay các chính sách này bằng "to authenticated".
create policy "tam thoi: anon doc don hang"
  on public.orders for select to anon using (true);

create policy "tam thoi: anon ghi don hang"
  on public.orders for all to anon using (true) with check (true);
