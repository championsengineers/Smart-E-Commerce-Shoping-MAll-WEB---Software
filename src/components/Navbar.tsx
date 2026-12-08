import { useMemo, useState } from 'react';
import {
  Bell,
  Heart,
  LogIn,
  LogOut,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { DEMO_ACCOUNT_PRESETS } from '../data/demoData';
import { useMall } from '../context/MallContext';
import { formatINR } from '../utils/exportReports';

export function Navbar({ onOpenAuth }: { onOpenAuth: () => void }) {
  const {
    mallConfig,
    darkMode,
    toggleDarkMode,
    currentView,
    setCurrentView,
    openCategoryPage,
    products,
    setSelectedProduct,
    cart,
    setIsCartOpen,
    wishlistIds,
    activeRole,
    isStaffUser,
    isDemoMode,
    demoPreset,
    userProfile,
    firebaseUser,
    supabaseUser,
    signOutAll,
    switchDemoPreset,
    exitDemoMode,
    notifications,
    markNotificationRead,
  } = useMall();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const unreadNotifs = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.barcode.includes(q)
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  return (
    <div className="no-print sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      {!bannerDismissed && (
        <div className="bg-blue-700 text-white text-xs py-1.5 px-4 flex items-center justify-between gap-4">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
            <p className="truncate font-medium">{mallConfig.announcementText}</p>
            <button
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-0.5 hover:bg-blue-600 rounded transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Primary 3-Zone Top Bar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          onClick={() => setCurrentView('home')}
          className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 text-left"
        >
          {mallConfig.brandName}
        </button>

        {/* Zone 2: 4-5 concise nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            onClick={() => openCategoryPage('mens-fashion')}
            className={`hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'category' ? 'text-blue-700 dark:text-blue-400' : ''
            }`}
          >
            Departments
          </button>
          <button
            onClick={() => setCurrentView('offers')}
            className={`hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'offers' ? 'text-blue-700 dark:text-blue-400' : ''
            }`}
          >
            Offers
          </button>
          <button
            onClick={() => setCurrentView('parking')}
            className={`hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'parking' ? 'text-blue-700 dark:text-blue-400' : ''
            }`}
          >
            Parking
          </button>
          <button
            onClick={() => setCurrentView('feedback')}
            className={`hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'feedback' ? 'text-blue-700 dark:text-blue-400' : ''
            }`}
          >
            Reviews
          </button>
          {isStaffUser && (
            <button
              onClick={() => setCurrentView('admin')}
              className={`hover:text-purple-700 dark:hover:text-purple-400 transition-colors whitespace-nowrap shrink-0 ${
                currentView === 'admin' ? 'text-purple-700 dark:text-purple-400 font-semibold' : ''
              }`}
            >
              Mall Console
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {firebaseUser || supabaseUser || isDemoMode ? (
            <button
              onClick={() => setCurrentView(isStaffUser ? 'admin' : 'account')}
              className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
            >
              <User className="w-3.5 h-3.5" />
              <span className="max-w-[140px] truncate">
                {userProfile?.fullName || demoPreset?.name || 'Account'}
              </span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Secondary Storefront Utility Bar: Search, Cart, Wishlist, Notifications, Theme & Role Preview */}
      <div className="border-t border-slate-100 dark:border-slate-900 bg-slate-50/70 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Search Input with Live Product Suggestions */}
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => window.setTimeout(() => setSearchOpen(false), 180)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search blazers, sarees, olive oil, sneakers, barcodes..."
              className="w-full pl-9 pr-4 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {searchOpen && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg overflow-hidden z-50">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    onMouseDown={() => {
                      setSelectedProduct(item);
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.brand} · {item.subcategory}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-blue-700 dark:text-blue-400 tabular-nums shrink-0">
                      {formatINR(item.discountPrice)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Quick Nav Links */}
          <div className="flex lg:hidden items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300 overflow-x-auto">
            <button onClick={() => openCategoryPage('mens-fashion')} className="whitespace-nowrap">
              Departments
            </button>
            <button onClick={() => setCurrentView('offers')} className="whitespace-nowrap">
              Offers
            </button>
            <button onClick={() => setCurrentView('parking')} className="whitespace-nowrap">
              Parking
            </button>
            {isStaffUser && (
              <button onClick={() => setCurrentView('admin')} className="whitespace-nowrap text-purple-700 dark:text-purple-400 font-semibold">
                Console
              </button>
            )}
          </div>

          {/* Utility Icons & Demo Role Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <button
                onClick={() => setDemoMenuOpen((o) => !o)}
                className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-slate-700 dark:text-slate-200 hover:border-purple-500 transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>
                  {isDemoMode
                    ? `Sandbox: ${activeRole.replace('_', ' ')}`
                    : `Role: ${activeRole.replace('_', ' ')}`}
                </span>
              </button>
              {demoMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-2 z-50">
                  <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Demo Sandbox Accounts
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Isolated preview modes separate from live Firebase records
                    </p>
                  </div>
                  {DEMO_ACCOUNT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => {
                        switchDemoPreset(preset.id);
                        setDemoMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${
                        demoPreset?.id === preset.id
                          ? 'bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <p className="font-semibold">{preset.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        {preset.description}
                      </p>
                    </button>
                  ))}
                  {isDemoMode && (
                    <button
                      onClick={() => {
                        exitDemoMode();
                        setDemoMenuOpen(false);
                      }}
                      className="w-full mt-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg text-left"
                    >
                      Exit Sandbox Mode
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setCurrentView('account')}
              title="Wishlist"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-blue-700 transition-colors relative"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-purple-600 text-white rounded-full flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              title="Shopping Cart"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-blue-700 transition-colors relative"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-orange-600 text-white rounded-full flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                title="Notifications"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-blue-700 transition-colors relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-blue-700 text-white rounded-full flex items-center justify-center tabular-nums">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Notifications ({unreadNotifs} unread)
                    </span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left py-2.5 px-1 transition-colors ${
                          n.read ? 'opacity-65' : 'bg-blue-50/40 dark:bg-blue-950/20'
                        }`}
                      >
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {n.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {n.message}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={toggleDarkMode}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-blue-700 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {(firebaseUser || supabaseUser || isDemoMode) && (
              <button
                onClick={signOutAll}
                title="Sign Out"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
