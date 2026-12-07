import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { supabaseConfigured } from './lib/supabase'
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
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-brand-blue text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <img src="/logo.png" alt="Zang In 3D" className="h-14 w-auto" />
          <NavMenu />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {!supabaseConfigured && (
          <div className="mb-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Chưa cấu hình Supabase. Sao chép <code>.env.example</code> thành <code>.env.local</code> và điền URL cùng khóa anon.
          </div>
        )}

        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/cong-viec" element={<TasksPage />} />
          <Route path="/view" element={<ViewPage />} />
          <Route path="/kho" element={<FilamentPage />} />
          <Route path="/may-in" element={<PrintersPage />} />
          <Route path="/san-pham" element={<ProductsPage />} />
          <Route path="/danh-muc" element={<CategoriesPage />} />
          <Route path="/may-tinh" element={<CalculatorPage />} />
          <Route path="/san-pham/:id" element={<ProductDetailPage />} />
          <Route path="/thu-chi" element={<TransactionsPage />} />
          <Route path="/khach-hang" element={<CustomersPage />} />
          <Route path="/catalog" element={<PlaceholderPage title="Catalog sản phẩm" />} />
          <Route path="*" element={<PlaceholderPage title="Không tìm thấy trang" />} />
        </Routes>
      </main>

      <Footer />

      <Mascot />
    </div>
  )
}

type Indicator = { top: number; left: number; width: number; height: number }

// Thanh menu có một viên trắng trượt đến mục đang chọn. Viên trắng bật nhẹ khi đến nơi.
// Vị trí đo theo mục đang chọn, nên vẫn đúng khi menu xuống dòng trên điện thoại.
function NavMenu() {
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
  }, [pathname])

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

      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `relative z-10 shrink-0 rounded-md px-2.5 py-1.5 text-sm transition-[color,background-color,transform] duration-200 active:scale-95 motion-reduce:transition-none md:px-3 ${
              isActive ? 'font-semibold text-brand-blue' : 'hover:bg-white/15'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
