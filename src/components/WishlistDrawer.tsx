import React from 'react';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { Product } from '../types';
import { formatINR } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  wishlistIds: number[];
  products: Product[];
  onMoveToBag: (id: number) => void;
  onRemoveWishlist: (id: number) => void;
  onOpenDetail: (id: number) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  open,
  onClose,
  wishlistIds,
  products,
  onMoveToBag,
  onRemoveWishlist,
  onOpenDetail,
}) => {
  if (!open) return null;

  const savedPieces = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Saved Pieces"
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E0D5]"
      >
        <div className="px-6 py-4 bg-[#111214] text-[#FAF9F6] border-b border-[#C59B27]/30 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#E4C773]">
              Saved Cabinet Pieces
            </h2>
            <p className="text-xs text-[#A8A29E] tabular-nums">
              {savedPieces.length} saved for acquisition
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved pieces"
            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#EFECE4]">
          {savedPieces.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-xl text-[#141416]">No saved pieces yet</p>
              <p className="text-xs text-[#57534E] mt-1.5">
                Tap the heart icon on any piece to curate your private shortlist.
              </p>
            </div>
          ) : (
            savedPieces.map((product) => (
              <div key={product.id} className="py-4 flex gap-4 items-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDetail(product.id);
                  }}
                  className="w-20 h-20 bg-[#F5F2EB] border border-[#E5E0D5] rounded p-2 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ProductVisual product={product} viewIndex={0} size="thumb" />
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDetail(product.id);
                    }}
                    className="font-serif font-semibold text-base text-[#141416] hover:text-[#6E0D25] truncate block text-left w-full cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <div className="text-sm font-bold text-[#141416] mt-0.5 tabular-nums">
                    {formatINR(product.price)}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => onMoveToBag(product.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#141416] hover:bg-[#6E0D25] text-[#E4C773] hover:text-white text-xs font-semibold rounded transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>{product.stock <= 0 ? 'Sold Out' : 'Move to Bag'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWishlist(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="p-1.5 text-[#78716C] hover:text-[#6E0D25] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
