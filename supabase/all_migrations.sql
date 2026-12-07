-- Gộp toàn bộ migration của Zang In 3D. Chạy một lần trong Supabase SQL Editor.

-- ===== supabase/migrations/0001_filament_spools.sql =====
-- Bảng kho filament (yêu cầu F1, F3).
create table if not exists public.filament_spools (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  material text not null,            -- PLA, PETG, ABS, TPU...
  color text not null,
  net_weight_g integer not null default 1000,
  remaining_g integer not null check (remaining_g >= 0),
  purchase_price integer not null check (purchase_price >= 0),  -- đồng
  created_at timestamptz not null default now()
);

alter table public.filament_spools enable row level security;

-- TẠM THỜI: chưa có đăng nhập nên cho khóa anon đọc và ghi.
-- Khi thêm Supabase Auth, thay các chính sách này bằng "to authenticated".
create policy "tam thoi: anon doc filament"
  on public.filament_spools for select to anon using (true);

create policy "tam thoi: anon ghi filament"
  on public.filament_spools for all to anon using (true) with check (true);

-- ===== supabase/migrations/0002_customers.sql =====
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

-- ===== supabase/migrations/0003_management.sql =====
-- Bảng máy in, sản phẩm, sổ thu chi.
-- Bảng filament_spools (0001) và customers (0002) đã có sẵn.

create table if not exists public.printers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  model text not null default '',
  power_w integer not null check (power_w > 0),
  purchase_price integer not null default 0 check (purchase_price >= 0),
  lifespan_hours integer not null check (lifespan_hours > 0),
  hours_used integer not null default 0 check (hours_used >= 0),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  dimensions text not null default '',
  photos text[] not null default '{}',
  renders_3d text[] not null default '{}',
  model_file_url text not null default '',
  material text not null,
  grams numeric not null check (grams >= 0),
  print_hours numeric not null check (print_hours >= 0),
  labor_minutes numeric not null default 0 check (labor_minutes >= 0),
  packaging_cost integer not null default 0 check (packaging_cost >= 0),
  waste_pct numeric not null default 0 check (waste_pct >= 0),
  markup_pct numeric not null default 0 check (markup_pct >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  occurred_on date not null,
  kind text not null check (kind in ('thu', 'chi')),
  amount integer not null check (amount > 0),
  category text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.printers enable row level security;
alter table public.products enable row level security;
alter table public.transactions enable row level security;

-- TẠM THỜI: chưa có đăng nhập nên cho khóa anon đọc và ghi.
-- Khi thêm Supabase Auth, thay các chính sách này bằng "to authenticated".
create policy "tam thoi: anon doc may in" on public.printers for select to anon using (true);
create policy "tam thoi: anon ghi may in" on public.printers for all to anon using (true) with check (true);

create policy "tam thoi: anon doc san pham" on public.products for select to anon using (true);
create policy "tam thoi: anon ghi san pham" on public.products for all to anon using (true) with check (true);

create policy "tam thoi: anon doc thu chi" on public.transactions for select to anon using (true);
create policy "tam thoi: anon ghi thu chi" on public.transactions for all to anon using (true) with check (true);

-- ===== supabase/migrations/0004_orders.sql =====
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

-- ===== supabase/migrations/0005_product_category.sql =====
-- Thêm danh mục cho sản phẩm: mo-hinh, moc-khoa, do-gia-dung.
alter table public.products
  add column if not exists category text not null default 'mo-hinh';
