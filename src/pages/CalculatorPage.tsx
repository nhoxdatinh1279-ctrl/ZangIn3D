import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PartsField, { parseParts } from '../components/PartsField'
import { COST_SETTINGS } from '../config/costSettings'
import { useCollection } from '../hooks/useCollection'
import { spoolRepo } from '../lib/filamentRepo'
import { materialList, normalizeMaterial } from '../lib/materials'
import { calcBreakdown, pricePerGramByMaterial } from '../lib/pricing'

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

const DEFAULT_PARTS = JSON.stringify([{ material: 'PLA', grams: 0, print_hours: 0 }])

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-brand-sky focus:outline-none focus:ring-4 focus:ring-brand-sky/20'

// Máy tính giá nhanh: nhập nhựa, thời gian in và chi phí, xem giá vốn và giá bán ngay. Không lưu thành sản phẩm.
export default function CalculatorPage() {
  const spools = useCollection(spoolRepo)

  const [partsJson, setPartsJson] = useState(DEFAULT_PARTS)
  const [laborMinutes, setLaborMinutes] = useState(0)
  const [packaging, setPackaging] = useState(0)
  const [wastePct, setWastePct] = useState(0)
  const [markupPct, setMarkupPct] = useState(50)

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
          Nhập nhựa và thời gian in để xem giá vốn và giá bán. Giá nhựa lấy theo kho filament. Kết quả không được lưu.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        {/* Nhập liệu */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="space-y-2">
            <h2 className="font-semibold text-slate-700">Nhựa và thời gian in</h2>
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
