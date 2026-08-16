import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useLocation } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import authService from '../Services/authservice'

const NAV_ITEMS = [
  {
    title: 'خانه',
    path: '/',
    exact: true,
  },
  {
    title: 'ثبت حال روز',
    path: '/mood',
  },
  {
    title: 'تست‌های روانشناسی',
    path: '/tests',
  },
  {
    title: 'مقالات',
    path: '/articles',
  },
  {
    title: 'بازی‌ها',
    path: '/games',
  },
]

export default function Layout({ children }) {
  return (
    <div dir="rtl" className="font-vazir min-h-screen bg-[var(--color-background)] flex flex-col">
      <Header />
      <main className="flex-1 min-h-[calc(100vh-160px)]">{children}</main>
      <Footer />
    </div>
  )
}

function Header() {
  const location = useLocation()

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [isUserLoading, setIsUserLoading] = useState(true)

  const isProfileIncomplete = Boolean(
    user && (!user.has_health_profile || !user.has_emergency_contact)
  )

  const visibleNavItems = NAV_ITEMS

  useEffect(() => {
    let isMounted = true

    const loadCurrentUser = async () => {
      setIsUserLoading(true)

      if (!authService.isLoggedIn()) {
        if (isMounted) {
          setUser(null)
          setIsUserLoading(false)
        }
        return
      }

      try {
        const userData = await authService.getCurrentUser()
        if (isMounted) {
          setUser(userData)
        }
      } catch (error) {
        if (isMounted) {
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setIsUserLoading(false)
        }
      }
    }

    loadCurrentUser()

    return () => {
      isMounted = false
    }
  }, [])

  const isActive = item => {
    if (item.exact) {
      return location.pathname === item.path
    }

    return location.pathname.startsWith(item.path)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <header className="bg-white/95 backdrop-blur border-b border-[var(--color-border)] sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 md:h-24 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-3 min-w-0"
            aria-label="صفحه اصلی"
          >
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold text-[var(--color-text)] truncate">
                سامانه سلامت
              </h1>
              <p className="text-xs sm:text-sm text-[var(--color-text-light)] truncate">
                همراه شما
              </p>
            </div>
          </Link>

          <nav className="hidden lg:block" aria-label="منوی اصلی">
            <ul className="flex items-center gap-2 xl:gap-4 text-base xl:text-lg">
              {visibleNavItems.map(item => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`inline-flex items-center rounded-xl px-3 py-2 font-medium transition-colors ${
                      isActive(item)
                        ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                        : 'text-[var(--color-text)] hover:bg-gray-50 hover:text-[var(--color-primary)]'
                    }`}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {isUserLoading ? (
              <div className="h-11 w-32 rounded-xl bg-gray-100 animate-pulse" />
            ) : user ? (
              <Link
                to="/profile"
                className="inline-flex max-w-40 min-w-0 items-center rounded-xl px-3 py-2 text-base font-bold text-[var(--color-text)] hover:bg-gray-50 transition-colors"
              >
                <span className="truncate">{user.display_name || user.phone}</span>
                {isProfileIncomplete && (
                  <span className="mr-2 shrink-0 rounded-full bg-red-50 px-2 py-1 text-xs font-bold text-red-600">
                    ناقص
                  </span>
                )}
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary px-5 py-3 text-base whitespace-nowrap">
                ورود / ثبت‌نام
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen(previous => !previous)}
            className="lg:hidden relative inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[var(--color-border)] text-[var(--color-text)] bg-white hover:bg-gray-50 active:scale-95 transition-all duration-200"
            aria-label={isMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span className="relative w-6 h-5 flex flex-col justify-between">
              <span
                className={`block h-0.5 w-6 rounded-full bg-[var(--color-text)] transition-all duration-300 ${
                  isMenuOpen ? 'translate-y-[9px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-6 rounded-full bg-[var(--color-text)] transition-all duration-300 ${
                  isMenuOpen ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
                }`}
              />
              <span
                className={`block h-0.5 w-6 rounded-full bg-[var(--color-text)] transition-all duration-300 ${
                  isMenuOpen ? '-translate-y-[9px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>

        <div
          id="mobile-navigation"
          className={`lg:hidden grid transition-all duration-300 ease-in-out ${
            isMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`border-t border-[var(--color-border)] py-4 transition-all duration-300 ease-in-out ${
                isMenuOpen ? 'translate-y-0 scale-100' : '-translate-y-3 scale-[0.98]'
              }`}
            >
              <nav aria-label="منوی موبایل">
                <ul className="space-y-2">
                  {visibleNavItems.map((item, index) => (
                    <li
                      key={item.path}
                      className={`transition-all duration-300 ease-out ${
                        isMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                      }`}
                      style={{
                        transitionDelay: isMenuOpen ? `${index * 60}ms` : '0ms',
                      }}
                    >
                      <Link
                        to={item.path}
                        onClick={closeMenu}
                        className={`flex items-center justify-between rounded-xl px-4 py-3 text-base sm:text-lg font-medium transition-all duration-200 ${
                          isActive(item)
                            ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)] shadow-sm'
                            : 'text-[var(--color-text)] hover:bg-gray-50'
                        }`}
                      >
                        <span>{item.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div
                className={`mt-4 pt-4 border-t border-[var(--color-border)] transition-all duration-300 ease-out ${
                  isMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                }`}
                style={{
                  transitionDelay: isMenuOpen ? `${NAV_ITEMS.length * 60}ms` : '0ms',
                }}
              >
                {isUserLoading ? (
                  <div className="h-14 w-full rounded-xl bg-gray-100 animate-pulse" />
                ) : user ? (
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 text-base sm:text-lg font-bold text-[var(--color-text)] hover:bg-gray-50 transition-colors"
                  >
                    <span className="truncate">{user.display_name || user.phone}</span>
                    {isProfileIncomplete && (
                      <span className="shrink-0 rounded-full bg-red-50 px-2 py-1 text-xs font-bold text-red-600">
                        ناقص
                      </span>
                    )}
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="btn btn-primary w-full py-3.5 text-base sm:text-lg rounded-xl flex items-center justify-center transition-transform duration-200 active:scale-95"
                  >
                    ورود / ثبت‌نام
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="bg-[var(--color-text)] text-white mt-10 sm:mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          <div>
            <h3 className="text-lg sm:text-xl font-bold mb-4">درباره ما</h3>
            <p className="text-gray-300 leading-8 text-sm sm:text-base">
              این سامانه با هدف ارتقای سلامت روان و کیفیت زندگی طراحی شده است.
            </p>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-bold mb-4">دسترسی سریع</h3>
            <ul className="space-y-3 text-sm sm:text-base">
              <li>
                <Link
                  to="/mood"
                  className="inline-flex text-gray-300 hover:text-white transition-colors"
                >
                  ثبت حال روز
                </Link>
              </li>
              <li>
                <Link
                  to="/tests"
                  className="inline-flex text-gray-300 hover:text-white transition-colors"
                >
                  تست‌های روانشناسی
                </Link>
              </li>
              <li>
                <Link
                  to="/articles"
                  className="inline-flex text-gray-300 hover:text-white transition-colors"
                >
                  مقالات آموزشی
                </Link>
              </li>
              <li>
                <Link
                  to="/games"
                  className="inline-flex text-gray-300 hover:text-white transition-colors"
                >
                  بازی‌های ذهنی
                </Link>
              </li>
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="text-lg sm:text-xl font-bold mb-4">تماس با ما</h3>
            <ul className="space-y-3 text-gray-300 text-sm sm:text-base leading-8">
              <li className="inline-flex items-center gap-2 break-all sm:break-normal">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>ایمیل: info@elder-wellbeing.ir</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-600 mt-8 pt-5 text-center text-gray-400 text-xs sm:text-sm leading-7">
          <p>© ۱۴۰۵ - تمامی حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  )
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
}
