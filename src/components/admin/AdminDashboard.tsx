import { useState } from 'react';
import {
  BarChart3,
  Boxes,
  Calendar,
  Camera,
  Car,
  CreditCard,
  Database,
  FileSpreadsheet,
  FolderKanban,
  Gift,
  LayoutDashboard,
  MessageSquare,
  Package,
  Percent,
  QrCode,
  Receipt,
  Settings,
  ShoppingCart,
  TrendingUp,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import { useMall } from '../../context/MallContext';
import { ActiveUserRole } from '../../types/mall';
import {
  BillingPosView,
  CategoriesManagementView,
  InventoryManagementView,
  OrdersAndCustomersView,
  PaymentsAndUpiView,
  ProductsManagementView,
} from './CatalogAndOrdersViews';
import {
  BirthdayOffersView,
  CctvManagementView,
  FeedbackModerationView,
  OffersManagementView,
  ParkingManagementView,
  StaffManagementView,
  WebsiteSettingsView,
} from './OperationsAndSettingsViews';
import { ExpensesView, SalesAnalyticsView } from './SalesAndAnalyticsViews';

type AdminModuleId =
  | 'overview'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'today_sales'
  | 'monthly_sales'
  | 'annual_reports'
  | 'orders'
  | 'customers'
  | 'billing_pos'
  | 'payments'
  | 'phonepe_qr'
  | 'offers'
  | 'birthday_offers'
  | 'cctv'
  | 'parking'
  | 'feedback'
  | 'staff'
  | 'expenses'
  | 'analytics'
  | 'settings';

const MENU_ITEMS: { id: AdminModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'categories', label: 'Category Management', icon: FolderKanban },
  { id: 'inventory', label: 'Inventory Management', icon: Boxes },
  { id: 'today_sales', label: "Today's Sales", icon: TrendingUp },
  { id: 'monthly_sales', label: 'Monthly Sales', icon: Calendar },
  { id: 'annual_reports', label: 'Annual Reports', icon: FileSpreadsheet },
  { id: 'orders', label: 'Order Management', icon: ShoppingCart },
  { id: 'customers', label: 'Customer Management', icon: Users },
  { id: 'billing_pos', label: 'Billing and POS', icon: Receipt },
  { id: 'payments', label: 'Payment Management', icon: CreditCard },
  { id: 'phonepe_qr', label: 'PhonePe / UPI QR', icon: QrCode },
  { id: 'offers', label: 'Offers and Discounts', icon: Percent },
  { id: 'birthday_offers', label: 'Birthday Offers', icon: Gift },
  { id: 'cctv', label: 'CCTV Management', icon: Camera },
  { id: 'parking', label: 'Parking Management', icon: Car },
  { id: 'feedback', label: 'Customer Feedback', icon: MessageSquare },
  { id: 'staff', label: 'Staff Management', icon: UserCog },
  { id: 'expenses', label: 'Expense Management', icon: Wallet },
  { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

function canAccess(role: ActiveUserRole, moduleId: AdminModuleId): boolean {
  if (role === 'super_admin' || role === 'store_manager') return true;
  if (role === 'billing_staff') {
    return ['overview', 'billing_pos', 'orders', 'payments', 'phonepe_qr', 'customers'].includes(moduleId);
  }
  if (role === 'inventory_manager') {
    return ['overview', 'products', 'categories', 'inventory'].includes(moduleId);
  }
  if (role === 'sales_manager') {
    return ['overview', 'today_sales', 'monthly_sales', 'annual_reports', 'analytics', 'offers', 'birthday_offers', 'orders'].includes(moduleId);
  }
  if (role === 'security_staff') {
    return ['overview', 'cctv'].includes(moduleId);
  }
  if (role === 'parking_staff') {
    return ['overview', 'parking'].includes(moduleId);
  }
  if (role === 'customer_support') {
    return ['overview', 'feedback', 'orders', 'customers'].includes(moduleId);
  }
  return false;
}

export function AdminDashboard() {
  const {
    activeRole,
    isStaffUser,
    isDemoMode,
    firebaseUser,
    dataScopeFilter,
    setDataScopeFilter,
    seedDemoCatalogToFirestore,
    supabaseStatus,
    isSyncingSupabase,
    syncAllToSupabase,
    setCurrentView,
  } = useMall();

  const visibleMenu = MENU_ITEMS.filter((m) => canAccess(activeRole, m.id));
  const [activeModule, setActiveModule] = useState<AdminModuleId>(
    visibleMenu[0]?.id || 'overview'
  );

  if (!isStaffUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold">Staff Authorization Required</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          This operations console is protected by Role-Based Access Control. Sign in as an authorized staff member or select a Demo Staff role from the top bar.
        </p>
        <button
          onClick={() => setCurrentView('home')}
          className="px-5 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-xl"
        >
          Return to Storefront
        </button>
      </div>
    );
  }

  const currentModule = canAccess(activeRole, activeModule)
    ? activeModule
    : visibleMenu[0]?.id || 'overview';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1">
        <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-2">
          <p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Mall Operations
          </p>
          <p className="text-[11px] text-purple-700 dark:text-purple-400 capitalize font-semibold">
            {activeRole.replace('_', ' ')} {isDemoMode ? '(Sandbox)' : '(Live)'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
          {visibleMenu.map((item) => {
            const Icon = item.icon;
            const active = currentModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 w-full space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Mall Console /{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {MENU_ITEMS.find((m) => m.id === currentModule)?.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg text-xs">
              {(['all', 'live', 'demo'] as const).map((scope) => (
                <button
                  key={scope}
                  onClick={() => setDataScopeFilter(scope)}
                  className={`px-2.5 py-1 rounded font-medium capitalize ${
                    dataScopeFilter === scope
                      ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {scope === 'all' ? 'All Records' : scope === 'live' ? 'Live Only' : 'Demo Only'}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                if (supabaseStatus === 'connected') {
                  syncAllToSupabase();
                } else {
                  setActiveModule('settings');
                }
              }}
              disabled={isSyncingSupabase}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:border-emerald-600 flex items-center gap-1.5"
            >
              <Database
                className={`w-3.5 h-3.5 ${
                  supabaseStatus === 'connected' ? 'text-emerald-600' : 'text-orange-500'
                }`}
              />
              <span>
                {isSyncingSupabase
                  ? 'Syncing Supabase...'
                  : supabaseStatus === 'connected'
                    ? 'Sync to Supabase'
                    : supabaseStatus === 'schema_missing'
                      ? 'Supabase: Run SQL Setup'
                      : 'Supabase Setup'}
              </span>
            </button>

            {firebaseUser && !isDemoMode && (
              <button
                onClick={seedDemoCatalogToFirestore}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:border-blue-600 flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5 text-blue-700" />
                <span>Sync Firestore</span>
              </button>
            )}
          </div>
        </div>

        {(currentModule === 'overview' ||
          currentModule === 'today_sales' ||
          currentModule === 'monthly_sales' ||
          currentModule === 'annual_reports' ||
          currentModule === 'analytics') && (
          <SalesAnalyticsView mode={currentModule} />
        )}
        {currentModule === 'products' && <ProductsManagementView />}
        {currentModule === 'categories' && <CategoriesManagementView />}
        {currentModule === 'inventory' && <InventoryManagementView />}
        {currentModule === 'orders' && <OrdersAndCustomersView mode="orders" />}
        {currentModule === 'customers' && <OrdersAndCustomersView mode="customers" />}
        {currentModule === 'billing_pos' && <BillingPosView />}
        {(currentModule === 'payments' || currentModule === 'phonepe_qr') && (
          <PaymentsAndUpiView mode={currentModule} />
        )}
        {currentModule === 'offers' && <OffersManagementView />}
        {currentModule === 'birthday_offers' && <BirthdayOffersView />}
        {currentModule === 'cctv' && <CctvManagementView />}
        {currentModule === 'parking' && <ParkingManagementView />}
        {currentModule === 'feedback' && <FeedbackModerationView />}
        {currentModule === 'staff' && <StaffManagementView />}
        {currentModule === 'expenses' && <ExpensesView />}
        {currentModule === 'settings' && <WebsiteSettingsView />}
      </main>
    </div>
  );
}
