export type TransactionKind = 'thu' | 'chi'

export type Transaction = {
  id: string
  occurred_on: string     // ngày, định dạng YYYY-MM-DD
  kind: TransactionKind   // thu hoặc chi
  amount: number          // số tiền (đồng), luôn dương
  category: string
  note: string
}
