import { supabase, supabaseConfigured } from './supabase'

export type Repo<T extends { id: string }> = {
  list: () => Promise<T[]>
  create: (input: Omit<T, 'id'>) => Promise<void>
  update: (id: string, input: Omit<T, 'id'>) => Promise<void>
  remove: (id: string) => Promise<void>
}

type Options<T> = {
  table: string       // tên bảng trong Supabase
  storageKey: string  // khóa localStorage khi chưa có Supabase
  seed: T[]           // dữ liệu mẫu lần đầu
}

const newLocalId = () => `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

// Một repo cho mỗi mục quản lý. Có Supabase thì dùng bảng, chưa có thì dùng localStorage.
export function createRepo<T extends { id: string }>({ table, storageKey, seed }: Options<T>): Repo<T> {
  const readLocal = (): T[] => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) return JSON.parse(raw) as T[]
    } catch {
      // Không đọc được thì dùng dữ liệu mẫu.
    }
    return seed
  }

  const writeLocal = (rows: T[]) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(rows))
    } catch {
      // Trình duyệt chặn lưu trữ thì bỏ qua.
    }
  }

  return {
    async list() {
      if (!supabaseConfigured) return readLocal()

      const { data, error } = await supabase.from(table).select('*')
      if (error) throw new Error(error.message)
      return (data ?? []) as T[]
    },

    async create(input) {
      if (!supabaseConfigured) {
        writeLocal([...readLocal(), { id: newLocalId(), ...input } as T])
        return
      }

      const { error } = await supabase.from(table).insert(input)
      if (error) throw new Error(error.message)
    },

    async update(id, input) {
      if (!supabaseConfigured) {
        writeLocal(readLocal().map((r) => (r.id === id ? ({ id, ...input } as T) : r)))
        return
      }

      const { error } = await supabase.from(table).update(input).eq('id', id)
      if (error) throw new Error(error.message)
    },

    async remove(id) {
      if (!supabaseConfigured) {
        writeLocal(readLocal().filter((r) => r.id !== id))
        return
      }

      const { error } = await supabase.from(table).delete().eq('id', id)
      if (error) throw new Error(error.message)
    },
  }
}
