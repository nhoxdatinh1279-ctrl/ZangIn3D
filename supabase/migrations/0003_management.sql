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
