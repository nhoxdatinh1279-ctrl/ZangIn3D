import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { supabaseConfigured } from './lib/supabase'
import { readAdminSession, writeAdminSession } from './lib/adminSession'
import AdminLoginDialog from './components/AdminLoginDialog'
import Footer from './components/Footer'
import Mascot from './components/Mascot'
import CalculatorPage from './pages/CalculatorPage'
import CategoriesPage from './pages/CategoriesPage'
import CustomersPage from './pages/CustomersPage'
import DashboardPage from './pages/DashboardPage'
import FilamentPage from './pages/FilamentPage'
import PlaceholderPage from './pages/PlaceholderPage'
import PrintersPage from './pages/PrintersPage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import TasksPage from './pages/TasksPage'
import ViewPage from './pages/ViewPage'
import TransactionsPage from './pages/TransactionsPage'

const navItems = [
  { to: '/', label: 'Tổng quan' },
  { to: '/cong-viec', label: 'Công việc' },
  { to: '/view', label: 'View' },
  { to: '/kho', label: 'Kho filament' },
  { to: '/may-in', label: 'Máy in' },
  { to: '/san-pham', label: 'Sản phẩm & giá' },
  { to: '/danh-muc', label: 'Danh mục' },
  { to: '/may-tinh', label: 'Máy tính' },
  { to: '/thu-chi', label: 'Thu chi' },
  { to: '/khach-hang', label: 'Khách hàng' },
  { to: '/catalog', label: 'Catalog' },
]

export default function App() {
  const [isAdmin, setIsAdmin] = useState(readAdminSession)
  const [askingPassword, setAskingPassword] = useState(false)

  const unlock = useCallback(() => {
    writeAdminSession(true)
    setIsAdmin(true)
    setAskingPassword(false)
  }, [])

  const lock = useCallback(() => {
    writeAdminSession(false)
    setIsAdmin(false)
  }, [])

  const cancelPassword = useCallback(() => setAskingPassword(false), [])

  // Trang quản trị: khách bị đưa về View.
  const adminOnly = (element: ReactElement) => (isAdmin ? element : <Navigate to="/view" replace />)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="footer-shimmer text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          {/* Logo bay nhẹ lên xuống, dùng chung hiệu ứng với thẻ QR ở footer */}
          <img src="/logo.png" alt="Zang In 3D" className="footer-float h-14 w-auto" />
          <NavMenu
            // Khách không đăng nhập không thấy mục nào, chỉ có nút Admin.
            items={isAdmin ? navItems : []}
            isAdmin={isAdmin}
            onAdminClick={() => setAskingPassword(true)}
            onLock={lock}
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {!supabaseConfigured && (
          <div className="mb-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Chưa cấu hình Supabase. Sao chép <code>.env.example</code> thành <code>.env.local</code> và điền URL cùng khóa anon.
          </div>
        )}

        <Routes>
          <Route path="/view" element={<ViewPage />} />
          <Route path="/" element={adminOnly(<DashboardPage />)} />
          <Route path="/cong-viec" element={adminOnly(<TasksPage />)} />
          <Route path="/kho" element={adminOnly(<FilamentPage />)} />
          <Route path="/may-in" element={adminOnly(<PrintersPage />)} />
          <Route path="/san-pham" element={adminOnly(<ProductsPage />)} />
          <Route path="/danh-muc" element={adminOnly(<CategoriesPage />)} />
          <Route path="/may-tinh" element={adminOnly(<CalculatorPage />)} />
          {/* Trang chi tiết dùng được cho khách: chỉ hiện giá bán, mô tả và thông số, không có chi phí */}
          <Route path="/san-pham/:id" element={<ProductDetailPage />} />
          <Route path="/thu-chi" element={adminOnly(<TransactionsPage />)} />
          <Route path="/khach-hang" element={adminOnly(<CustomersPage />)} />
          <Route path="/catalog" element={adminOnly(<PlaceholderPage title="Catalog sản phẩm" />)} />
          <Route path="*" element={adminOnly(<PlaceholderPage title="Không tìm thấy trang" />)} />
        </Routes>
      </main>

      <Footer />

      <Mascot />

      {askingPassword && <AdminLoginDialog onSuccess={unlock} onCancel={cancelPassword} />}
    </div>
  )
}

type Indicator = { top: number; left: number; width: number; height: number }

type NavMenuProps = {
  items: { to: string; label: string }[]
  isAdmin: boolean
  onAdminClick: () => void
  onLock: () => void
}

// Thanh menu có một viên trắng trượt đến mục đang chọn. Viên trắng bật nhẹ khi đến nơi.
// Vị trí đo theo mục đang chọn, nên vẫn đúng khi menu xuống dòng trên điện thoại.
function NavMenu({ items, isAdmin, onAdminClick, onLock }: NavMenuProps) {
  const navRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const [indicator, setIndicator] = useState<Indicator | null>(null)

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const measure = () => {
      const active = nav.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
      if (!active) {
        setIndicator(null)
        return
      }
      setIndicator({
        top: active.offsetTop,
        left: active.offsetLeft,
        width: active.offsetWidth,
        height: active.offsetHeight,
      })
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [pathname, isAdmin])

  const itemClass =
    'relative z-10 shrink-0 rounded-md px-2.5 py-1.5 text-sm transition-[color,background-color,transform] duration-200 active:scale-95 motion-reduce:transition-none md:px-3'

  return (
    <nav
      ref={navRef}
      className="relative -mx-1 flex max-w-full gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:gap-2 md:overflow-visible md:p-0"
    >
      {indicator && (
        <span
          aria-hidden="true"
          className="absolute rounded-md bg-white shadow-md transition-[top,left,width,height] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
          style={{
            top: indicator.top,
            left: indicator.left,
            width: indicator.width,
            height: indicator.height,
          }}
        />
      )}

      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `${itemClass} ${isActive ? 'font-semibold text-brand-blue' : 'hover:bg-white/15'}`
          }
        >
          {item.label}
        </NavLink>
      ))}

      {/* Nút cuối menu: mở khu quản trị, hoặc khóa lại khi đang mở */}
      <button
        type="button"
        onClick={isAdmin ? onLock : onAdminClick}
        className={`${itemClass} ring-1 ring-white/40 hover:bg-white/15`}
      >
        {isAdmin ? 'Khóa' : 'Admin'}
      </button>
    </nav>
  )
}
