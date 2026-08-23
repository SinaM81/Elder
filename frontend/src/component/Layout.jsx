import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useLocation } from 'react-router-dom'
import {
  Activity,
  ClipboardCheck,
  Gamepad2,
  House,
  Mail,
  MoreHorizontal,
  UserRound,
  X,
} from 'lucide-react'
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
  {
    title: 'جدول امتیازات',
    path: '/leaderboard',
  },
]

export default function Layout({ children }) {
  return (
    <div dir="rtl" className="font-vazir min-h-screen bg-[var(--color-background)] flex flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1 min-h-[calc(100vh-160px)] pb-20 lg:pb-0">{children}</main>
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
    <header className="bg-white/95 border-b border-[var(--color-border)] sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 md:h-24 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2 sm:gap-3 min-w-0"
            aria-label="صفحه اصلی"
          >
            <img
              src={`${process.env.PUBLIC_URL}/logo-site.png`}
              alt="Prove Mind"
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain shrink-0"
            />

            <span className="text-base sm:text-xl font-bold text-[var(--color-text)] truncate">
              Prove Mind
            </span>
          </Link>

          <div className="flex items-center gap-2 lg:hidden">
            {isUserLoading ? (
              <div className="h-11 w-11 animate-pulse rounded-xl bg-gray-100" />
            ) : user ? (
              <Link
                to="/profile"
                onClick={closeMenu}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary)] shadow-sm transition hover:bg-[var(--color-primary-light)] active:scale-95"
                aria-label={`مشاهده پروفایل ${user.display_name || 'کاربر'}`}
                title="پروفایل کاربر"
              >
                <UserRound className="h-5 w-5" strokeWidth={2.2} />
                {isProfileIncomplete && (
                  <span
                    className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-red-500"
                    aria-label="پروفایل ناقص است"
                  />
                )}
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-text)] shadow-sm transition hover:bg-gray-50 active:scale-95"
                aria-label="ورود یا ثبت‌نام"
                title="ورود یا ثبت‌نام"
              >
                <UserRound className="h-5 w-5" strokeWidth={2.2} />
              </Link>
            )}
          </div>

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
        </div>

        <div
          id="mobile-navigation"
          className={`lg:hidden fixed inset-x-3 bottom-20 z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-2xl transition-all duration-300 ease-in-out ${
            isMenuOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-4 opacity-0'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <span className="text-base font-bold text-[var(--color-text)]">سایر بخش‌ها</span>
            <button
              type="button"
              onClick={closeMenu}
              className="rounded-lg p-2 text-[var(--color-text-light)] hover:bg-gray-100"
              aria-label="بستن منوی بیشتر"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="pt-3" aria-label="سایر بخش‌های سایت">
            <ul className="space-y-2">
              {visibleNavItems
                .filter(item => !['/', '/mood', '/tests', '/games'].includes(item.path))
                .map(item => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={closeMenu}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium ${
                        isActive(item)
                          ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                          : 'text-[var(--color-text)] hover:bg-gray-50'
                      }`}
                    >
                      <span>{item.title}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          <div className="mt-3 border-t border-[var(--color-border)] pt-3">
            {isUserLoading ? (
              <div className="h-12 w-full rounded-xl bg-gray-100 animate-pulse" />
            ) : user ? (
              <Link
                to="/profile"
                onClick={closeMenu}
                className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] px-4 py-3 text-base font-bold text-[var(--color-text)] hover:bg-gray-50"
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
                className="btn btn-primary flex w-full items-center justify-center rounded-xl py-3 text-base"
              >
                ورود / ثبت‌نام
              </Link>
            )}
          </div>
        </div>

        <MobileBottomNav
          isMenuOpen={isMenuOpen}
          onMoreClick={() => setIsMenuOpen(previous => !previous)}
          isActive={isActive}
        />
      </div>
    </header>
  )
}

function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname, location.search])

  return null
}

function MobileBottomNav({ isMenuOpen, onMoreClick, isActive }) {
  const items = [
    { title: 'خانه', path: '/', Icon: House, exact: true },
    { title: 'بازی‌ها', path: '/games', Icon: Gamepad2 },
    { title: 'حال روز', path: '/mood', Icon: Activity },
    { title: 'تست‌ها', path: '/tests', Icon: ClipboardCheck },
  ]

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-white/95 px-2 pt-2 shadow-[0_-4px_18px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      aria-label="منوی پایین موبایل"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {items.map(({ title, path, Icon, exact }) => (
          <Link
            key={path}
            to={path}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition-colors ${
              isActive({ path, exact })
                ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-light)] hover:bg-gray-50'
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={2.2} />
            <span>{title}</span>
          </Link>
        ))}
        <button
          type="button"
          onClick={onMoreClick}
          className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition-colors ${
            isMenuOpen
              ? 'bg-[var(--color-primary-light)] text-[var(--color-primary)]'
              : 'text-[var(--color-text-light)] hover:bg-gray-50'
          }`}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          <MoreHorizontal className="h-5 w-5" strokeWidth={2.2} />
          <span>بیشتر</span>
        </button>
      </div>
    </nav>
  )
}

MobileBottomNav.propTypes = {
  isMenuOpen: PropTypes.bool.isRequired,
  onMoreClick: PropTypes.func.isRequired,
  isActive: PropTypes.func.isRequired,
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
