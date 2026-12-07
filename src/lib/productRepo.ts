import { SAMPLE_PRODUCTS } from '../data/sampleProducts'
import type { Product, ProductPart } from '../types/product'
import { createRepo } from './createRepo'
import type { Repo } from './createRepo'

const base = createRepo<Product>({
  table: 'products',
  storageKey: 'zang-in-3d.products',
  seed: SAMPLE_PRODUCTS,
})

// Dữ liệu cũ chỉ có một loại nhựa (material, grams, print_hours). Đưa về dạng parts để dùng chung.
type LegacyProduct = Partial<Product> & { material?: string; grams?: number; print_hours?: number }

function normalize(row: LegacyProduct): Product {
  const parts: ProductPart[] = Array.isArray(row.parts)
    ? row.parts
    : row.material
      ? [{ material: row.material, grams: Number(row.grams ?? 0), print_hours: Number(row.print_hours ?? 0) }]
      : []
  return { ...(row as Product), parts, featured: Boolean(row.featured) }
}

export const productRepo: Repo<Product> = {
  ...base,
  async list() {
    return (await base.list()).map((row) => normalize(row as LegacyProduct))
  },
}
