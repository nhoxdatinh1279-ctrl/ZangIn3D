-- Số cuộn đã mua (tăng khi Reload) và số cuộn đã dùng hết (tăng khi Hết nhựa).
alter table public.filament_spools
  add column if not exists spool_count integer not null default 1 check (spool_count >= 1),
  add column if not exists used_count integer not null default 0 check (used_count >= 0);
