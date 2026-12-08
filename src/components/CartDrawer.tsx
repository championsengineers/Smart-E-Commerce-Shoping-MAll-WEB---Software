import { useMemo, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useMall } from '../context/MallContext';
import { formatINR } from '../utils/exportReports';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    setAppliedCoupon,
    offers,
    birthdayConfig,
    birthdayCouponEligible,
    mallConfig,
    setCurrentView,
    showToast,
  } = useMall();

  const [couponInput, setCouponInput] = useState(appliedCoupon);

  const summary = useMemo(() => {
    const subtotal = cart.reduce(
      (sum, item) => sum + item.product.discountPrice * item.quantity,
      0
    );
    const code = appliedCoupon.trim().toUpperCase();
    let discountAmount = 0;

    if (code) {
      if (
        birthdayConfig.enabled &&
        code === birthdayConfig.couponCode.toUpperCase() &&
        birthdayCouponEligible &&
        subtotal >= birthdayConfig.minPurchase
      ) {
        discountAmount = Math.round((subtotal * birthdayConfig.discountPercent) / 100);
      } else {
        const offer = offers.find(
          (o) => o.active && o.couponCode.toUpperCase() === code
        );
        if (offer && subtotal >= offer.minPurchase) {
          discountAmount = Math.min(
            offer.maxDiscount,
            Math.round((subtotal * offer.discountPercent) / 100)
          );
        }
      }
    }

    const taxable = Math.max(0, subtotal - discountAmount);
    const gstAmount = Math.round((taxable * mallConfig.gstRatePercent) / 100);
    const deliveryCharge =
      taxable === 0 || taxable >= mallConfig.freeDeliveryThreshold
        ? 0
        : mallConfig.deliveryCharge;
    const total = taxable + gstAmount + deliveryCharge;

    return { subtotal, discountAmount, gstAmount, deliveryCharge, total };
  }, [cart, appliedCoupon, birthdayConfig, birthdayCouponEligible, offers, mallConfig]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon('');
      return;
    }
    if (
      birthdayConfig.enabled &&
      code === birthdayConfig.couponCode.toUpperCase()
    ) {
      if (!birthdayCouponEligible) {
        showToast('Birthday coupon is only active during your registered birthday month.');
        return;
      }
      setAppliedCoupon(code);
      showToast(`Birthday coupon ${code} applied (${birthdayConfig.discountPercent}% off)`);
      return;
    }
    const found = offers.find(
      (o) => o.active && o.couponCode.toUpperCase() === code
    );
    if (!found) {
      showToast('Invalid or expired coupon code');
      return;
    }
    if (summary.subtotal < found.minPurchase) {
      showToast(`Minimum purchase of ${formatINR(found.minPurchase)} required for ${code}`);
      return;
    }
    setAppliedCoupon(code);
    showToast(`Coupon ${code} applied`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full flex flex-col border-l border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Your shopping bag is empty
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                Explore Men’s & Women’s Fashion, Fresh Groceries, Footwear, Home Decor, and Beauty.
              </p>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800"
              >
                <img
                  src={product.images[0]}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                      {product.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(product.id)}
                      aria-label="Remove item"
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {product.brand} · {formatINR(product.discountPrice)} each
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg">
                      <button
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatINR(product.discountPrice * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-4">
            {birthdayCouponEligible && (
              <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 flex items-center justify-between gap-2">
                <div className="text-xs">
                  <p className="font-semibold text-purple-900 dark:text-purple-200">
                    {birthdayConfig.greetingTitle} ({birthdayConfig.discountPercent}% off)
                  </p>
                  <p className="text-purple-700 dark:text-purple-300">
                    Code: {birthdayConfig.couponCode}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCouponInput(birthdayConfig.couponCode);
                    setAppliedCoupon(birthdayConfig.couponCode);
                  }}
                  className="px-2.5 py-1 text-xs font-semibold bg-purple-700 text-white rounded-md hover:bg-purple-800"
                >
                  Apply
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Coupon code (e.g. DAILY10)"
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
              />
              <button
                onClick={handleApplyCoupon}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-slate-800 text-white rounded-lg hover:opacity-90"
              >
                Apply
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {formatINR(summary.subtotal)}
                </span>
              </div>
              {summary.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span className="tabular-nums font-semibold">
                    -{formatINR(summary.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated GST ({mallConfig.gstRatePercent}%)</span>
                <span className="tabular-nums">{formatINR(summary.gstAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {summary.deliveryCharge === 0 ? 'Free' : formatINR(summary.deliveryCharge)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-slate-900 dark:text-white">
                <span>Payable Total</span>
                <span className="tabular-nums">{formatINR(summary.total)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                setCurrentView('checkout');
              }}
              className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
