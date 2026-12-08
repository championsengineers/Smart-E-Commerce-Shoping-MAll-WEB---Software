import { useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CategoryPage } from './components/CategoryPage';
import { CheckoutAndPayment } from './components/CheckoutAndPayment';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './components/HomePage';
import { InvoiceModal } from './components/InvoiceModal';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  AccountView,
  FeedbackView,
  OffersView,
  ParkingPublicView,
} from './components/PublicPages';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { MallProvider, useMall } from './context/MallContext';

function MallAppShell() {
  const { currentView, toastMessage } = useMall();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar onOpenAuth={() => setAuthModalOpen(true)} />

      {currentView === 'home' && <HomePage />}
      {currentView === 'category' && <CategoryPage />}
      {currentView === 'offers' && <OffersView />}
      {currentView === 'parking' && <ParkingPublicView />}
      {currentView === 'feedback' && <FeedbackView />}
      {currentView === 'account' && <AccountView onOpenAuth={() => setAuthModalOpen(true)} />}
      {currentView === 'checkout' && <CheckoutAndPayment />}
      {currentView === 'admin' && <AdminDashboard />}

      <CartDrawer />
      <ProductDetailModal />
      <InvoiceModal />
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-700 text-white text-xs font-semibold shadow-xl border border-slate-700">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MallProvider>
        <MallAppShell />
      </MallProvider>
    </ErrorBoundary>
  );
}
