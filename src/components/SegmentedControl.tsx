import { useLayoutEffect, useRef, useState } from 'react'

type Option<T extends string> = {
  value: T
  label: string
}

type Props<T extends string> = {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
}

// Nút chọn một trong vài mục. Viên màu trượt đến mục đang chọn và bật nhẹ khi đến nơi.
export default function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  const groupRef = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const group = groupRef.current
    if (!group) return

    const measure = () => {
      const active = group.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
      if (active) {
        setPill({ left: active.offsetLeft, width: active.offsetWidth })
      } else {
        setPill(null)
      }
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [value])

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={label}
      className="relative inline-flex rounded-full bg-white p-1 ring-1 ring-slate-200"
    >
      {pill && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1 rounded-full bg-brand-blue shadow-md transition-[left,width] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
          style={{ left: pill.left, width: pill.width }}
        />
      )}

      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`relative z-10 rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 active:scale-95 motion-reduce:transition-none focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50 ${
              active ? 'text-white' : 'text-slate-600 hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
