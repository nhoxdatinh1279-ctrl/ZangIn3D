export type Priority = 'high' | 'medium' | 'low'

export type OrderStatus = 'todo' | 'done'

export type Order = {
  id: string
  customer_name: string   // tên khách hàng
  items: string[]         // mỗi dòng một sản phẩm, ví dụ "Móc khóa Zang x2"
  priority: Priority      // độ ưu tiên
  due_date: string        // ngày giao, YYYY-MM-DD
  status: OrderStatus     // cần làm hoặc đã xong
  note: string
}
