// Danh mục sản phẩm, dùng cho bộ lọc trang View và form sản phẩm.
export const PRODUCT_CATEGORIES = [
  { value: 'mo-hinh', label: 'Mô hình' },
  { value: 'moc-khoa', label: 'Móc khóa' },
  { value: 'do-gia-dung', label: 'Đồ gia dụng' },
]

export const categoryLabel = (value: string): string =>
  PRODUCT_CATEGORIES.find((c) => c.value === value)?.label ?? 'Khác'
