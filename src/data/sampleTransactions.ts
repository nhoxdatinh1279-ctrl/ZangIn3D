import type { Transaction } from '../types/transaction'

// Dữ liệu mẫu cho Sổ thu chi.
export const SAMPLE_TRANSACTIONS: Transaction[] = [
  { id: 't-1', occurred_on: '2026-11-02', kind: 'chi', amount: 360000, category: 'Nhựa', note: 'Mua 1 cuộn PLA' },
  { id: 't-2', occurred_on: '2026-11-03', kind: 'thu', amount: 150000, category: 'Bán hàng', note: 'Chậu cây mini' },
  { id: 't-3', occurred_on: '2026-11-05', kind: 'chi', amount: 25000, category: 'Điện', note: 'Tiền điện tuần này' },
  { id: 't-4', occurred_on: '2026-11-07', kind: 'thu', amount: 300000, category: 'Bán hàng', note: 'Hộp đựng bút' },
  { id: 't-5', occurred_on: '2026-11-08', kind: 'chi', amount: 15000, category: 'Bao bì', note: '' },
]
