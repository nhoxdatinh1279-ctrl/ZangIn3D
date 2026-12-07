import { SAMPLE_TRANSACTIONS } from '../data/sampleTransactions'
import type { Transaction } from '../types/transaction'
import { createRepo } from './createRepo'

export const transactionRepo = createRepo<Transaction>({
  table: 'transactions',
  storageKey: 'zang-in-3d.transactions',
  seed: SAMPLE_TRANSACTIONS,
})
