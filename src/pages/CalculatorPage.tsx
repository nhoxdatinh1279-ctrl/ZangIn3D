import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useConfirm } from '../components/ConfirmDialog'
import PartsField, { parseParts } from '../components/PartsField'
import { COST_SETTINGS } from '../config/costSettings'
import { useCollection } from '../hooks/useCollection'
import { spoolRepo } from '../lib/filamentRepo'
import { materialList, normalizeMaterial } from '../lib/materials'
import { calcBreakdown, pricePerGramByMaterial } from '../lib/pricing'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

const DEFAULT_PARTS = JSON.stringify([{ material: 'PLA', grams: 0, print_hours: 0 }])

// Số liệu ban đầu. Bấm Xóa số liệu sẽ đưa các ô về đúng giá trị này.
const DEFAULTS = {
  partsJson: DEFAULT_PARTS,
  laborMinutes: 0,
  packaging: 0,
  wastePct: 0,
  markupPct: 50,
}

type Saved = typeof DEFAULTS

// Khóa localStorage giữ số liệu đang nhập trên trình duyệt này, để chuyển trang rồi quay lại vẫn còn.
const STORAGE_KEY = 'zang-in-3d.calculator'

// Đọc số liệu đã nhập. Lỗi hoặc chưa có thì dùng số liệu ban đầu.
function loadSaved(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Saved>) }
  } catch {
    // Trình duyệt chặn lưu trữ hoặc dữ liệu hỏng thì bỏ qua.
  }
  return DEFAULTS
}

function saveState(state: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Trình duyệt chặn lưu trữ thì bỏ qua, máy tính vẫn chạy bình thường.
  }
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20'

