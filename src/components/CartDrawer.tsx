import React from 'react';
import { Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { CartItem, HeroSettings, Product } from '../types';
import { formatINR, getCouponsMap } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  heroSettings: HeroSettings;
  activeCoupon: string;
  onUpdateQty: (id: number, delta: number, finish?: string) => void;
  onRemoveItem: (id: number, finish?: string) => void;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  products,
  heroSettings,
  activeCoupon,
  onUpdateQty,
  onRemoveItem,
  onApplyCoupon,
  onRemoveCoupon,
  onProceedToCheckout,
}) => {
  const [couponInput, setCouponInput] = React.useState(activeCoupon);

  React.useEffect(() => {
    setCouponInput(activeCoupon);
  }, [activeCoupon]);

  if (!open) return null;

  const couponsMap = getCouponsMap(heroSettings);
  const couponObj = activeCoupon ? couponsMap[activeCoupon.toUpperCase()] : null;

  let subtotal = 0;
  const resolvedItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.id);
      if (!product || product.stock <= 0) return null;
      const qty = Math.min(ci.qty, product.stock);
      subtotal += product.price * qty;
      return { item: ci, product, qty };
    })
    .filter((entry): entry is { item: CartItem; product: Product; qty: number } => entry !== null);

  const discount = couponObj ? subtotal * (couponObj.pct / 100) : 0;
  const finalTotal = Math.max(0, subtotal - discount);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E0D5]"
      >
        <div className="px-6 py-4 bg-[#111214] text-[#FAF9F6] border-b border-[#C59B27]/30 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#E4C773]">
              Your Shopping Bag
            </h2>
            <p className="text-xs text-[#A8A29E] tabular-nums">
              {resolvedItems.reduce((sum, entry) => sum + entry.qty, 0)} curated{' '}
              {resolvedItems.reduce((sum, entry) => sum + entry.qty, 0) === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#EFECE4]">
          {resolvedItems.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-xl text-[#141416]">Your bag is empty</p>
              <p className="text-xs text-[#57534E] mt-1.5">
                Explore the Gentlemen&apos;s and Ladies Vaults to curate your selection.
              </p>
            </div>
          ) : (
            resolvedItems.map(({ item, product, qty }) => (
              <div
                key={`${product.id}-${item.finish || 'default'}`}
                className="py-4 flex gap-4 items-center"
              >
                <div className="w-20 h-20 bg-[#F5F2EB] border border-[#E5E0D5] rounded p-2 flex items-center justify-center shrink-0">
                  <ProductVisual product={product} viewIndex={0} size="thumb" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif font-semibold text-base text-[#141416] truncate">
                    {product.name}
                  </h3>
                  {item.finish && (
                    <p className="text-xs text-[#57534E] truncate">{item.finish}</p>
                  )}
                  <div className="text-sm font-bold text-[#6E0D25] mt-1 tabular-nums">
                    {formatINR(product.price * qty)}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E5E0D5] rounded bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1, item.finish)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#141416] hover:bg-[#EFECE4] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        disabled={qty >= product.stock}
                        onClick={() => onUpdateQty(product.id, 1, item.finish)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#141416] hover:bg-[#EFECE4] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id, item.finish)}
                      aria-label={`Remove ${product.name}`}
                      className="text-xs text-[#78716C] hover:text-[#6E0D25] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-[#FAF9F6] border-t border-[#E5E0D5] space-y-4">
          {/* Coupon Input */}
          <div>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder={`Privilege code (e.g. ${heroSettings.couponCode})`}
                className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
              />
              <button
                type="button"
                onClick={() => onApplyCoupon(couponInput)}
                className="px-3.5 py-2 bg-[#053d2c] hover:bg-[#042e21] text-white text-xs font-semibold rounded transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponObj && (
              <div className="mt-1.5 flex items-center justify-between text-xs text-[#053d2c] font-medium">
                <span>
                  {activeCoupon} ({couponObj.pct}% Off) applied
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

          {/* Totals */}
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#57534E] tabular-nums">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Insured Courier</span>
              <span className="text-[#053d2c] font-medium">Complimentary</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#053d2c] font-medium tabular-nums">
                <span>Privilege Discount</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[#141416] pt-2 border-t border-[#E5E0D5] tabular-nums">
              <span>Total</span>
              <span>{formatINR(finalTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={resolvedItems.length === 0}
            onClick={onProceedToCheckout}
            className="w-full py-3.5 bg-[#6E0D25] hover:bg-[#570A1D] text-white border border-[#C59B27] text-xs font-semibold uppercase tracking-widest rounded transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Proceed to Secure Checkout
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#57534E]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9E7B23]" />
            <span>256-bit Encrypted · Certificate of Authenticity Included</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
