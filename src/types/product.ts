// Một loại nhựa trong sản phẩm, ví dụ thân hộp bằng PETG và nắp bằng PLA.
export type ProductPart = {
  material: string        // loại nhựa, khớp với cột material của kho filament
  grams: number           // số gram của loại nhựa này
  print_hours: number     // số giờ in cho phần dùng loại nhựa này
}

export type Product = {
  id: string
  name: string
  description?: string    // phần Giới thiệu, viết cho khách xem, không chứa thông tin chi phí
  dimensions?: string     // kích thước hiển thị, ví dụ "khoảng 4 × 3 cm"
  photos: string[]        // ảnh thực tế, có thể nhiều ảnh
  renders_3d: string[]    // ảnh mô hình 3D (render), có thể nhiều ảnh
  model_file_url?: string // link tải file 3D
  category: string        // danh mục: mo-hinh, moc-khoa, do-gia-dung (xem config/categories.ts)
  featured: boolean       // ghim: hiện ở tab Tất cả trang View (tối đa 8 sản phẩm)
  parts: ProductPart[]    // các loại nhựa dùng để in sản phẩm
  labor_minutes: number   // nhân công (phút) cho một sản phẩm
  packaging_cost: number  // bao bì, đồng
  waste_pct: number       // hao hụt (%)
  markup_pct: number      // lợi nhuận (%) trên giá vốn, cách A, dùng cho ô gợi ý giá bán
  sale_price?: number | null  // giá bán do người dùng nhập. Trống thì chưa có giá bán
}
