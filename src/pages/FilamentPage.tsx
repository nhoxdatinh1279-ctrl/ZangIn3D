import { useCallback, useMemo, useState } from 'react'
import { useConfirm } from '../components/ConfirmDialog'
import ManagementPage from '../components/ManagementPage'
import type { ManagementContext } from '../components/ManagementPage'
import { ADD_NEW_OPTION } from '../components/RecordForm'
import type { FieldDef } from '../components/RecordForm'
import TextPrompt from '../components/TextPrompt'
import { COMMON_BRANDS } from '../config/brands'
import { COMMON_FILAMENT_COLORS } from '../config/colors'
import { useCollection } from '../hooks/useCollection'
import { spoolRepo } from '../lib/filamentRepo'
import { materialList, normalizeMaterial } from '../lib/materials'
import { supabaseConfigured } from '../lib/supabase'
import type { Spool } from '../types/filament'

// Ngưỡng cảnh báo sắp hết (gram). Đặt theo yêu cầu F3, có thể đưa vào cài đặt sau.
const LOW_STOCK_G = 100

// Ô màu: ô tròn theo mã hex, kèm tên màu nếu có. Dữ liệu cũ dạng tên màu thì hiện bằng chữ.
function ColorCell({ value, name }: { value: string; name?: string }) {
  if (!/^#[0-9a-f]{6}$/i.test(value)) return <span>{value}</span>
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-4 w-4 rounded-full ring-1 ring-slate-300" style={{ background: value }} aria-hidden="true" />
      {name && <span>{name}</span>}
      <code className="text-xs text-slate-600">{value}</code>
    </span>
  )
}

// Ô thương hiệu và loại nhựa chọn từ danh sách, có lựa chọn "+ Thêm..." mở hộp nhập.
const buildFields = (
  brandOptions: { value: string; label: string }[],
  onAddNewBrand: () => Promise<string | null>,
  materialOptions: string[],
  onAddNewMaterial: () => Promise<string | null>,
): FieldDef<Spool>[] => [
  {
    key: 'brand',
    label: 'Thương hiệu',
    type: 'select',
    required: true,
    options: [...brandOptions, { value: ADD_NEW_OPTION, label: '+ Thêm thương hiệu' }],
    onAddNew: onAddNewBrand,
  },
  {
    key: 'material',
    label: 'Loại nhựa',
    type: 'select',
    required: true,
    options: [
      ...materialOptions.map((m) => ({ value: m, label: m })),
      { value: ADD_NEW_OPTION, label: '+ Thêm loại nhựa' },
    ],
    onAddNew: onAddNewMaterial,
  },
  { key: 'color', label: 'Màu', type: 'color', required: true, options: COMMON_FILAMENT_COLORS },
  { key: 'color_name', label: 'Tên màu', type: 'text', placeholder: 'Ví dụ: Đen, Xanh dương' },
  { key: 'net_weight_g', label: 'Khối lượng cuộn (g)', type: 'number', required: true, min: 1 },
  { key: 'remaining_g', label: 'Còn lại (g)', type: 'number', required: true, min: 0 },
  { key: 'purchase_price', label: 'Giá nhập (đ)', type: 'number', required: true, min: 0 },
]

const emptyInput: Omit<Spool, 'id'> = {
  brand: 'Bambu Lab',
  material: 'PLA',
  color: '#000000',
  net_weight_g: 1000,
  remaining_g: 1000,
  purchase_price: 0,
  spool_count: 1,
  used_count: 0,
}

