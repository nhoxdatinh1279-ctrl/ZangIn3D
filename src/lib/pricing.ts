import { COST_SETTINGS } from '../config/costSettings'
import { normalizeMaterial } from './materials'
import type { Spool } from '../types/filament'
import type { Product } from '../types/product'

export type CostBreakdown = {
  material: number
  electricity: number
  labor: number
  packaging: number
  waste: number
  cost: number     // giá vốn, chỉ dùng nội bộ
  price: number    // giá bán, làm tròn lên 1.000đ
  profit: number   // lãi trên mỗi sản phẩm, chỉ dùng nội bộ
}

const roundUpToThousand = (n: number) => Math.ceil(n / 1000) * 1000

// Giá nhựa trung bình trên mỗi gram, nhóm theo loại nhựa trong kho.
export function pricePerGramByMaterial(spools: Spool[]): Map<string, number> {
  const groups = new Map<string, number[]>()
  for (const s of spools) {
    if (s.net_weight_g <= 0) continue
    const key = normalizeMaterial(s.material)
    const list = groups.get(key) ?? []
    list.push(s.purchase_price / s.net_weight_g)
    groups.set(key, list)
  }
  const result = new Map<string, number>()
  for (const [material, values] of groups) {
    result.set(material, values.reduce((a, b) => a + b, 0) / values.length)
  }
  return result
}

// Tên các loại nhựa của sản phẩm, ví dụ "PETG + PLA".
export const materialsLabel = (p: Product): string => p.parts.map((x) => x.material).join(' + ') || '—'

// Tổng gram nhựa của sản phẩm.
export const totalGrams = (p: Product): number => p.parts.reduce((sum, x) => sum + x.grams, 0)

// Các trường cần để tính giá. Dùng chung cho sản phẩm và trang Máy tính.
export type CostInput = Pick<Product, 'parts' | 'labor_minutes' | 'packaging_cost' | 'waste_pct' | 'markup_pct'>

// Tính giá vốn và giá bán. Trả về null nếu thiếu giá nhựa của một loại trong kho.
export function calcBreakdown(p: CostInput, pricePerGram: Map<string, number>): CostBreakdown | null {
  let material = 0
  let electricity = 0

  for (const part of p.parts) {
    const perGram = pricePerGram.get(normalizeMaterial(part.material))
    if (perGram === undefined) return null
    material += part.grams * perGram
    electricity += COST_SETTINGS.printerKw * part.print_hours * COST_SETTINGS.electricityVndPerKwh
  }

  const labor = (p.labor_minutes / 60) * COST_SETTINGS.laborVndPerHour
  const packaging = p.packaging_cost

  const subtotal = material + electricity + labor + packaging
  const waste = subtotal * (p.waste_pct / 100)
  const cost = subtotal + waste

  const price = roundUpToThousand(cost * (1 + p.markup_pct / 100))
  return { material, electricity, labor, packaging, waste, cost, price, profit: price - cost }
}
