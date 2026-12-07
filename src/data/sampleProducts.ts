import type { Product } from '../types/product'
import { placeholderPhoto, placeholderRender } from './placeholderImages'

// Dữ liệu mẫu để test trang Sản phẩm và trang chi tiết khi chưa có bảng products trong Supabase.
// Ảnh là ảnh minh họa tạo trong code. Mô tả, kích thước và link file 3D là văn bản mẫu.
const PHOTO_COUNT = 3
const RENDER_COUNT = 3

const photosOf = (name: string, tint: string) =>
  Array.from({ length: PHOTO_COUNT }, (_, i) => placeholderPhoto(name, i, PHOTO_COUNT, tint))

const rendersOf = (name: string) =>
  Array.from({ length: RENDER_COUNT }, (_, i) => placeholderRender(name, i, RENDER_COUNT))

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'p-1',
    name: 'Móc khóa Zang',
    description: 'Móc khóa in 3D nhẹ, mang logo tia sét của Zang. Gắn vào chìa khóa, balo hoặc túi xách.',
    dimensions: 'khoảng 4 × 3 cm',
    photos: photosOf('Móc khóa Zang', '#E0F2FE'),
    renders_3d: rendersOf('Móc khóa Zang'),
    category: 'moc-khoa',
    featured: true,
    parts: [{ material: 'PLA', grams: 12, print_hours: 0.5 }],
    labor_minutes: 5, packaging_cost: 2000, waste_pct: 5, markup_pct: 80,
  },
  {
    id: 'p-2',
    name: 'Mèo tượng nhỏ',
    description: 'Tượng mèo nhỏ với bề mặt mịn, đặt trên bàn làm việc hoặc kệ sách.',
    dimensions: 'khoảng 5 cm cao',
    photos: photosOf('Mèo tượng nhỏ', '#FCE7F3'),
    renders_3d: rendersOf('Mèo tượng nhỏ'),
    category: 'mo-hinh',
    featured: true,
    parts: [{ material: 'PLA', grams: 45, print_hours: 3 }],
    labor_minutes: 15, packaging_cost: 5000, waste_pct: 10, markup_pct: 100,
  },
  {
    id: 'p-3',
    name: 'Hộp đựng bút',
    description: 'Hộp đựng bút và đồ nhỏ trên bàn làm việc, thân in PETG, nắp in PLA.',
    dimensions: 'khoảng 10 × 5 × 4 cm',
    photos: photosOf('Hộp đựng bút', '#DCFCE7'),
    renders_3d: rendersOf('Hộp đựng bút'),
    category: 'do-gia-dung',
    featured: true,
    parts: [
      { material: 'PETG', grams: 80, print_hours: 6 },
      { material: 'PLA', grams: 10, print_hours: 0.5 },
    ],
    labor_minutes: 20, packaging_cost: 8000, waste_pct: 8, markup_pct: 60,
  },
  {
    id: 'p-4',
    name: 'Chậu cây mini',
    description: 'Chậu nhỏ cho sen đá hoặc xương rồng, dễ đặt trên cửa sổ hoặc kệ.',
    dimensions: 'khoảng 8 cm cao, 7 cm đường kính',
    photos: photosOf('Chậu cây mini', '#FEF9C3'),
    renders_3d: rendersOf('Chậu cây mini'),
    category: 'do-gia-dung',
    featured: false,
    parts: [{ material: 'PLA', grams: 120, print_hours: 8 }],
    labor_minutes: 20, packaging_cost: 10000, waste_pct: 10, markup_pct: 50,
  },
]
