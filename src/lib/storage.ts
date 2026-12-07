import { supabase, supabaseConfigured } from './supabase'

const BUCKET = 'product-images'
const MAX_REMOTE_BYTES = 5 * 1024 * 1024  // giới hạn khi tải lên Supabase
const MAX_LOCAL_BYTES = 1 * 1024 * 1024   // chưa có Supabase: ảnh được lưu trong localStorage, giới hạn nhỏ hơn

// Tải một ảnh sản phẩm và trả về đường dẫn để lưu vào sản phẩm.
export async function uploadProductImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error(`"${file.name}" không phải file ảnh.`)

  if (!supabaseConfigured) {
    if (file.size > MAX_LOCAL_BYTES) {
      throw new Error(`"${file.name}" lớn hơn 1 MB. Khi chưa kết nối Supabase, ảnh cần nhỏ hơn 1 MB.`)
    }
    return readAsDataUrl(file)
  }

  if (file.size > MAX_REMOTE_BYTES) throw new Error(`"${file.name}" lớn hơn 5 MB.`)

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `products/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: '3600',
  })
  if (error) throw new Error(error.message)

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Không đọc được file ảnh.'))
    reader.readAsDataURL(file)
  })
}
