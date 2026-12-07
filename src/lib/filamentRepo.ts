import { SAMPLE_SPOOLS } from '../data/sampleFilament'
import type { Spool } from '../types/filament'
import { createRepo } from './createRepo'

export const spoolRepo = createRepo<Spool>({
  table: 'filament_spools',
  storageKey: 'zang-in-3d.filament',
  seed: SAMPLE_SPOOLS,
})

// Đọc danh sách cuộn cho Tổng quan và Sản phẩm.
export const loadSpools = () => spoolRepo.list()
