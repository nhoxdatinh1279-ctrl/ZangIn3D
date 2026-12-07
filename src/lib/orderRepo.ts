import { SAMPLE_ORDERS } from '../data/sampleOrders'
import type { Order } from '../types/order'
import { createRepo } from './createRepo'

export const orderRepo = createRepo<Order>({
  table: 'orders',
  storageKey: 'zang-in-3d.orders',
  seed: SAMPLE_ORDERS,
})
