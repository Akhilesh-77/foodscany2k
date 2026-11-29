import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Clock,
  Home,
  ReceiptText,
  ScanBarcode,
  Sparkles,
  Swords,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FoodScanLogo } from './Y2KDecor';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

export const AppLayout: React.FC = () => {
  const { t, toasts, dismissToast } = useApp();

  const primaryNav = [
    { to: '/', label: t.navHome, icon: Home, end: true },
    { to: '/scan', label: t.navScan, icon: ScanBarcode, end: false },
    { to: '/compare', label: t.navCompare, icon: Swords, end: false },
    { to: '/history', label: t.navHistory, icon: Clock, end: false },
    { to: '/profile', label: t.navProfile, icon: User, end: false },
  ];

  const secondaryNav = [
    { to: '/better-picks', label: t.navBetterPicks, icon: Sparkles },
    { to: '/receipt', label: t.navReceipt, icon: ReceiptText },
  ];

  return (
    <div className="min-h-screen y2k-mesh-bg text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Compact Sidebar */}
      <aside
        aria-label="Main navigation"
        className="hidden md:flex md:flex-col md:w-60 md:shrink-0 md:sticky md:top-0 md:h-screen border-r border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#131024]/85 backdrop-blur-md px-4 py-5 justify-between z-30"
      >
        <div className="space-y-6">
          <Link to="/" className="block px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-xl">
            <FoodScanLogo />
          </Link>

          <nav className="space-y-1">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-slate-800/80 hover:text-violet-800 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-1">
            <p className="px-3.5 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Tools
            </p>
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-violet-50 dark:hover:bg-slate-800/80 hover:text-violet-800 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
          <PWAInstallButton variant="sidebar" />
          <p className="px-1 text-xs text-slate-500 dark:text-slate-400">
            Sample catalog · Offline PWA
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header (strictly <= 52px to stay well below 15% sticky height cap) */}
      <header className="md:hidden sticky top-0 z-30 h-13 px-4 flex items-center justify-between gap-4 bg-white/88 dark:bg-[#131024]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <Link to="/" className="flex items-center">
          <FoodScanLogo />
        </Link>
        <Link
          to="/receipt"
          aria-label={t.receiptScanner}
          className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 whitespace-nowrap shrink-0"
        >
          <ReceiptText className="h-4 w-4" />
          <span>{t.navReceipt}</span>
        </Link>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation: Home | Scan | Compare | History | Profile */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 dark:bg-[#131024]/94 backdrop-blur-md border-t border-slate-200/85 dark:border-slate-800/85 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
                    isActive
                      ? 'text-violet-700 dark:text-violet-300 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex items-center justify-center rounded-xl px-3 py-1 transition-colors ${
                        isActive ? 'bg-violet-100 dark:bg-violet-950/80' : ''
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[10px] leading-tight mt-0.5 whitespace-nowrap">
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Toast Notification Stack */}
      <div
        aria-live="polite"
        className="fixed top-16 md:top-5 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg border backdrop-blur-md ${
              toast.tone === 'success'
                ? 'bg-slate-900 text-white border-violet-500/50 dark:bg-white dark:text-slate-900'
                : toast.tone === 'warning'
                ? 'bg-amber-600 text-white border-amber-500'
                : 'bg-white/95 text-slate-900 border-slate-200 dark:bg-slate-800 dark:text-white dark:border-slate-700'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <OfflineIndicator />
    </div>
  );
};
