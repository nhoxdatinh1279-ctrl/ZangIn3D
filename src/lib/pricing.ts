import { COST_SETTINGS } from '../config/costSettings'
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
    const list = groups.get(s.material) ?? []
    list.push(s.purchase_price / s.net_weight_g)
    groups.set(s.material, list)
  }
  const result = new Map<string, number>()
  for (const [material, values] of groups) {
    result.set(material, values.reduce((a, b) => a + b, 0) / values.length)
  }
  return result
}

// pricePerGram: giá nhựa trung bình trên mỗi gram của loại nhựa sản phẩm dùng.
export function calcBreakdown(p: Product, pricePerGram: number): CostBreakdown {
  const material = p.grams * pricePerGram
  const electricity = COST_SETTINGS.printerKw * p.print_hours * COST_SETTINGS.electricityVndPerKwh
  const labor = (p.labor_minutes / 60) * COST_SETTINGS.laborVndPerHour
  const packaging = p.packaging_cost

  const subtotal = material + electricity + labor + packaging
  const waste = subtotal * (p.waste_pct / 100)
  const cost = subtotal + waste

  const price = roundUpToThousand(cost * (1 + p.markup_pct / 100))
  return { material, electricity, labor, packaging, waste, cost, price, profit: price - cost }
}
