// Mật khẩu mở khu quản trị. Đây chỉ là khóa giao diện: mã trình duyệt vẫn đọc được và khóa anon vẫn truy cập được dữ liệu.
// Bảo mật thật sẽ làm khi thêm Supabase Auth (xem yêu cầu mục 6).
export const ADMIN_PASSWORD = 'ZangIn3d'

// Khóa sessionStorage ghi trạng thái đã mở khu quản trị. Đóng tab thì mất.
export const ADMIN_SESSION_KEY = 'zang-admin-unlocked'
