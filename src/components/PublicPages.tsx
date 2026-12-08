import React, { useMemo, useState } from 'react';
import {
  Bike,
  Car,
  CheckCircle2,
  Gift,
  Heart,
  Package,
  Receipt,
  Star,
  Tag,
} from 'lucide-react';
import { useMall } from '../context/MallContext';
import { Feedback } from '../types/mall';
import { formatINR } from '../utils/exportReports';
import { ProductCard } from './ProductCard';

export function OffersView() {
  const {
    offers,
    birthdayConfig,
    isBirthdayMonth,
    birthdayCouponEligible,
    setAppliedCoupon,
    setIsCartOpen,
    showToast,
  } = useMall();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Offers, Festival Sales & Coupons
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Apply any active promotional code directly to your shopping cart.
        </p>
      </div>

      {birthdayConfig.enabled && (
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-700 to-blue-700 text-white flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-200">
              <Gift className="w-4 h-4" />
              <span>Birthday Month Offer</span>
            </div>
            <h2 className="text-2xl font-bold">{birthdayConfig.greetingTitle}</h2>
            <p className="text-sm text-purple-100">{birthdayConfig.greetingMessage}</p>
            <p className="text-xs font-mono">
              Coupon: {birthdayConfig.couponCode} · Min. Purchase {formatINR(birthdayConfig.minPurchase)} ·{' '}
              {isBirthdayMonth ? 'Active for your account this month!' : 'Unlocks automatically during your DOB month'}
            </p>
          </div>
          {birthdayCouponEligible && (
            <button
              onClick={() => {
                setAppliedCoupon(birthdayConfig.couponCode);
                setIsCartOpen(true);
              }}
              className="px-5 py-2.5 bg-white text-purple-800 text-sm font-semibold rounded-xl"
            >
              Redeem {birthdayConfig.couponCode}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="uppercase font-semibold text-orange-600 dark:text-orange-400">
                  {offer.offerType.replace('_', ' ')}
                </span>
                <span>Valid till {offer.endDate}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {offer.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {offer.description}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {offer.discountPercent}% off · Up to {formatINR(offer.maxDiscount)} · Min. order {formatINR(offer.minPurchase)}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                <Tag className="w-4 h-4" />
                {offer.couponCode}
              </span>
              <button
                onClick={() => {
                  setAppliedCoupon(offer.couponCode);
                  showToast(`Applied ${offer.couponCode}`);
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800"
              >
                Use Coupon
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ParkingPublicView() {
  const { parkingSlots, serverIntegrations } = useMall();

  const stats = useMemo(() => {
    const fourW = parkingSlots.filter((s) => s.vehicleType === 'four_wheeler');
    const twoW = parkingSlots.filter((s) => s.vehicleType === 'two_wheeler');
    return {
      total: parkingSlots.length,
      available: parkingSlots.filter((s) => s.status === 'available').length,
      occupied: parkingSlots.filter((s) => s.status === 'occupied').length,
      reserved: parkingSlots.filter((s) => s.status === 'reserved').length,
      fourWOpen: fourW.filter((s) => s.status === 'available').length,
      twoWOpen: twoW.filter((s) => s.status === 'available').length,
    };
  }, [parkingSlots]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Live Mall Parking Availability
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Real-time bay availability across Four-Wheeler Level B1 and Two-Wheeler Level B2.
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {serverIntegrations.parkingSensorsConfigured
            ? 'Hardware Parking Sensors Connected'
            : 'Managed via Gate Staff Desk (Sensor gateway optional)'}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Total Spaces</p>
          <p className="text-2xl font-bold tabular-nums mt-1">{stats.total}</p>
        </div>
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <p className="text-xs text-emerald-700 dark:text-emerald-300">Available (Green)</p>
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
            {stats.available}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
          <p className="text-xs text-red-700 dark:text-red-300">Occupied (Red)</p>
          <p className="text-2xl font-bold text-red-700 dark:text-red-400 tabular-nums mt-1">
            {stats.occupied}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
          <p className="text-xs text-amber-700 dark:text-amber-300">Reserved (Yellow)</p>
          <p className="text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-1">
            {stats.reserved}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Open by Vehicle Type</p>
          <p className="text-sm font-bold tabular-nums mt-2">
            4W: {stats.fourWOpen} · 2W: {stats.twoWOpen}
          </p>
        </div>
      </div>

      {/* Visual Slot Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(['four_wheeler', 'two_wheeler'] as const).map((vType) => {
          const slots = parkingSlots.filter((s) => s.vehicleType === vType);
          return (
            <div
              key={vType}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  {vType === 'four_wheeler' ? (
                    <Car className="w-5 h-5 text-blue-700" />
                  ) : (
                    <Bike className="w-5 h-5 text-purple-700" />
                  )}
                  <span>
                    {vType === 'four_wheeler'
                      ? 'Four-Wheeler Zone (₹40/hr)'
                      : 'Two-Wheeler Zone (₹20/hr)'}
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {slots.map((slot) => {
                  const colorClasses =
                    slot.status === 'available'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-300'
                      : slot.status === 'occupied'
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-800 dark:text-red-300'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-800 dark:text-amber-300';
                  return (
                    <div
                      key={slot.id}
                      className={`p-3 rounded-xl border text-center ${colorClasses}`}
                    >
                      <p className="text-base font-bold font-mono">{slot.slotCode}</p>
                      <p className="text-[11px] font-semibold capitalize mt-0.5">
                        {slot.status}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FeedbackView() {
  const { feedbacks, submitFeedback, userProfile } = useMall();
  const [filterType, setFilterType] = useState<string>('all');
  const [feedbackType, setFeedbackType] = useState<Feedback['feedbackType']>('shopping');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const filtered = useMemo(
    () =>
      filterType === 'all'
        ? feedbacks
        : feedbacks.filter((f) => f.feedbackType === filterType),
    [feedbacks, filterType]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await submitFeedback({
      userName: userProfile?.fullName || 'Mall Visitor',
      feedbackType,
      rating,
      comment: comment.trim(),
    });
    setComment('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Customer Reviews & Feedback
          </h1>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="all">All Categories</option>
            <option value="product">Product Reviews</option>
            <option value="shopping">Shopping Experience</option>
            <option value="staff">Staff Service</option>
            <option value="cleanliness">Mall Cleanliness</option>
            <option value="parking">Parking</option>
            <option value="billing">Billing Experience</option>
            <option value="complaint">Suggestions & Complaints</option>
          </select>
        </div>

        <div className="space-y-4">
          {filtered.map((fb) => (
            <div
              key={fb.id}
              className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {fb.userName}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="capitalize text-slate-500">{fb.feedbackType}</span>
                  {fb.productName && (
                    <>
                      <span className="text-slate-400">·</span>
                      <span className="text-blue-700 dark:text-blue-400">{fb.productName}</span>
                    </>
                  )}
                </div>
                <span className="flex items-center gap-1 font-semibold text-orange-600 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                  {fb.rating}/5
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">{fb.comment}</p>
              {fb.adminReply && (
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-xs text-blue-900 dark:text-blue-200">
                  <span className="font-semibold">Mall Concierge Reply:</span> {fb.adminReply}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Share Your Mall Experience
        </h2>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Feedback Area
          </label>
          <select
            value={feedbackType}
            onChange={(e) => setFeedbackType(e.target.value as Feedback['feedbackType'])}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          >
            <option value="shopping">Shopping Experience</option>
            <option value="staff">Staff Service</option>
            <option value="cleanliness">Mall Cleanliness</option>
            <option value="parking">Parking Experience</option>
            <option value="billing">Billing & Checkout</option>
            <option value="complaint">Suggestion / Complaint</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Rating (1–5 Stars)
          </label>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Stars
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Your Comments
          </label>
          <textarea
            rows={4}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us what went well or how we can improve..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
        >
          Submit Feedback
        </button>
      </form>
    </div>
  );
}

export function AccountView({ onOpenAuth }: { onOpenAuth: () => void }) {
  const {
    firebaseUser,
    supabaseUser,
    isDemoMode,
    userProfile,
    saveUserProfile,
    isBirthdayMonth,
    birthdayConfig,
    orders,
    invoices,
    setActiveInvoice,
    wishlistIds,
    products,
    savedAddresses,
    addSavedAddress,
    setAppliedCoupon,
    setIsCartOpen,
  } = useMall();

  const [tab, setTab] = useState<'profile' | 'orders' | 'wishlist' | 'addresses'>('orders');
  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [dob, setDob] = useState(userProfile?.dob || '');
  const [gender, setGender] = useState(userProfile?.gender || '');
  const [address, setAddress] = useState(userProfile?.address || '');

  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrLine, setNewAddrLine] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('Bengaluru');
  const [newAddrPin, setNewAddrPin] = useState('');

  if (!firebaseUser && !supabaseUser && !isDemoMode) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Customer Account & Orders
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Sign in with Supabase, Google, or try the Demo Customer account to view orders, GST invoices, wishlist, and Birthday Month rewards.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-xl"
        >
          Sign In / Demo Preview
        </button>
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) => o.userId === userProfile?.uid || (isDemoMode && o.isDemoData)
  );
  const wishProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Welcome, {userProfile?.fullName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {userProfile?.email} · Loyalty Points: {userProfile?.loyaltyPoints || 0}
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
          {[
            { id: 'orders', label: 'Orders & Invoices', icon: Package },
            { id: 'wishlist', label: `Wishlist (${wishProducts.length})`, icon: Heart },
            { id: 'profile', label: 'Profile & DOB', icon: CheckCircle2 },
            { id: 'addresses', label: 'Addresses', icon: Receipt },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isBirthdayMonth && birthdayConfig.enabled && (
        <div className="p-5 rounded-xl bg-gradient-to-r from-purple-700 to-blue-700 text-white flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">{birthdayConfig.greetingTitle}</p>
            <p className="text-xs text-purple-100 mt-0.5">
              Enjoy {birthdayConfig.discountPercent}% off with code{' '}
              <span className="font-mono font-bold">{birthdayConfig.couponCode}</span> this month!
            </p>
          </div>
          <button
            onClick={() => {
              setAppliedCoupon(birthdayConfig.couponCode);
              setIsCartOpen(true);
            }}
            className="px-4 py-2 bg-white text-purple-800 text-xs font-semibold rounded-lg"
          >
            Apply to Cart
          </button>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            myOrders.map((ord) => {
              const inv = invoices.find((i) => i.id === ord.invoiceId);
              return (
                <div
                  key={ord.id}
                  className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                      <span className="font-mono">{ord.orderNumber}</span>
                      <span className="text-slate-400">·</span>
                      <span className="capitalize text-blue-700 dark:text-blue-400">
                        {ord.orderStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(ord.createdAt).toLocaleString('en-IN')} · {ord.paymentMethod} ({ord.paymentStatus}) ·{' '}
                      {ord.deliveryType === 'in_store_pickup' ? 'In-Store Pickup' : 'Home Delivery'}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {ord.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold tabular-nums">
                      {formatINR(ord.totalAmount)}
                    </span>
                    {inv && (
                      <button
                        onClick={() => setActiveInvoice(inv)}
                        className="px-3.5 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded-lg hover:border-blue-700"
                      >
                        View GST Invoice
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await saveUserProfile({ fullName, phone, dob, gender, address });
          }}
          className="max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold">Profile & Birthday Offer Registration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Full Name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Mobile Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Date of Birth (Birthday Coupon)</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Gender (Optional)</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Primary Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Your date of birth is protected under strict privacy rules and used solely to unlock authorized Birthday Month member discounts.
          </p>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            Save Profile
          </button>
        </form>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <p className="text-sm font-bold">{addr.label}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {addr.fullAddress}, {addr.city} - {addr.postalCode}
                </p>
                <p className="text-xs text-slate-500 mt-1">{addr.phone}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newAddrLine.trim()) return;
              await addSavedAddress({
                label: newAddrLabel,
                fullAddress: newAddrLine,
                city: newAddrCity,
                postalCode: newAddrPin,
                phone: phone || '+91 98450 00000',
                isDefault: false,
              });
              setNewAddrLine('');
              setNewAddrPin('');
            }}
            className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h3 className="text-base font-bold">Add Delivery Address</h3>
            <input
              value={newAddrLabel}
              onChange={(e) => setNewAddrLabel(e.target.value)}
              placeholder="Label (Home / Office)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <input
              required
              value={newAddrLine}
              onChange={(e) => setNewAddrLine(e.target.value)}
              placeholder="Street / Apartment"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={newAddrCity}
                onChange={(e) => setNewAddrCity(e.target.value)}
                placeholder="City"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={newAddrPin}
                onChange={(e) => setNewAddrPin(e.target.value)}
                placeholder="PIN Code"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg"
            >
              Save Address
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
