import { ADMIN_SESSION_KEY } from '../config/admin'

// Đọc và ghi trạng thái mở khu quản trị. Trình duyệt chặn lưu trữ thì coi như chưa mở.
export const readAdminSession = (): boolean => {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export const writeAdminSession = (on: boolean) => {
  try {
    if (on) sessionStorage.setItem(ADMIN_SESSION_KEY, '1')
    else sessionStorage.removeItem(ADMIN_SESSION_KEY)
  } catch {
    // Trình duyệt chặn lưu trữ thì bỏ qua.
  }
}
