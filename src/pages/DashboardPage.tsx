import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadSpools } from '../lib/filamentRepo'
import { supabaseConfigured } from '../lib/supabase'
import type { Spool } from '../types/filament'

// Ngưỡng cảnh báo sắp hết (gram), đồng bộ với trang Kho.
const LOW_STOCK_G = 100

const formatVnd = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`

export default function DashboardPage() {
  const [spools, setSpools] = useState<Spool[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSpools()
      .then(setSpools)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const stats = useMemo(() => {
    const totalRemaining = spools.reduce((sum, s) => sum + s.remaining_g, 0)
    // Giá trị tồn kho ước tính: phần nhựa còn lại nhân giá nhập của cuộn.
    const stockValue = spools.reduce(
      (sum, s) => sum + (s.net_weight_g > 0 ? (s.remaining_g / s.net_weight_g) * s.purchase_price : 0),
      0,
    )
    const lowStock = spools
      .filter((s) => s.remaining_g < LOW_STOCK_G)
      .sort((a, b) => a.remaining_g - b.remaining_g)

    // Tổng gram còn lại theo loại nhựa, để vẽ thanh so sánh.
    const byMaterial = new Map<string, number>()
    for (const s of spools) {
      byMaterial.set(s.material, (byMaterial.get(s.material) ?? 0) + s.remaining_g)
    }
    const materials = [...byMaterial.entries()].sort((a, b) => b[1] - a[1])

    return { totalRemaining, stockValue, lowStock, materials }
  }, [spools])

  const maxMaterialG = stats.materials[0]?.[1] ?? 1

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Tổng quan</h1>
        {!supabaseConfigured && (
          <p className="mt-1 text-sm text-amber-900">Đang hiển thị dữ liệu mẫu, chưa kết nối Supabase.</p>
        )}
      </div>

      {error && <p className="text-sm text-red-600">Lỗi tải dữ liệu: {error}</p>}
      {loading && <p className="text-sm text-slate-500">Đang tải...</p>}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Số cuộn" value={spools.length.toString()} />
            <StatCard label="Filament còn lại" value={`${(stats.totalRemaining / 1000).toFixed(2)} kg`} />
            <StatCard label="Giá trị tồn kho" value={formatVnd(stats.stockValue)} hint="theo giá nhập" />
            <StatCard
              label="Cuộn sắp hết"
              value={stats.lowStock.length.toString()}
              hint={`dưới ${LOW_STOCK_G} g`}
              alert={stats.lowStock.length > 0}
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-slate-700">Cần chú ý: cuộn sắp hết</h2>
                <Link to="/kho" className="text-sm text-brand-blue hover:underline">
                  Xem kho
                </Link>
              </div>
              {stats.lowStock.length === 0 ? (
                <p className="text-sm text-slate-500">Không có cuộn nào dưới ngưỡng.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {stats.lowStock.map((s) => (
                    <li key={s.id} className="flex justify-between py-2 text-sm">
                      <span>
                        {s.material} {s.color} <span className="text-slate-400">({s.brand})</span>
                      </span>
                      <span className="font-semibold text-red-600">{s.remaining_g} g</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="mb-3 font-semibold text-slate-700">Còn lại theo loại nhựa</h2>
              <ul className="space-y-3">
                {stats.materials.map(([material, grams]) => (
                  <li key={material} className="text-sm">
                    <div className="mb-1 flex justify-between">
                      <span>{material}</span>
                      <span className="text-slate-500">{grams.toLocaleString('vi-VN')} g</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-brand-sky"
                        style={{ width: `${(grams / maxMaterialG) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
            Doanh thu, chi phí và lãi lỗ sẽ hiển thị ở đây khi làm module đơn hàng và sổ thu chi.
          </div>
        </>
      )}
    </section>
  )
}

type StatCardProps = {
  label: string
  value: string
  hint?: string
  alert?: boolean
}

function StatCard({ label, value, hint, alert }: StatCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className={`mt-1 text-xl font-bold ${alert ? 'text-red-600' : 'text-brand-blue'}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>}
    </div>
  )
}
