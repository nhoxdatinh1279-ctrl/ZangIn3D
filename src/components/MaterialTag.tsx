import { MATERIAL_NOTES } from '../config/materialNotes'
import { normalizeMaterial } from '../lib/materials'
import type { ProductPart } from '../types/product'

type Props = {
  material: string
  placement?: 'above' | 'below'  // vị trí ghi chú so với tên nhựa
  focusable?: boolean            // đặt false khi nằm trong nút khác, tránh nút lồng nút
}

// Tên một loại nhựa. Có ghi chú thì rê chuột vào sẽ hiện ghi chú.
export function MaterialTag({ material, placement = 'above', focusable = true }: Props) {
  const note = MATERIAL_NOTES[normalizeMaterial(material)]
  if (!note) return <span>{material}</span>

  const position = placement === 'above' ? 'bottom-full mb-2' : 'top-full mt-2'

  return (
    <span className="group/mat relative inline-flex">
      <span
        tabIndex={focusable ? 0 : undefined}
        className={`cursor-help rounded underline decoration-dotted underline-offset-4 focus:outline-none ${
          focusable ? 'focus-visible:ring-2 focus-visible:ring-brand-sky/60' : ''
        }`}
      >
        {material}
      </span>
      <span
        role="tooltip"
        className={`pointer-events-none invisible absolute left-0 z-30 w-64 rounded-xl bg-ink p-3 text-left text-xs font-normal leading-relaxed text-white opacity-0 shadow-xl transition duration-200 group-hover/mat:visible group-hover/mat:opacity-100 group-focus-within/mat:visible group-focus-within/mat:opacity-100 ${position}`}
      >
        {note}
      </span>
    </span>
  )
}

// Danh sách loại nhựa của sản phẩm, ví dụ "PETG + PLA", mỗi loại có ghi chú riêng.
export function MaterialTags({
  parts,
  placement,
  focusable,
}: {
  parts: ProductPart[]
  placement?: Props['placement']
  focusable?: boolean
}) {
  if (parts.length === 0) return <span>—</span>
  return (
    <>
      {parts.map((part, i) => (
        <span key={`${part.material}-${i}`}>
          {i > 0 && ' + '}
          <MaterialTag material={part.material} placement={placement} focusable={focusable} />
        </span>
      ))}
    </>
  )
}
