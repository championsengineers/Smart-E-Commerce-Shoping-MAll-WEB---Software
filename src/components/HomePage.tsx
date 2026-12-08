import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Car,
  Gift,
  Mail,
  MapPin,
  Phone,
  Shield,
  Star,
} from 'lucide-react';
import { HERO_MALL_IMAGE } from '../data/demoData';
import { useMall } from '../context/MallContext';
import { formatINR } from '../utils/exportReports';
import { ProductCard } from './ProductCard';

export function HomePage() {
  const {
    mallConfig,
    birthdayConfig,
    isBirthdayMonth,
    birthdayCouponEligible,
    categories,
    products,
    offers,
    feedbacks,
    parkingSlots,
    openCategoryPage,
    setCurrentView,
    setAppliedCoupon,
    setIsCartOpen,
    showToast,
  } = useMall();

  const [activeCollectionTab, setActiveCollectionTab] = useState<string>('deals');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const parkingSummary = useMemo(() => {
    const available = parkingSlots.filter((s) => s.status === 'available').length;
    const occupied = parkingSlots.filter((s) => s.status === 'occupied').length;
    const reserved = parkingSlots.filter((s) => s.status === 'reserved').length;
    return { total: parkingSlots.length, available, occupied, reserved };
  }, [parkingSlots]);

  const tabProducts = useMemo(() => {
    if (activeCollectionTab === 'deals') {
      return [...products].sort((a, b) => b.discountPercent - a.discountPercent).slice(0, 6);
    }
    if (activeCollectionTab === 'bestsellers') {
      return [...products].sort((a, b) => b.totalUnitsSold - a.totalUnitsSold).slice(0, 6);
    }
    return products.filter((p) => p.categoryId === activeCollectionTab).slice(0, 6);
  }, [products, activeCollectionTab]);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast(`Subscribed ${newsletterEmail} to SMART SHOPPING MALL dispatches`);
    setNewsletterEmail('');
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Promotional Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-slate-950 text-white"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-orange-400 mb-3">
                {mallConfig.tagline}
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-balance">
                {mallConfig.heroTitle}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                {mallConfig.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => openCategoryPage('mens-fashion')}
                  className="px-6 py-3 bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Departments</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentView('offers')}
                  className="px-5 py-3 border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-semibold rounded-xl transition-colors"
                >
                  View Active Deals
                </button>
              </div>
            </motion.div>

            <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[440px]">
              <img
                src={HERO_MALL_IMAGE}
                alt="SMART SHOPPING MALL grand sunlit atrium"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent lg:bg-gradient-to-r lg:from-slate-950/60 lg:via-transparent lg:to-transparent" />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Mall Status Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setCurrentView('parking')}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-blue-600 transition-colors"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">Live Parking Availability</p>
            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
              {parkingSummary.available} / {parkingSummary.total} Open
            </p>
          </button>
          <button
            onClick={() => setCurrentView('offers')}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-blue-600 transition-colors"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">Active Store Offers</p>
            <p className="text-lg font-bold text-orange-600 dark:text-orange-400 tabular-nums mt-1">
              {offers.filter((o) => o.active).length} Coupons Live
            </p>
          </button>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Free Express Delivery</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-1">
              Above {formatINR(mallConfig.freeDeliveryThreshold)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Mall Hours</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1.5 truncate">
              {mallConfig.openingHours}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (6 Mall Departments) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Shop by Department
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Six flagship retail wings with verified stock, online checkout, and in-store pickup.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories
            .filter((c) => c.active)
            .map((cat) => (
              <button
                key={cat.id}
                onClick={() => openCategoryPage(cat.id)}
                className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                  <img
                    src={cat.bannerImage}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-xl font-bold">{cat.name}</h3>
                    <p className="text-xs text-slate-200 mt-1 line-clamp-1">
                      {cat.subcategories.slice(0, 5).join(' · ')}
                    </p>
                  </div>
                </div>
              </button>
            ))}
        </div>
      </section>

      {/* 3. Curated Collections & Today's Best Deals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Featured Collections & Deals
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Switch between today’s deals, best-sellers, and individual mall departments.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl overflow-x-auto max-w-full">
            {[
              { id: 'deals', label: "Today's Deals" },
              { id: 'bestsellers', label: 'Best Sellers' },
              ...categories.map((c) => ({ id: c.id, label: c.name })),
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCollectionTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  activeCollectionTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tabProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {activeCollectionTab !== 'deals' && activeCollectionTab !== 'bestsellers' && (
          <div className="flex justify-center">
            <button
              onClick={() => openCategoryPage(activeCollectionTab)}
              className="px-5 py-2.5 text-sm font-semibold border border-slate-300 dark:border-slate-700 rounded-xl hover:border-blue-700 text-slate-800 dark:text-slate-200 transition-colors"
            >
              View Full Department Catalog
            </button>
          </div>
        )}
      </section>

      {/* 4. Birthday Month Offer & Festival Discounts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-8 bg-gradient-to-br from-purple-700 to-blue-800 text-white flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-200">
              <Gift className="w-4 h-4" />
              <span>Birthday Month Member Privilege</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold">
              {isBirthdayMonth ? birthdayConfig.greetingTitle : 'Celebrate Your Birthday Month'}
            </h3>
            <p className="text-sm text-purple-100 leading-relaxed">
              {birthdayConfig.greetingMessage}
            </p>
            <p className="text-sm font-mono bg-white/15 inline-block px-3 py-1.5 rounded-lg">
              Birthday Coupon: {birthdayConfig.couponCode} · {birthdayConfig.discountPercent}% Off
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {birthdayCouponEligible ? (
              <button
                onClick={() => {
                  setAppliedCoupon(birthdayConfig.couponCode);
                  setIsCartOpen(true);
                  showToast(`Applied ${birthdayConfig.couponCode} to your bag`);
                }}
                className="px-5 py-2.5 bg-white text-purple-800 text-sm font-semibold rounded-xl hover:bg-purple-50 transition-colors"
              >
                Apply {birthdayConfig.couponCode} Now
              </button>
            ) : (
              <button
                onClick={() => setCurrentView('account')}
                className="px-5 py-2.5 bg-white text-purple-800 text-sm font-semibold rounded-xl hover:bg-purple-50 transition-colors"
              >
                Add Date of Birth in Account
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              Festival & Daily Coupon Codes
            </h3>
            <div className="space-y-3">
              {offers.slice(0, 3).map((offer) => (
                <div
                  key={offer.id}
                  className="flex items-center justify-between gap-4 pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {offer.title} ({offer.discountPercent}% off)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Min. order {formatINR(offer.minPurchase)} · Max savings {formatINR(offer.maxDiscount)}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setAppliedCoupon(offer.couponCode);
                      showToast(`Coupon ${offer.couponCode} copied & ready for checkout`);
                    }}
                    className="px-3 py-1.5 text-xs font-mono font-bold border border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-400 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-950/30 shrink-0"
                  >
                    {offer.couponCode}
                  </button>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => setCurrentView('offers')}
            className="self-start text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
          >
            View All Deals & Loyalty Rewards
          </button>
        </div>
      </section>

      {/* 5. Mall Facilities (Parking & Security) + Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Mall Facilities & Live Status
          </h3>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Car className="w-4 h-4 text-blue-700" />
                  Smart Parking (2W & 4W)
                </span>
                <button
                  onClick={() => setCurrentView('parking')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Open Slot Map
                </button>
              </div>
              <div className="flex items-center gap-4 text-xs tabular-nums">
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {parkingSummary.available} Available
                </span>
                <span className="text-red-600 dark:text-red-400 font-semibold">
                  {parkingSummary.occupied} Occupied
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-semibold">
                  {parkingSummary.reserved} Reserved
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Shield className="w-4 h-4 text-purple-700" />
                <span>24×7 Authorized Security & Surveillance</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Protected entrances, basement ramps, billing counters, and corridors monitored by authorized mall security personnel.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Customer Feedback & Reviews
            </h3>
            <button
              onClick={() => setCurrentView('feedback')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
            >
              Share Feedback
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {feedbacks.slice(0, 4).map((fb) => (
              <div
                key={fb.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {fb.userName}
                  </span>
                  <span className="flex items-center gap-1 text-orange-600 font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                    {fb.rating}.0
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3">
                  {fb.comment}
                </p>
                <p className="text-[11px] text-slate-400 capitalize">
                  {fb.feedbackType} experience
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Newsletter & Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pt-12 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">
              {mallConfig.brandName}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
              <span>{mallConfig.address}</span>
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0 text-blue-700" />
              <span>{mallConfig.phone}</span>
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <Mail className="w-4 h-4 shrink-0 text-blue-700" />
              <span>{mallConfig.email} · GSTIN: {mallConfig.gstin}</span>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-900 dark:text-white text-sm mb-2">
              Departments
            </p>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => openCategoryPage(c.id)}
                className="block hover:text-blue-700 dark:hover:text-blue-400"
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Mall Dispatch & Seasonal Offers
            </p>
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
              >
                Subscribe
              </button>
            </form>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} {mallConfig.brandName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
