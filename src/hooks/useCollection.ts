import { useCallback, useEffect, useState } from 'react'
import type { Repo } from '../lib/createRepo'

// Tải danh sách từ repo và giữ trạng thái đang tải, lỗi. Repo phải là đối tượng ổn định (khai báo ở module).
export function useCollection<T extends { id: string }>(repo: Repo<T>) {
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      setRows(await repo.list())
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [repo])

  useEffect(() => {
    reload()
  }, [reload])

  return { rows, setRows, loading, error, setError, reload }
}
