import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { uploadProductImage } from '../lib/storage'

type Props = {
  id: string
  value: string          // các đường dẫn ảnh, mỗi dòng một ảnh
  onChange: (value: string) => void
}

// Chọn nhiều ảnh từ máy, tải lên, rồi hiển thị xem trước. Bấm × để bỏ một ảnh.
export default function ImageUploadField({ id, value, onChange }: Props) {
  const urls = value.split('\n').map((s) => s.trim()).filter(Boolean)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = '' // cho phép chọn lại cùng một file
    if (files.length === 0) return

    setUploading(true)
    setError(null)
    const added: string[] = []
    try {
      for (const file of files) added.push(await uploadProductImage(file))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
      // Giữ lại các ảnh đã tải thành công, kể cả khi có ảnh lỗi ở giữa chừng.
      if (added.length > 0) onChange([...urls, ...added].join('\n'))
    }
  }

  const remove = (index: number) => onChange(urls.filter((_, i) => i !== index).join('\n'))

  return (
    <div className="space-y-3">
      <label
        htmlFor={id}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-brand-blue/40 bg-brand-sky/5 px-4 py-2.5 text-sm font-medium text-brand-blue transition hover:bg-brand-sky/10 focus-within:ring-4 focus-within:ring-brand-sky/30 ${
          uploading ? 'pointer-events-none opacity-60' : ''
        }`}
      >
        {uploading ? 'Đang tải ảnh...' : '+ Chọn ảnh từ máy'}
      </label>
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple
        disabled={uploading}
        onChange={onFiles}
        className="sr-only"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      {urls.length > 0 && (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {urls.map((url, i) => (
            <li key={`${url}-${i}`} className="relative aspect-square overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200">
              <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label={`Xóa ảnh ${i + 1}`}
                onClick={() => remove(i)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-sm leading-none text-red-600 shadow hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
