import { useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import type { Order, Priority } from '../types/order'

const PRIORITY_STYLE: Record<Priority, { label: string; paper: string }> = {
  high: { label: 'Ưu tiên cao', paper: 'bg-[#F9C6D3]' },
  medium: { label: 'Ưu tiên vừa', paper: 'bg-[#FDE68A]' },
  low: { label: 'Ưu tiên thấp', paper: 'bg-[#BFE6F8]' },
}

export type Offset = { x: number; y: number }

// Độ nghiêng cố định theo mã đơn, để mỗi note nằm lệch một chút và không đổi khi tải lại.
function tiltFor(id: string): number {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return ((hash % 9) - 4) * 0.6
}

// Số ngày từ hôm nay đến ngày giao. Âm nghĩa là đã quá hạn.
function daysUntil(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  const due = new Date(y, m - 1, d)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - today.getTime()) / 86_400_000)
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function dueText(days: number): string {
  if (days < 0) return `Quá hạn ${-days} ngày`
  if (days === 0) return 'Giao hôm nay'
  return `Còn ${days} ngày`
}

const DRAG_THRESHOLD_PX = 5

type Props = {
  order: Order
  index: number                          // thứ tự dán, dùng để các note xuất hiện lần lượt
  variant?: 'board' | 'zoom'             // board: trên bảng, kéo được. zoom: phóng to, đọc rõ
  offset?: Offset                        // vị trí kéo lệch so với ô lưới
  returning?: boolean                    // đang trượt về vị trí cũ, chạy chậm hơn để thấy rõ
  itemLabels?: string[]                  // tên sản phẩm và số lượng để hiển thị, ví dụ "Móc khóa Zang x2"
  onMove?: (offset: Offset) => void      // gọi khi đang kéo
  onZoom?: (order: Order) => void        // gọi khi bấm nhẹ (không kéo) hoặc bấm nút phóng to
  onDone: (order: Order) => void
  onEdit: (order: Order) => void
  onDelete: (order: Order) => void
}

