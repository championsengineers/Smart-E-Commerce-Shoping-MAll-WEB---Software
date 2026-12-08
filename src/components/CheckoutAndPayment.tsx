import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
} from 'lucide-react';
import { useMall } from '../context/MallContext';
import { PaymentMethodType } from '../types/mall';
import { formatINR } from '../utils/exportReports';

const PAYMENT_METHODS: { id: PaymentMethodType; label: string; group: 'upi' | 'card' | 'cash' }[] = [
  { id: 'PhonePe', label: 'PhonePe UPI / QR', group: 'upi' },
  { id: 'UPI', label: 'Any UPI App (BHIM / QR)', group: 'upi' },
  { id: 'Google Pay', label: 'Google Pay', group: 'upi' },
  { id: 'Paytm', label: 'Paytm UPI', group: 'upi' },
  { id: 'Debit Card', label: 'Debit Card', group: 'card' },
  { id: 'Credit Card', label: 'Credit Card', group: 'card' },
  { id: 'Cash on Delivery', label: 'Cash on Delivery (COD)', group: 'cash' },
  { id: 'Cash at Store', label: 'Cash at Store Counter', group: 'cash' },
];

export function CheckoutAndPayment() {
  const {
    cart,
    appliedCoupon,
    offers,
    birthdayConfig,
    birthdayCouponEligible,
    mallConfig,
    paymentConfig,
    userProfile,
    savedAddresses,
    placeOrder,
    setCurrentView,
    showToast,
  } = useMall();

  const [customerName, setCustomerName] = useState(userProfile?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '+91 98450 00000');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || '');
  const [deliveryType, setDeliveryType] = useState<'home_delivery' | 'in_store_pickup'>('home_delivery');
  const [shippingAddress, setShippingAddress] = useState(
    savedAddresses[0]?.fullAddress
      ? `${savedAddresses[0].fullAddress}, ${savedAddresses[0].city} ${savedAddresses[0].postalCode}`
      : ''
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('PhonePe');
  const [cardLast4, setCardLast4] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [upiSession, setUpiSession] = useState<{
    sessionId: string;
    transactionRef: string;
    upiUri: string;
    sessionSignature: string;
    phonepeConfigured: boolean;
    mode: string;
    amount: number;
  } | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + i.product.discountPrice * i.quantity, 0);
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
        const offer = offers.find((o) => o.active && o.couponCode.toUpperCase() === code);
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
      deliveryType === 'in_store_pickup' || taxable >= mallConfig.freeDeliveryThreshold
        ? 0
        : mallConfig.deliveryCharge;
    const total = taxable + gstAmount + deliveryCharge;
    return { subtotal, discountAmount, gstAmount, deliveryCharge, total };
  }, [cart, appliedCoupon, birthdayConfig, birthdayCouponEligible, offers, mallConfig, deliveryType]);

  const isUpiMethod = ['PhonePe', 'UPI', 'Google Pay', 'Paytm'].includes(paymentMethod);

  const handleInitiateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      showToast('Please enter customer name and mobile number');
      return;
    }
    if (deliveryType === 'home_delivery' && !shippingAddress.trim()) {
      showToast('Please enter a delivery address');
      return;
    }

    if (isUpiMethod) {
      setSubmitting(true);
      try {
        const res = await fetch('/api/payments/upi/create-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: `ORD-${Date.now()}`,
            amount: totals.total,
            merchantUpiId: paymentConfig.merchantUpiId,
            merchantName: paymentConfig.merchantName,
            method: paymentMethod,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to initiate UPI session');
        setUpiSession(data);
        setVerifyStatus(null);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to start payment session');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const isCard = paymentMethod === 'Debit Card' || paymentMethod === 'Credit Card';
      await placeOrder({
        customerName,
        customerPhone,
        customerEmail,
        deliveryType,
        shippingAddress,
        paymentMethod,
        transactionId: isCard ? `CARD-${cardLast4 || 'AUTH'}-${Date.now()}` : `CASH-${Date.now()}`,
        paymentVerified: isCard,
      });
      setCurrentView('account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyUpiPayment = async (simulateSandboxResult?: 'success' | 'failed') => {
    if (!upiSession) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/payments/upi/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: upiSession.sessionId,
          sessionSignature: upiSession.sessionSignature,
          simulateSandboxResult,
        }),
      });
      const data = await res.json();
      if (data.verified) {
        await placeOrder({
          customerName,
          customerPhone,
          customerEmail,
          deliveryType,
          shippingAddress,
          paymentMethod,
          transactionId: data.transactionRef,
          paymentVerified: true,
        });
        setUpiSession(null);
        setCurrentView('account');
      } else {
        setVerifyStatus(
          data.message ||
            (data.status === 'failed'
              ? 'Payment verification returned FAILED. Order was not confirmed.'
              : 'Payment still pending verification on provider API.')
        );
      }
    } catch {
      setVerifyStatus('Unable to reach server verification endpoint.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          No items in your checkout bag
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 mb-6">
          Add products to your cart before proceeding to checkout.
        </p>
        <button
          onClick={() => setCurrentView('home')}
          className="px-5 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-lg"
        >
          Return to Storefront
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => setCurrentView('home')}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-700"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Shopping</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form */}
        <form onSubmit={handleInitiateOrder} className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Customer & Fulfillment Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Mobile Number
                </label>
                <input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Email Address (for GST Invoice)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeliveryType('home_delivery')}
                className={`p-3.5 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                  deliveryType === 'home_delivery'
                    ? 'border-blue-700 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <Truck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Home Delivery
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Free above {formatINR(mallConfig.freeDeliveryThreshold)}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('in_store_pickup')}
                className={`p-3.5 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                  deliveryType === 'in_store_pickup'
                    ? 'border-blue-700 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <Store className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    In-Store Pickup
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ready at Ground Atrium Desk
                  </p>
                </div>
              </button>
            </div>

            {deliveryType === 'home_delivery' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat no, Street, City, PIN Code"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => {
                    setPaymentMethod(pm.id);
                    setUpiSession(null);
                  }}
                  className={`px-3.5 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors flex items-center gap-2.5 ${
                    paymentMethod === pm.id
                      ? 'border-blue-700 bg-blue-50/60 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {pm.group === 'upi' ? (
                    <Smartphone className="w-4 h-4 text-purple-600 shrink-0" />
                  ) : (
                    <CreditCard className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                  <span className="truncate">{pm.label}</span>
                </button>
              ))}
            </div>

            {(paymentMethod === 'Debit Card' || paymentMethod === 'Credit Card') && (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Test Card Authorization (No raw card secrets stored)
                </p>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Last 4 digits (e.g. 4242)"
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                  className="w-48 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {isUpiMethod
                ? `Generate ${paymentMethod} QR & Pay ${formatINR(totals.total)}`
                : `Confirm Order · ${formatINR(totals.total)}`}
            </button>
          </div>
        </form>

        {/* Right: Order Summary & PhonePe / UPI QR Verification Box */}
        <div className="lg:col-span-5 space-y-6">
          {upiSession && (
            <div className="bg-white dark:bg-slate-900 border-2 border-purple-600 rounded-xl p-6 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {paymentMethod} Verified QR Checkout
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ref: <span className="font-mono">{upiSession.transactionRef}</span>
                  </p>
                </div>
                <span className="text-lg font-bold text-purple-700 dark:text-purple-400 tabular-nums">
                  {formatINR(upiSession.amount)}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-5 bg-white rounded-xl border border-slate-200">
                <QRCodeSVG value={upiSession.upiUri} size={184} includeMargin />
                <p className="mt-2 text-xs font-mono text-slate-700">
                  Merchant UPI: {paymentConfig.merchantUpiId}
                </p>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>1. Open PhonePe, Google Pay, Paytm, or any BHIM UPI app.</p>
                <p>2. Scan the QR code above and verify payee &quot;{paymentConfig.merchantName}&quot;.</p>
                <p>3. Confirm payment — order updates only after server-side API verification.</p>
              </div>

              {!upiSession.phonepeConfigured && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">PhonePe Live Credentials Not Configured</p>
                    <p className="mt-0.5">
                      Server env keys (`PHONEPE_MERCHANT_ID`, `PHONEPE_SALT_KEY`) are not set. Test server verification using the Sandbox Verifier below.
                    </p>
                  </div>
                </div>
              )}

              {verifyStatus && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {verifyStatus}
                </p>
              )}

              <div className="flex flex-col gap-2">
                {upiSession.phonepeConfigured ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleVerifyUpiPayment()}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Payment Status with PhonePe Server</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleVerifyUpiPayment('success')}
                      className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Sandbox: Verify Paid</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleVerifyUpiPayment('failed')}
                      className="py-2.5 px-3 border border-red-300 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-lg"
                    >
                      Sandbox: Simulate Fail
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Order Summary ({cart.length} items)
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
              {cart.map(({ product, quantity }) => (
                <div key={product.id} className="py-2.5 flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">Qty: {quantity}</p>
                  </div>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatINR(product.discountPrice * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(totals.subtotal)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="tabular-nums">-{formatINR(totals.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>GST ({mallConfig.gstRatePercent}%)</span>
                <span className="tabular-nums">{formatINR(totals.gstAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {totals.deliveryCharge === 0 ? 'Free' : formatINR(totals.deliveryCharge)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-lg font-bold text-slate-900 dark:text-white">
                <span>Final Payable</span>
                <span className="tabular-nums">{formatINR(totals.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
