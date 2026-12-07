import type { Category } from '../types/category'
import { createRepo } from './createRepo'
import type { Repo } from './createRepo'
import { productRepo } from './productRepo'

const SEED: Category[] = [
  { id: 'cat-1', value: 'mo-hinh', label: 'Mô hình' },
  { id: 'cat-2', value: 'moc-khoa', label: 'Móc khóa' },
  { id: 'cat-3', value: 'do-gia-dung', label: 'Đồ gia dụng' },
]

// Tạo mã từ tên: bỏ dấu tiếng Việt, đổi thành chữ thường, nối bằng dấu gạch ngang.
export function slugify(label: string): string {
  const slug = label
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'danh-muc'
}

const base = createRepo<Category>({
  table: 'categories',
  storageKey: 'zang-in-3d.categories',
  seed: SEED,
})

export const categoryRepo: Repo<Category> = {
  ...base,

  // Mã được tạo từ tên lúc thêm, không được trùng với danh mục đã có.
  async create(input) {
    const label = input.label.trim()
    const value = slugify(label)
    const rows = await base.list()
    if (rows.some((r) => r.value === value)) throw new Error(`Danh mục "${label}" đã có.`)
    await base.create({ label, value })
  },

  // Đổi tên không đổi mã, để sản phẩm đang dùng danh mục này vẫn khớp.
  async update(id, input) {
    const current = (await base.list()).find((r) => r.id === id)
    await base.update(id, { label: input.label.trim(), value: current?.value ?? slugify(input.label) })
  },

  // Không cho xóa danh mục đang có sản phẩm, tránh sản phẩm bị mất danh mục.
  async remove(id) {
    const category = (await base.list()).find((r) => r.id === id)
    if (category) {
      const used = (await productRepo.list()).filter((p) => p.category === category.value).length
      if (used > 0) {
        throw new Error(
          `Danh mục "${category.label}" đang có ${used} sản phẩm. Chuyển các sản phẩm đó sang danh mục khác trước khi xóa.`,
        )
      }
    }
    await base.remove(id)
  },
}
