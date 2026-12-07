export type Priority = 'high' | 'medium' | 'low'

export type OrderStatus = 'todo' | 'done'

// Một dòng sản phẩm trong đơn, trỏ tới sản phẩm trong danh mục.
export type OrderItem = {
  product_id: string
  quantity: number
}

export type Order = {
  id: string
  customer_id: string | null  // khóa tới khách hàng; null nếu chưa gắn khách
  customer_name: string       // tên khách lúc tạo đơn, dùng để hiển thị
  items: OrderItem[]          // danh sách sản phẩm và số lượng
  priority: Priority          // độ ưu tiên
  due_date: string            // ngày giao, YYYY-MM-DD
  status: OrderStatus         // cần làm hoặc đã xong
  note: string
}
