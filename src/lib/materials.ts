// Loại nhựa thông dụng, hiện sẵn trong các ô chọn nhựa.
export const DEFAULT_MATERIALS = ['PLA', 'PLA SILK', 'PETG', 'ABS', 'TPU', 'ASA']

// Chuẩn hóa tên nhựa để tránh trùng: "pla " và "PLA" là một loại.
export const normalizeMaterial = (name: string): string => name.trim().toUpperCase()

// Danh sách loại nhựa: loại thông dụng trước, loại khác (đã có trong kho hoặc vừa thêm) xếp sau theo bảng chữ cái.
export function materialList(extra: string[]): string[] {
  const others = [...new Set(extra.map(normalizeMaterial).filter(Boolean))]
    .filter((m) => !DEFAULT_MATERIALS.includes(m))
    .sort((a, b) => a.localeCompare(b, 'vi'))
  return [...DEFAULT_MATERIALS, ...others]
}
