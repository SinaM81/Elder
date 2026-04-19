import PropTypes from 'prop-types'
import { Link, useLocation } from 'react-router-dom'

export default function Layout({ children }) {
  return (
    <div className="font-vazir min-h-screen bg-[var(--color-background)]">
      <Header />
      <main className="min-h-[calc(100vh-160px)]">{children}</main>
      <Footer />
    </div>
  )
}

function Header() {
  const location = useLocation()

  const isActive = path => location.pathname === path

  return (
    <header className="bg-white shadow-sm border-b border-[var(--color-border)] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[var(--color-primary)] rounded-xl flex items-center justify-center">
            <span className="text-white text-2xl">🌿</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text)]">بهزیستی سالمندان</h1>
            <p className="text-sm text-[var(--color-text-light)]">همراه سلامت شما</p>
          </div>
        </div>

        <nav>
          <ul className="flex items-center gap-6 text-lg">
            <li>
              <Link
                to="/"
                className={`font-bold hover:opacity-80 transition-opacity ${
                  isActive('/') ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]'
                }`}
              >
                خانه
              </Link>
            </li>
            <li>
              <Link
                to="/mood"
                className={`transition-colors ${
                  isActive('/mood')
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-text)] hover:text-[var(--color-primary)]'
                }`}
              >
                ثبت حال روز
              </Link>
            </li>
            <li>
              <Link
                to="/tests"
                className={`transition-colors ${
                  isActive('/tests')
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-text)] hover:text-[var(--color-primary)]'
                }`}
              >
                تست‌های روانشناسی
              </Link>
            </li>
            <li>
              <Link
                to="/articles"
                className={`transition-colors ${
                  isActive('/articles')
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-text)] hover:text-[var(--color-primary)]'
                }`}
              >
                مقالات
              </Link>
            </li>
            <li>
              <Link
                to="/games"
                className={`transition-colors ${
                  isActive('/games')
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-text)] hover:text-[var(--color-primary)]'
                }`}
              >
                بازی‌ها
              </Link>
            </li>
          </ul>
        </nav>

        <Link to="/login" className="btn btn-primary">
          ورود / ثبت‌نام
        </Link>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="bg-[var(--color-text)] text-white mt-12">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-4">درباره ما</h3>
            <p className="text-gray-300 leading-relaxed">
              سامانه بهزیستی سالمندان با هدف ارتقای سلامت روان و کیفیت زندگی سالمندان عزیز طراحی شده
              است.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">دسترسی سریع</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/mood" className="text-gray-300 hover:text-white transition-colors">
                  ثبت حال روز
                </Link>
              </li>
              <li>
                <Link to="/tests" className="text-gray-300 hover:text-white transition-colors">
                  تست‌های روانشناسی
                </Link>
              </li>
              <li>
                <Link to="/articles" className="text-gray-300 hover:text-white transition-colors">
                  مقالات آموزشی
                </Link>
              </li>
              <li>
                <Link to="/games" className="text-gray-300 hover:text-white transition-colors">
                  بازی‌های ذهنی
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">تماس با ما</h3>
            <ul className="space-y-2 text-gray-300">
              <li>📞 خط مشاوره: ۱۴۸۰</li>
              <li>📧 ایمیل: info@elder-wellbeing.ir</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-600 mt-8 pt-4 text-center text-gray-400">
          <p>© ۱۴۰۵ سامانه بهزیستی سالمندان - تمامی حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  )
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
}
