import { SAMPLE_ORDERS } from '../data/sampleOrders'
import type { Order } from '../types/order'
import { createRepo } from './createRepo'
import type { Repo } from './createRepo'

const base = createRepo<Order>({
  table: 'orders',
  storageKey: 'zang-in-3d.orders',
  seed: SAMPLE_ORDERS,
})

// Dữ liệu cũ lưu sản phẩm dạng chữ ("Móc khóa Zang x2") không khớp được với danh mục, nên bỏ qua khi đọc.
// Các đơn cũ cần được nhập lại sản phẩm bằng cách sửa đơn.
export const orderRepo: Repo<Order> = {
  ...base,
  async list() {
    return (await base.list()).map((row) => ({
      ...row,
      customer_id: row.customer_id ?? null,
      items: Array.isArray(row.items) && row.items.every((i) => typeof i === 'object') ? row.items : [],
    }))
  },
}