// Máy tính giá nhanh: nhập nhựa, thời gian in và chi phí, xem giá vốn và giá bán ngay. Không lưu thành sản phẩm.
export default function CalculatorPage() {
  const spools = useCollection(spoolRepo)
  const confirm = useConfirm()

  const [initial] = useState(loadSaved)
  const [partsJson, setPartsJson] = useState(initial.partsJson)
  const [laborMinutes, setLaborMinutes] = useState(initial.laborMinutes)
  const [packaging, setPackaging] = useState(initial.packaging)
  const [wastePct, setWastePct] = useState(initial.wastePct)
  const [markupPct, setMarkupPct] = useState(initial.markupPct)

  useEffect(() => {
    saveState({ partsJson, laborMinutes, packaging, wastePct, markupPct })
  }, [partsJson, laborMinutes, packaging, wastePct, markupPct])

  const clearAll = async () => {
    const ok = await confirm({
      title: 'Xóa số liệu đang nhập?',
      message: 'Các ô sẽ về giá trị ban đầu.',
      confirmLabel: 'Xóa',
      tone: 'danger',
    })
    if (!ok) return
    setPartsJson(DEFAULTS.partsJson)
    setLaborMinutes(DEFAULTS.laborMinutes)
    setPackaging(DEFAULTS.packaging)
    setWastePct(DEFAULTS.wastePct)
    setMarkupPct(DEFAULTS.markupPct)
  }

  const parts = parseParts(partsJson)
  const pricePerGram = useMemo(() => pricePerGramByMaterial(spools.rows), [spools.rows])
  const materials = useMemo(() => materialList(spools.rows.map((s) => s.material)), [spools.rows])
  const missing = [...new Set(parts.map((p) => p.material).filter((m) => !pricePerGram.has(normalizeMaterial(m))))]

  const b = calcBreakdown(
    { parts, labor_minutes: laborMinutes, packaging_cost: packaging, waste_pct: wastePct, markup_pct: markupPct },
    pricePerGram,
  )
  const grams = parts.reduce((sum, p) => sum + p.grams, 0)
  const hours = parts.reduce((sum, p) => sum + p.print_hours, 0)

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold">Máy tính giá</h1>
        <p className="mt-1 text-sm text-slate-600">
          Nhập nhựa và thời gian in để xem giá vốn và giá bán. Giá nhựa lấy theo kho filament. Số liệu được giữ trên
          trình duyệt này cho đến khi bấm Xóa số liệu. Kết quả không được lưu thành sản phẩm.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        {/* Nhập liệu */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-700">Nhựa và thời gian in</h2>
            <button
              type="button"
              onClick={clearAll}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-red-600 ring-1 ring-red-200 transition hover:bg-red-50"
            >
              Xóa số liệu
            </button>
          </div>

          <div className="space-y-2">
            <PartsField id="calc-parts" value={partsJson} options={materials} onChange={setPartsJson} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NumberField label="Nhân công (phút)" value={laborMinutes} onChange={setLaborMinutes} />
            <NumberField label="Bao bì (đ)" value={packaging} onChange={setPackaging} />
            <NumberField label="Hao hụt (%)" value={wastePct} onChange={setWastePct} />
            <NumberField label="Lợi nhuận (%)" value={markupPct} onChange={setMarkupPct} />
          </div>
        </div>

        {/* Kết quả */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6 lg:sticky lg:top-6">
          <FormulaNote />

          {spools.loading && <p className="text-sm text-slate-500">Đang tải kho filament...</p>}
          {spools.error && <p className="text-sm text-red-600">Lỗi tải kho: {spools.error}</p>}

          {!spools.loading && missing.length > 0 && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              Kho chưa có giá {missing.join(', ')}.{' '}
              <Link to="/kho" className="font-semibold underline underline-offset-2">
                Thêm cuộn trong Kho filament
              </Link>
            </div>
          )}

          {!spools.loading && b && (
            <>
              <div>
                <div className="text-sm text-slate-500">Giá bán</div>
                <div className="font-display text-4xl text-brand-blue">{formatVnd(b.price)}</div>
                <div className="mt-1 text-sm text-emerald-700">Lãi {formatVnd(b.profit)} mỗi sản phẩm</div>
              </div>

              <dl className="divide-y divide-slate-100 text-sm">
                <Row label="Tiền nhựa" value={b.material} />
                <Row label="Điện" value={b.electricity} />
                <Row label="Công" value={b.labor} />
                <Row label="Bao bì" value={b.packaging} />
                <Row label="Hao hụt" value={b.waste} />
                <Row label="Giá vốn" value={b.cost} strong />
              </dl>

              <p className="text-xs text-slate-500">
                Tổng {grams} g nhựa, {hours} giờ in. Điện tính với {COST_SETTINGS.printerKw * 1000} W
                và {COST_SETTINGS.electricityVndPerKwh.toLocaleString('vi-VN')}đ/kWh (giả định).
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

// Ghi chú tham chiếu và công thức, nằm phía trên bảng tính giá. Công thức được làm nổi bật.
function FormulaNote() {
  return (
    <div className="space-y-3 rounded-xl border border-brand-sky/40 bg-brand-sky/10 p-4 text-sm text-slate-700">
      <p className="font-semibold text-ink">Tham chiếu</p>
      <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
        <li>Tiền nhựa: giá nhập ÷ gram của từng cuộn, lấy trung bình theo loại nhựa trong kho.</li>
        <li>
          Điện: {COST_SETTINGS.printerKw * 1000} W × giờ in × {COST_SETTINGS.electricityVndPerKwh.toLocaleString('vi-VN')}
          đ/kWh (giả định).
        </li>
        <li>
          Công: {COST_SETTINGS.laborVndPerHour.toLocaleString('vi-VN')}đ/giờ (giả định), tính theo số phút nhân công.
        </li>
      </ul>

      <p className="font-semibold text-ink">Công thức</p>
      <div className="space-y-2">
        <p className="rounded-lg bg-white px-3 py-2 ring-1 ring-brand-blue/30">
          <span className="font-semibold text-brand-blue">Giá vốn</span> = (Tiền nhựa + Điện + Công + Bao bì) × (1 + Hao
          hụt %)
        </p>
        <p className="rounded-lg bg-white px-3 py-2 ring-1 ring-brand-blue/30">
          <span className="font-semibold text-brand-blue">Giá bán</span> = Giá vốn × (1 + Lợi nhuận %), làm tròn lên
          1.000đ
        </p>
      </div>
    </div>
  )
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="space-y-1 text-sm text-slate-600">
      {label}
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className={inputClass}
      />
    </label>
  )
}

function Row({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className={strong ? 'font-semibold text-ink' : 'text-slate-500'}>{label}</dt>
      <dd className={strong ? 'font-semibold text-ink' : 'font-medium text-ink'}>{formatVnd(value)}</dd>
    </div>
  )
}
