import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

const SIZE = 72
const SPEED = 90 // px mỗi giây khi đi lang thang

type Mood = 'idle' | 'happy' | 'wink' | 'surprised' | 'thinking' | 'sleepy'
type Trick = 'jump' | 'spin' | 'wobble'

const MOODS: Mood[] = ['idle', 'happy', 'wink', 'surprised', 'thinking', 'sleepy']
const TRICKS: Trick[] = ['jump', 'spin', 'wobble']
const MESSAGES = [
  'Chào bạn!',
  'Nhớ kiểm tra kho nhựa nhé',
  'Đơn nào sắp đến hạn nhỉ?',
  'Ghim sản phẩm đẹp lên View nào!',
  'Bấm mình để xem trò!',
  'Hôm nay in gì đây?',
]

const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

// Bot đi lang thang dọc mép dưới trang. Đổi biểu cảm, nói chuyện, và làm trò khi được bấm.
export default function Mascot() {
  const [x, setX] = useState(16)
  const [duration, setDuration] = useState(0)
  const [walking, setWalking] = useState(false)
  const [facing, setFacing] = useState<1 | -1>(1)
  const [mood, setMood] = useState<Mood>('idle')
  const [trick, setTrick] = useState<Trick | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const xRef = useRef(16)

  // Đi tới một điểm ngẫu nhiên, dừng, đổi biểu cảm, rồi đi tiếp. Tắt khi người dùng bật giảm chuyển động.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timer: number
    const roam = () => {
      const max = Math.max(window.innerWidth - SIZE - 16, 16)
      const target = 16 + Math.random() * (max - 16)
      const seconds = Math.max(Math.abs(target - xRef.current) / SPEED, 0.6)

      setFacing(target >= xRef.current ? 1 : -1)
      setDuration(seconds)
      setWalking(true)
      setX(target)
      xRef.current = target

      timer = window.setTimeout(() => {
        setWalking(false)
        setMood(pick(MOODS))
        if (Math.random() < 0.4) setMessage(pick(MESSAGES))
        timer = window.setTimeout(roam, 1500 + Math.random() * 2500)
      }, seconds * 1000)
    }

    timer = window.setTimeout(roam, 1000)
    return () => window.clearTimeout(timer)
  }, [])

  // Lời nói tự biến mất sau vài giây.
  useEffect(() => {
    if (!message) return
    const t = window.setTimeout(() => setMessage(null), 2600)
    return () => window.clearTimeout(t)
  }, [message])

  // Hiệu ứng làm trò tự kết thúc sau khi chạy xong.
  useEffect(() => {
    if (!trick) return
    const t = window.setTimeout(() => setTrick(null), 900)
    return () => window.clearTimeout(t)
  }, [trick])

  const onPoke = () => {
    setTrick(pick(TRICKS))
    setMood('happy')
    setMessage(pick(MESSAGES))
  }

  const trickClass = trick === 'jump' ? 'mascot-jump' : trick === 'spin' ? 'mascot-spin' : trick === 'wobble' ? 'mascot-wobble' : ''

  const position: CSSProperties = {
    transform: `translate3d(${x}px, 0, 0)`,
    transition: walking ? `transform ${duration}s linear` : 'none',
  }

  return (
    <div className="pointer-events-none fixed bottom-2 left-0 z-40" style={position}>
      <div className="pointer-events-auto relative" style={{ transform: `scaleX(${facing})` }}>
        {message && (
          <div className="absolute -top-11 left-1/2 -translate-x-1/2">
            <div
              role="status"
              className="whitespace-nowrap rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-lg"
              style={{ transform: `scaleX(${facing})` }}
            >
              {message}
            </div>
          </div>
        )}

        <div className={trickClass}>
          <button
            type="button"
            onClick={onPoke}
            aria-label="Bot dễ thương, bấm để xem trò"
            className={`block cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/60 ${
              walking ? 'mascot-walk' : ''
            }`}
          >
            <Face mood={mood} />
          </button>
        </div>
      </div>
    </div>
  )
}

const INK = '#0F1F3D'

function Face({ mood }: { mood: Mood }) {
  const showCheeks = mood === 'happy' || mood === 'wink'
  return (
    <svg width={SIZE} height={SIZE} viewBox="0 0 72 72" aria-hidden="true" className="drop-shadow-md">
      {/* Ăng-ten */}
      <line x1="36" y1="12" x2="36" y2="5" stroke="#1F5FBF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="36" cy="4" r="4" fill="#F08CA8" />

      {/* Thân và mặt */}
      <rect x="10" y="12" width="52" height="50" rx="14" fill="#1F5FBF" />
      <rect x="18" y="22" width="36" height="28" rx="10" fill="#EEF4FF" />

      {/* Chân */}
      <rect x="20" y="60" width="10" height="6" rx="3" fill={INK} />
      <rect x="42" y="60" width="10" height="6" rx="3" fill={INK} />

      {showCheeks && (
        <>
          <circle cx="24" cy="42" r="2.6" fill="#F08CA8" opacity="0.6" />
          <circle cx="48" cy="42" r="2.6" fill="#F08CA8" opacity="0.6" />
        </>
      )}

      <Eyes mood={mood} />
      <Mouth mood={mood} />

      {mood === 'sleepy' && (
        <text x="52" y="18" fontSize="9" fontWeight="700" fill="#1F5FBF">
          Zz
        </text>
      )}
    </svg>
  )
}

// Vòng cung ^ dùng cho mắt cười.
const arc = (cx: number) => (
  <path d={`M${cx - 4} 36 Q${cx} 30 ${cx + 4} 36`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
)

function Eyes({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'happy':
      return (
        <>
          {arc(28)}
          {arc(44)}
        </>
      )
    case 'wink':
      return (
        <>
          <circle cx="28" cy="34" r="3" fill={INK} />
          {arc(44)}
        </>
      )
    case 'surprised':
      return (
        <>
          <circle cx="28" cy="34" r="4.5" fill={INK} />
          <circle cx="44" cy="34" r="4.5" fill={INK} />
          <circle cx="26.5" cy="32.5" r="1.2" fill="#FFFFFF" />
          <circle cx="42.5" cy="32.5" r="1.2" fill="#FFFFFF" />
        </>
      )
    case 'sleepy':
      return (
        <>
          <line x1="24" y1="35" x2="32" y2="35" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="40" y1="35" x2="48" y2="35" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        </>
      )
    case 'thinking':
      return (
        <>
          <circle cx="27" cy="32" r="3" fill={INK} />
          <circle cx="43" cy="32" r="3" fill={INK} />
        </>
      )
    default:
      return (
        <>
          <circle cx="28" cy="34" r="3" fill={INK} />
          <circle cx="44" cy="34" r="3" fill={INK} />
        </>
      )
  }
}

function Mouth({ mood }: { mood: Mood }) {
  const common = { fill: 'none', stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round' as const }
  switch (mood) {
    case 'happy':
    case 'wink':
      return <path d="M28 42 Q36 52 44 42" {...common} />
    case 'surprised':
      return <ellipse cx="36" cy="46" rx="3" ry="4" fill={INK} />
    case 'sleepy':
      return <path d="M31 46 L41 46" {...common} />
    case 'thinking':
      return <path d="M31 45 Q34 43 36 45 T41 45" {...common} />
    default:
      return <path d="M31 44 Q36 48 41 44" {...common} />
  }
}
