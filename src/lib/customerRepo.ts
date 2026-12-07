import { SAMPLE_CUSTOMERS } from '../data/sampleCustomers'
import type { Customer, CustomerInput } from '../types/customer'
import { supabase, supabaseConfigured } from './supabase'

// Khi chưa có Supabase, dữ liệu lưu trong localStorage của trình duyệt để test.
const STORAGE_KEY = 'zang-in-3d.customers'

function readLocal(): Customer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Customer[]
  } catch {
    // Không đọc được thì dùng dữ liệu mẫu.
  }
  return SAMPLE_CUSTOMERS
}

function writeLocal(list: Customer[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Trình duyệt chặn lưu trữ thì bỏ qua, dữ liệu chỉ tồn tại trong phiên hiện tại.
  }
}

const newLocalId = () => `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export async function listCustomers(): Promise<Customer[]> {
  if (!supabaseConfigured) {
    return [...readLocal()].sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  }

  const { data, error } = await supabase
    .from('customers')
    .select('id, name, phone, address, note')
    .order('name')

  if (error) throw new Error(error.message)
  return (data ?? []) as Customer[]
}

// Trả về khách vừa tạo, kèm id để gắn vào đơn hàng.
export async function createCustomer(input: CustomerInput): Promise<Customer> {
  if (!supabaseConfigured) {
    const created: Customer = { id: newLocalId(), ...input }
    writeLocal([...readLocal(), created])
    return created
  }

  const { data, error } = await supabase
    .from('customers')
    .insert(input)
    .select('id, name, phone, address, note')
    .single()
  if (error) throw new Error(error.message)
  return data as Customer
}

export async function updateCustomer(id: string, input: CustomerInput): Promise<void> {
  if (!supabaseConfigured) {
    writeLocal(readLocal().map((c) => (c.id === id ? { id, ...input } : c)))
    return
  }

  const { error } = await supabase.from('customers').update(input).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteCustomer(id: string): Promise<void> {
  if (!supabaseConfigured) {
    writeLocal(readLocal().filter((c) => c.id !== id))
    return
  }

  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
