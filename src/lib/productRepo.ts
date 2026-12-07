import { SAMPLE_PRODUCTS } from '../data/sampleProducts'
import type { Product } from '../types/product'
import { createRepo } from './createRepo'

export const productRepo = createRepo<Product>({
  table: 'products',
  storageKey: 'zang-in-3d.products',
  seed: SAMPLE_PRODUCTS,
})
