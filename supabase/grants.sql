-- Cấp quyền cho role anon (khóa publishable) trên các bảng của Zang In 3D.
-- Cần chạy sau khi đã chạy các migration. Chính sách RLS vẫn quyết định dòng nào được đọc hoặc ghi.
grant usage on schema public to anon;

grant select, insert, update, delete on table
  public.filament_spools,
  public.customers,
  public.printers,
  public.products,
  public.transactions,
  public.orders
to anon;
