import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Heart, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { useMall } from '../context/MallContext';
import { formatINR } from '../utils/exportReports';

export function ProductDetailModal() {
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    setIsCartOpen,
    toggleWishlist,
    wishlistIds,
    feedbacks,
    submitFeedback,
    userProfile,
  } = useMall();

  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const productReviews = useMemo(
    () =>
      selectedProduct
        ? feedbacks.filter((f) => f.productId === selectedProduct.id)
        : [],
    [feedbacks, selectedProduct]
  );

  if (!selectedProduct) return null;

  const isWishlisted = wishlistIds.includes(selectedProduct.id);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    await submitFeedback({
      userName: userProfile?.fullName || 'Verified Shopper',
      feedbackType: 'product',
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      rating: reviewRating,
      comment: reviewText.trim(),
    });
    setReviewText('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {selectedProduct.brand} · {selectedProduct.subcategory} · Barcode {selectedProduct.barcode}
          </div>
          <button
            onClick={() => setSelectedProduct(null)}
            aria-label="Close product details"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left: Product Image & Barcode QR */}
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800">
              <img
                src={selectedProduct.images[0]}
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  In-Store Barcode & QR
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                  SKU: {selectedProduct.id}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  EAN: {selectedProduct.barcode}
                </p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-slate-200">
                <QRCodeSVG value={`SSM:${selectedProduct.id}:${selectedProduct.barcode}`} size={56} />
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                {selectedProduct.name}
              </h2>
              <div className="mt-2 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1 text-slate-900 dark:text-slate-100 font-medium tabular-nums">
                  <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                  {selectedProduct.rating.toFixed(1)}
                </span>
                <span>({productReviews.length + selectedProduct.reviewCount} reviews)</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {selectedProduct.inStock ? `${selectedProduct.quantity} units available` : 'Out of Stock'}
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-slate-900 dark:text-white">
                {formatINR(selectedProduct.discountPrice)}
              </span>
              {selectedProduct.originalPrice > selectedProduct.discountPrice && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatINR(selectedProduct.originalPrice)}
                  </span>
                  <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                    Save {selectedProduct.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedProduct.description}
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-200 dark:border-slate-800 py-3">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Brand:</span>{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedProduct.brand}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Size / Spec:</span>{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedProduct.size}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Color:</span>{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedProduct.color}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Sold:</span>{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {selectedProduct.totalUnitsSold} units
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(selectedProduct.quantity || 1, q + 1))}
                  className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={!selectedProduct.inStock || selectedProduct.quantity <= 0}
                onClick={() => {
                  addToCart(selectedProduct, qty);
                  setSelectedProduct(null);
                  setIsCartOpen(true);
                }}
                className="flex-1 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={() => toggleWishlist(selectedProduct.id)}
                className="p-2.5 border border-slate-300 dark:border-slate-700 rounded-lg hover:border-purple-500 text-slate-700 dark:text-slate-200"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-purple-600 text-purple-600' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Write Review */}
        <div className="px-6 pb-8 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
              Verified Customer Reviews
            </h3>
            {productReviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No written reviews yet for this product. Be the first to share your experience.
              </p>
            ) : (
              <div className="space-y-3">
                {productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {rev.userName}
                      </span>
                      <span className="text-orange-600 font-semibold tabular-nums">
                        {rev.rating}/5 Stars
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{rev.comment}</p>
                    {rev.adminReply && (
                      <p className="text-xs text-blue-700 dark:text-blue-400 mt-2">
                        Mall Response: {rev.adminReply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Write a Product Review
            </h3>
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Rating:</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share quality, sizing, or delivery feedback..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-blue-700 text-white rounded-lg hover:opacity-90"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