// Một giấy note: tên khách, các sản phẩm, độ ưu tiên và ngày giao.
// Trên bảng: kéo để di chuyển, bấm nhẹ hoặc bấm nút ⤢ để phóng to.
export default function StickyNote({
  order,
  index,
  variant = 'board',
  offset = { x: 0, y: 0 },
  returning = false,
  itemLabels = [],
  onMove,
  onZoom,
  onDone,
  onEdit,
  onDelete,
}: Props) {
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ startX: number; startY: number; baseX: number; baseY: number; moved: boolean } | null>(null)

  const zoom = variant === 'zoom'
  const done = order.status === 'done'
  const days = daysUntil(order.due_date)
  const overdue = !done && days < 0
  const priority = PRIORITY_STYLE[order.priority]

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (zoom || e.button !== 0) return
    if ((e.target as HTMLElement).closest('button')) return
    drag.current = { startX: e.clientX, startY: e.clientY, baseX: offset.x, baseY: offset.y, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return
    d.moved = true
    onMove?.({ x: d.baseX + dx, y: d.baseY + dy })
  }

  const endDrag = (e: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    // Bấm nhẹ, không kéo, thì phóng to note.
    if (!cancelled && !d.moved) onZoom?.(order)
  }

  const style = {
    ['--tilt' as string]: zoom ? '0deg' : `${tiltFor(order.id)}deg`,
    animationDelay: zoom ? undefined : `${index * 70}ms`,
    animationFillMode: 'both',
    translate: zoom ? undefined : `${offset.x}px ${offset.y}px`,
  } as CSSProperties

  const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/60'

  // Kích thước: bản trên bảng nhỏ, bản phóng to lớn và dễ đọc.
  const s = zoom
    ? {
        pad: 'p-6 pt-8 gap-4',
        tape: 'before:h-6 before:w-24',
        badge: 'px-3 py-1 text-sm',
        title: 'text-2xl',
        items: 'space-y-1.5 text-lg',
        note: 'text-base',
        footer: 'pt-3 text-sm',
        actions: 'gap-2 text-sm',
        btn: 'rounded-md px-3 py-1.5 font-medium',
        width: 'w-full',
      }
    : {
        pad: 'p-3 pt-4 gap-2',
        tape: 'before:h-3.5 before:w-12',
        badge: 'px-2 py-0.5 text-[11px]',
        title: 'text-sm',
        items: 'space-y-0.5 text-xs',
        note: 'text-xs',
        footer: 'pt-2 text-[11px]',
        actions: 'gap-1 text-xs',
        btn: 'rounded px-1.5 py-0.5 font-medium',
        width: '',
      }

  const motion = zoom
    ? 'transition duration-200'
    : dragging
      ? 'z-20 select-none transition-none'
      : returning
        ? 'transition-[translate] duration-700 ease-out'
        : 'transition-[translate,transform,box-shadow] duration-200'

  const shadow = zoom
    ? 'shadow-[0_24px_40px_rgba(0,0,0,0.45)]'
    : dragging
      ? 'shadow-[0_22px_32px_rgba(0,0,0,0.5)]'
      : 'shadow-[0_8px_14px_rgba(0,0,0,0.35)] hover:-translate-y-1 hover:shadow-[0_12px_20px_rgba(0,0,0,0.4)]'

  return (
    <article
      style={style}
      onPointerDown={zoom ? undefined : onPointerDown}
      onPointerMove={zoom ? undefined : onPointerMove}
      onPointerUp={zoom ? undefined : (e) => endDrag(e, false)}
      onPointerCancel={zoom ? undefined : (e) => endDrag(e, true)}
      className={`animate-zoom-in relative flex flex-col text-ink before:absolute before:-top-2 before:left-1/2 before:-translate-x-1/2 before:-rotate-2 before:bg-white/60 before:content-[''] rotate-[var(--tilt)] touch-none ${
        zoom ? '' : 'cursor-grab active:cursor-grabbing'
      } ${s.pad} ${s.tape} ${s.width} ${priority.paper} ${motion} ${shadow} ${done ? 'opacity-55 saturate-50' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`rounded-full bg-white/60 font-semibold ${s.badge}`}>{priority.label}</span>
        <div className="flex items-center gap-2">
          {done && <span className={`font-semibold text-emerald-800 ${zoom ? 'text-sm' : 'text-[11px]'}`}>Đã xong</span>}
          {!zoom && (
            <button
              type="button"
              aria-label="Phóng to công việc"
              onClick={() => onZoom?.(order)}
              className={`rounded-full px-1.5 leading-none text-ink/70 hover:bg-white/60 hover:text-ink ${focusRing}`}
            >
              ⤢
            </button>
          )}
        </div>
      </div>

      <h3 className={`font-display leading-snug ${s.title}`}>{order.customer_name}</h3>

      <ul className={s.items}>
        {itemLabels.map((item, i) => (
          <li key={`${item}-${i}`} className="flex gap-2">
            <span aria-hidden="true">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {order.note && <p className={`italic text-ink/70 ${s.note}`}>{order.note}</p>}

      <div className={`mt-auto border-t border-ink/10 ${s.footer}`}>
        <div className="font-semibold">Ngày giao: {formatDate(order.due_date)}</div>
        <div className={overdue ? 'font-semibold text-red-700' : 'text-ink/70'}>{done ? '' : dueText(days)}</div>
      </div>

      <div className={`flex justify-end ${s.actions}`}>
        <button
          type="button"
          onClick={() => onDone(order)}
          className={`${s.btn} text-emerald-800 hover:bg-white/50 ${focusRing}`}
        >
          {done ? 'Mở lại' : 'Xong'}
        </button>
        <button type="button" onClick={() => onEdit(order)} className={`${s.btn} text-ink hover:bg-white/50 ${focusRing}`}>
          Sửa
        </button>
        <button type="button" onClick={() => onDelete(order)} className={`${s.btn} text-red-700 hover:bg-white/50 ${focusRing}`}>
          Xóa
        </button>
      </div>
    </article>
  )
}
