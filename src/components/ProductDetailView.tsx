import React from 'react';
import { ArrowLeft, Check, Heart, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { HeroSettings, Product, Review } from '../types';
import { formatINR, getCouponsMap } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  reviews: Review[];
  heroSettings: HeroSettings;
  activeCoupon: string;
  isWishlisted: boolean;
  onBack: () => void;
  onSelectProduct: (id: number) => void;
  onToggleWishlist: (id: number) => void;
  onAddToBag: (id: number, qty: number, finish?: string) => void;
  onBuyNow: (id: number, qty: number, finish?: string) => void;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  onSubmitReview: (productId: number, review: Omit<Review, 'date'>) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  relatedProducts,
  reviews,
  heroSettings,
  activeCoupon,
  isWishlisted,
  onBack,
  onSelectProduct,
  onToggleWishlist,
  onAddToBag,
  onBuyNow,
  onApplyCoupon,
  onRemoveCoupon,
  onSubmitReview,
}) => {
  const [galleryView, setGalleryView] = React.useState(0);
  const [selectedFinish, setSelectedFinish] = React.useState(
    product.finishes[0] || 'Signature Finish'
  );
  const [qty, setQty] = React.useState(1);
  const [couponInput, setCouponInput] = React.useState(activeCoupon);
  const [revAuthor, setRevAuthor] = React.useState('');
  const [revRating, setRevRating] = React.useState(5);
  const [revComment, setRevComment] = React.useState('');

  React.useEffect(() => {
    setGalleryView(0);
    setSelectedFinish(product.finishes[0] || 'Signature Finish');
    setQty(1);
    setCouponInput(activeCoupon);
  }, [product.id, activeCoupon, product.finishes]);

  const outOfStock = product.stock <= 0;
  const couponsMap = getCouponsMap(heroSettings);
  const couponObj = activeCoupon ? couponsMap[activeCoupon.toUpperCase()] : null;
  const effectivePrice = couponObj
    ? product.price * (1 - couponObj.pct / 100)
    : product.price;
  const vaultName = product.department === 'men' ? "Gentlemen's Vault" : 'Ladies Vault';
  const viewLabels = [
    product.imageData ? 'Studio View' : 'Primary Angle',
    product.imageData ? 'Detail Zoom' : 'Alternate Finish',
    'Authenticity Seal',
  ];

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    onSubmitReview(product.id, {
      author: revAuthor.trim(),
      rating: revRating,
      comment: revComment.trim(),
      verified: true,
    });
    setRevAuthor('');
    setRevRating(5);
    setRevComment('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 pb-20">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#141416] hover:text-[#6E0D25] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {vaultName}</span>
        </button>
        <div className="text-xs text-[#57534E] capitalize">
          Rare Cabinet / {vaultName} / {product.category}
        </div>
      </div>

      {/* Main Contiguous Purchase Module */}
      <div className="bg-white border border-[#E5E0D5] rounded-md p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] bg-[#F5F2EB] border border-[#E5E0D5] rounded p-8 flex items-center justify-center relative overflow-hidden">
            <ProductVisual product={product} viewIndex={galleryView} size="large" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setGalleryView(idx)}
                className={`p-3 rounded border text-center transition-colors cursor-pointer ${
                  galleryView === idx
                    ? 'bg-white border-[#9E7B23] text-[#141416] font-semibold'
                    : 'bg-[#FAF9F6] border-[#E5E0D5] text-[#57534E] hover:border-[#C59B27]'
                }`}
              >
                <div className="h-12 flex items-center justify-center overflow-hidden mb-1">
                  <div className="scale-50">
                    <ProductVisual product={product} viewIndex={idx} size="thumb" />
                  </div>
                </div>
                <div className="text-[11px] truncate">{viewLabels[idx]}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Sticky Purchase Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="text-xs uppercase tracking-[0.15em] text-[#8B6208] font-semibold">
              {vaultName} · SKU #RC-{String(product.id).padStart(3, '0')}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141416] mt-2 leading-tight">
              {product.name}
            </h1>
            <div className="mt-2.5 flex items-center gap-3 text-xs text-[#57534E] tabular-nums">
              <span className="text-[#9E7B23] font-semibold">★ {product.rating.toFixed(1)}</span>
              <span>·</span>
              <span>{product.reviews} collector reviews</span>
              <span>·</span>
              <span
                className={
                  outOfStock
                    ? 'text-[#991B1B] font-semibold'
                    : product.stock <= 5
                    ? 'text-[#9E7B23] font-semibold'
                    : 'text-[#053d2c] font-semibold'
                }
              >
                {outOfStock
                  ? 'Vault Depleted (Sold Out)'
                  : product.stock <= 5
                  ? `Rare Availability · ${product.stock} remaining`
                  : `In Vault · ${product.stock} available`}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFECE4]">
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[#141416]">
                {formatINR(effectivePrice)}
              </span>
              {couponObj ? (
                <span className="text-base text-[#78716C] line-through">
                  {formatINR(product.price)}
                </span>
              ) : (
                product.oldPrice > product.price && (
                  <span className="text-base text-[#78716C] line-through">
                    {formatINR(product.oldPrice)}
                  </span>
                )
              )}
              <span className="text-xs text-[#57534E]">Inclusive of all taxes</span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#44403C] leading-relaxed">{product.desc}</p>

          {/* Finish Variant Selector */}
          {product.finishes.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2">
                Select Finish: <span className="text-[#141416]">{selectedFinish}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.finishes.map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    onClick={() => setSelectedFinish(finish)}
                    className={`px-3.5 py-2 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      selectedFinish === finish
                        ? 'bg-[#141416] text-[#E4C773] border-[#141416]'
                        : 'bg-[#FAF9F6] text-[#141416] border-[#E5E0D5] hover:border-[#9E7B23]'
                    }`}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Primary Purchase Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E5E0D5] rounded bg-[#FAF9F6]">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#141416] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#141416] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#6E0D25]/10 border-[#6E0D25] text-[#6E0D25]'
                    : 'bg-white border-[#E5E0D5] text-[#141416] hover:border-[#9E7B23]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                <span>{isWishlisted ? 'Saved' : 'Save Piece'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onBuyNow(product.id, qty, selectedFinish)}
                className="py-3.5 px-6 bg-[#6E0D25] hover:bg-[#570A1D] text-white border border-[#C59B27] text-xs font-semibold uppercase tracking-widest rounded transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {outOfStock ? 'Sold Out' : 'Acquire Now'}
              </button>
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToBag(product.id, qty, selectedFinish)}
                className="py-3.5 px-6 bg-[#141416] hover:bg-[#27272A] text-[#E4C773] text-xs font-semibold uppercase tracking-widest rounded transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add to Bag
              </button>
            </div>
          </div>

          {/* Privilege Coupon Box */}
          <div className="pt-4 border-t border-[#EFECE4]">
            <label htmlFor="pdp-coupon" className="block text-xs font-semibold text-[#57534E] mb-2">
              Privilege Code (Try <span className="font-mono text-[#141416]">{heroSettings.couponCode}</span>)
            </label>
            <div className="flex gap-2">
              <input
                id="pdp-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder={`Enter ${heroSettings.couponCode}`}
                className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
              />
              <button
                type="button"
                onClick={() => onApplyCoupon(couponInput)}
                className="px-4 py-2 bg-[#053d2c] hover:bg-[#042e21] text-white text-xs font-semibold rounded transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponObj && (
              <div className="mt-2 flex items-center justify-between text-xs text-[#053d2c] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  {couponObj.label} active
                </span>
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  className="text-[#6E0D25] hover:underline font-semibold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Specifications Hairline Table */}
          <div className="pt-4 border-t border-[#EFECE4] space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-[#F4F1EA]">
              <span className="text-[#57534E]">Primary Material</span>
              <span className="font-medium text-[#141416] text-right">{product.material}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#F4F1EA]">
              <span className="text-[#57534E]">Dimensions</span>
              <span className="font-medium text-[#141416] text-right tabular-nums">
                {product.dimensions}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#F4F1EA]">
              <span className="text-[#57534E]">Atelier Origin</span>
              <span className="font-medium text-[#141416] text-right">{product.origin}</span>
            </div>
            <div className="pt-2 flex flex-wrap gap-6 text-[#57534E]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#9E7B23]" />
                Complimentary Insured Delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#9E7B23]" />
                2-Year Craftsmanship Guarantee
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Collector Reviews */}
      <div className="mt-8 bg-white border border-[#E5E0D5] rounded-md p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-[#141416] mb-4">
            Collector Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#57534E]">
              No collector reviews yet for this piece. Be the first to share your impressions.
            </p>
          ) : (
            <div className="divide-y divide-[#EFECE4]">
              {reviews.map((rev, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs text-[#57534E] mb-1.5">
                    <span className="font-semibold text-[#141416]">
                      {rev.author}
                      <span className="text-[#9E7B23] ml-2">
                        {'★'.repeat(rev.rating)}
                        {'☆'.repeat(5 - rev.rating)}
                      </span>
                    </span>
                    <span>{rev.date}</span>
                  </div>
                  <p className="text-sm text-[#44403C] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="lg:col-span-5 lg:border-l lg:border-[#EFECE4] lg:pl-8 space-y-3">
          <h3 className="font-serif text-xl font-semibold text-[#141416]">
            Submit a Review
          </h3>
          <div>
            <label htmlFor="rev-author" className="block text-xs font-medium text-[#57534E] mb-1">
              Your Name
            </label>
            <input
              id="rev-author"
              type="text"
              required
              value={revAuthor}
              onChange={(e) => setRevAuthor(e.target.value)}
              placeholder="e.g. Julian V."
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
            />
          </div>
          <div>
            <label htmlFor="rev-rating" className="block text-xs font-medium text-[#57534E] mb-1">
              Rating
            </label>
            <select
              id="rev-rating"
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
            >
              <option value={5}>5 Stars — Exceptional</option>
              <option value={4}>4 Stars — Very Good</option>
              <option value={3}>3 Stars — Satisfactory</option>
              <option value={2}>2 Stars — Fair</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </div>
          <div>
            <label htmlFor="rev-comment" className="block text-xs font-medium text-[#57534E] mb-1">
              Impressions
            </label>
            <textarea
              id="rev-comment"
              rows={3}
              required
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share craftsmanship, weight, and finish impressions..."
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#141416] hover:bg-[#6E0D25] text-[#E4C773] hover:text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
          >
            Publish Review
          </button>
        </form>
      </div>

      {/* Related Pieces */}
      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="font-serif text-2xl font-semibold text-[#141416] mb-5">
            Companion Pieces from {vaultName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedProducts.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item.id)}
                className="text-left bg-white border border-[#E5E0D5] hover:border-[#C59B27] rounded-md p-4 flex items-center gap-4 transition-colors cursor-pointer"
              >
                <div className="w-20 h-20 bg-[#F5F2EB] rounded p-2 flex items-center justify-center shrink-0">
                  <ProductVisual product={item} viewIndex={0} size="thumb" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-[#8B6208]">
                    {item.category}
                  </div>
                  <div className="font-serif font-semibold text-base text-[#141416] truncate">
                    {item.name}
                  </div>
                  <div className="text-sm font-bold text-[#141416] mt-1 tabular-nums">
                    {formatINR(item.price)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
