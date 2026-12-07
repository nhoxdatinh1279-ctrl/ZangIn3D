import { SAMPLE_PRINTERS } from '../data/samplePrinters'
import type { Printer } from '../types/printer'
import { createRepo } from './createRepo'

export const printerRepo = createRepo<Printer>({
  table: 'printers',
  storageKey: 'zang-in-3d.printers',
  seed: SAMPLE_PRINTERS,
})
