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