// Thao tác trên một cuộn, hiện trong màn hình sửa: báo hết nhựa, hoặc đã mua cuộn mới.
function SpoolActions({ row, ctx }: { row: Spool; ctx: ManagementContext }) {
  const confirm = useConfirm()
  const empty = row.remaining_g === 0

  const markEmpty = async () => {
    const ok = await confirm({
      title: 'Đánh dấu hết nhựa?',
      message: `Cuộn ${row.material} ${row.brand} sẽ được ghi là đã dùng hết.`,
      confirmLabel: 'Hết nhựa',
    })
    if (!ok) return
    try {
      const { id, ...rest } = row
      await spoolRepo.update(id, { ...rest, remaining_g: 0, used_count: (row.used_count ?? 0) + 1 })
      ctx.closeForm()
      await ctx.reload()
    } catch (e) {
      ctx.setError((e as Error).message)
    }
  }

  const reloadSpool = async () => {
    const ok = await confirm({
      title: 'Đã mua cuộn mới?',
      message: `Đặt lại ${row.net_weight_g} g và tăng số cuộn đã mua lên 1.`,
      confirmLabel: 'Reload',
    })
    if (!ok) return
    try {
      const { id, ...rest } = row
      await spoolRepo.update(id, {
        ...rest,
        remaining_g: row.net_weight_g,
        spool_count: (row.spool_count ?? 1) + 1,
      })
      ctx.closeForm()
      await ctx.reload()
    } catch (e) {
      ctx.setError((e as Error).message)
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-700">Thao tác cuộn nhựa</h2>

      {empty && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          Cuộn này đã hết nhựa. Bấm Reload khi đã mua cuộn mới.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={empty}
          onClick={markEmpty}
          className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-200 disabled:opacity-40"
        >
          Hết nhựa
        </button>
        <button
          type="button"
          onClick={reloadSpool}
          className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-200"
        >
          Reload nhựa
        </button>
      </div>

      <p className="text-xs text-slate-500">
        Đã mua {row.spool_count ?? 1} cuộn · Đã dùng hết {row.used_count ?? 0} cuộn
      </p>
    </div>
  )
}

export default function FilamentPage() {
  const spools = useCollection(spoolRepo)
  const [extraBrands, setExtraBrands] = useState<string[]>([])
  // Hộp nhập thương hiệu mới đang mở. resolve trả về tên thương hiệu, hoặc null nếu hủy.
  const [askingBrand, setAskingBrand] = useState<{ resolve: (value: string | null) => void } | null>(null)

  const askNewBrand = useCallback(() => new Promise<string | null>((resolve) => setAskingBrand({ resolve })), [])

  // Các thương hiệu: thông dụng, đã có trong kho, và vừa thêm.
  const brandOptions = useMemo(() => {
    const names = new Set([...COMMON_BRANDS, ...extraBrands, ...spools.rows.map((s) => s.brand)])
    return [...names]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'vi'))
      .map((name) => ({ value: name, label: name }))
  }, [spools.rows, extraBrands])

  // Loại nhựa: thông dụng, đã có trong kho, và vừa thêm (giữ đến khi tải lại trang, như thương hiệu).
  const [extraMaterials, setExtraMaterials] = useState<string[]>([])
  const [askingMaterial, setAskingMaterial] = useState<{ resolve: (value: string | null) => void } | null>(null)
  const [materialFilter, setMaterialFilter] = useState('all')

  const askNewMaterial = useCallback(() => new Promise<string | null>((resolve) => setAskingMaterial({ resolve })), [])

  const materialOptions = useMemo(
    () => materialList([...extraMaterials, ...spools.rows.map((s) => s.material)]),
    [spools.rows, extraMaterials],
  )

  // Bộ lọc chỉ hiện các loại đang có cuộn trong kho.
  const filterOptions = useMemo(() => {
    const inStock = [...new Set(spools.rows.map((s) => normalizeMaterial(s.material)))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'vi'))
    return [{ value: 'all', label: 'Tất cả' }, ...inStock.map((m) => ({ value: m, label: m }))]
  }, [spools.rows])

  const fields = useMemo(
    () => buildFields(brandOptions, askNewBrand, materialOptions, askNewMaterial),
    [brandOptions, askNewBrand, materialOptions, askNewMaterial],
  )

  return (
    <>
      <ManagementPage<Spool>
        title="Kho filament"
        repo={spoolRepo}
        fields={fields}
        emptyInput={emptyInput}
        addLabel="Thêm cuộn"
        allowDelete={false}
        filter={{
          label: 'Lọc theo loại',
          options: filterOptions,
          value: materialFilter,
          onChange: setMaterialFilter,
          match: (s, value) => value === 'all' || normalizeMaterial(s.material) === value,
        }}
        rowClassName={(s) => (s.remaining_g === 0 ? 'opacity-50 bg-slate-50' : '')}
        formExtra={(s, ctx) => <SpoolActions row={s} ctx={ctx} />}
        notice={
          <p className={`mt-1 text-sm ${supabaseConfigured ? 'text-slate-600' : 'text-amber-900'}`}>
            {supabaseConfigured
              ? 'Dữ liệu lưu trên Supabase.'
              : 'Chưa kết nối Supabase. Dữ liệu chỉ lưu trên trình duyệt này.'}
          </p>
        }
        validate={(input) =>
          /^#[0-9a-f]{6}$/i.test(input.color)
            ? input.remaining_g > input.net_weight_g
              ? 'Còn lại không được lớn hơn khối lượng cuộn.'
              : null
            : 'Mã màu phải có dạng #RRGGBB, ví dụ #1F5FBF.'
        }
        rowLabel={(s) => `${s.material} ${s.color_name || s.color} (${s.brand})`}
        columns={[
          { label: 'Loại', render: (s) => s.material },
          { label: 'Màu', render: (s) => <ColorCell value={s.color} name={s.color_name} /> },
          { label: 'Thương hiệu', render: (s) => s.brand },
          {
            label: 'Còn lại (g)',
            align: 'right',
            render: (s) =>
              s.remaining_g === 0 ? (
                <span className="inline-flex items-center gap-2">
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                    Hết nhựa
                  </span>
                  <span>0</span>
                </span>
              ) : (
                <span className={s.remaining_g < LOW_STOCK_G ? 'font-semibold text-red-600' : ''}>
                  {s.remaining_g.toLocaleString('vi-VN')}
                </span>
              ),
          },
          { label: 'Số cuộn đã mua', align: 'right', render: (s) => s.spool_count ?? 1 },
          { label: 'Số cuộn đã dùng', align: 'right', render: (s) => s.used_count ?? 0 },
          { label: 'Giá nhập', align: 'right', render: (s) => `${s.purchase_price.toLocaleString('vi-VN')}đ` },
        ]}
      />

      {askingBrand && (
        <TextPrompt
          title="Thêm thương hiệu"
          label="Tên thương hiệu"
          confirmLabel="Thêm"
          onConfirm={async (name) => {
            setExtraBrands((prev) => (prev.includes(name) ? prev : [...prev, name]))
            askingBrand.resolve(name)
            setAskingBrand(null)
          }}
          onCancel={() => {
            askingBrand.resolve(null)
            setAskingBrand(null)
          }}
        />
      )}

      {askingMaterial && (
        <TextPrompt
          title="Thêm loại nhựa"
          label="Tên loại nhựa, ví dụ PC hoặc Nylon"
          confirmLabel="Thêm"
          onConfirm={async (name) => {
            const value = normalizeMaterial(name)
            setExtraMaterials((prev) => (prev.includes(value) ? prev : [...prev, value]))
            askingMaterial.resolve(value)
            setAskingMaterial(null)
          }}
          onCancel={() => {
            askingMaterial.resolve(null)
            setAskingMaterial(null)
          }}
        />
      )}
    </>
  )
}
