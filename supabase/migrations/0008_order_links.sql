  -- Đơn hàng liên kết với khách hàng và sản phẩm bằng khóa, không còn dùng chữ.

  -- Khách hàng: khóa ngoại tới customers. Xóa khách thì đơn vẫn còn, chỉ bỏ liên kết.
  alter table public.orders
    add column if not exists customer_id uuid references public.customers(id) on delete set null;

  -- Sản phẩm: mảng các dòng {product_id, quantity}. Bảng orders hiện đang trống nên đổi cột an toàn.
  alter table public.orders drop column if exists items;
  alter table public.orders
    add column items jsonb not null default '[]'::jsonb;
