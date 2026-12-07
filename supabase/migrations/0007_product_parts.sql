-- Một sản phẩm có thể dùng nhiều loại nhựa. Mỗi loại có số gram và số giờ in riêng.
-- Chuyển dữ liệu cũ (material, grams, print_hours) sang cột parts rồi bỏ ba cột cũ.

alter table public.products
  add column if not exists parts jsonb not null default '[]'::jsonb;

update public.products
set parts = jsonb_build_array(
  jsonb_build_object('material', material, 'grams', grams, 'print_hours', print_hours)
)
where parts = '[]'::jsonb;

alter table public.products
  drop column if exists material,
  drop column if exists grams,
  drop column if exists print_hours;
