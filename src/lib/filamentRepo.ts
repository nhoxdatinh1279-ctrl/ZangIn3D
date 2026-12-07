import { SAMPLE_SPOOLS } from '../data/sampleFilament'
import type { Spool } from '../types/filament'
import { createRepo } from './createRepo'
import type { Repo } from './createRepo'

const base = createRepo<Spool>({
  table: 'filament_spools',
  storageKey: 'zang-in-3d.filament',
  seed: SAMPLE_SPOOLS,
})

// Dữ liệu cũ chưa có số cuộn: mặc định đã mua 1 cuộn, chưa dùng hết cuộn nào.
export const spoolRepo: Repo<Spool> = {
  ...base,
  async list() {
    return (await base.list()).map((s) => ({
      ...s,
      spool_count: s.spool_count ?? 1,
      used_count: s.used_count ?? 0,
    }))
  },
}

// Đọc danh sách cuộn cho Tổng quan và Sản phẩm.
export const loadSpools = () => spoolRepo.list()
