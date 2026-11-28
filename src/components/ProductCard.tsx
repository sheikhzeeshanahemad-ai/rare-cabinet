import React from 'react';
import { Heart, Eye } from 'lucide-react';
import { Product } from '../types';
import { formatINR } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: number) => void;
  onOpenDetail: (id: number) => void;
  onAddToBag: (id: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  onAddToBag,
}) => {
  const outOfStock = product.stock <= 0;
  const vaultName = product.department === 'men' ? "Gentlemen's Vault" : 'Ladies Vault';
  const categoryLabel =
    product.category === 'watches'
      ? 'Timepieces'
      : product.category === 'purses'
      ? 'Purses & Leather'
      : 'Sunglasses';

  return (
    <article className="group bg-white border border-[#E5E0D5] rounded-md flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(20,20,22,0.14)] hover:border-[#C59B27]/70 overflow-hidden">
      <div>
        {/* 4:3 Studio Plinth occupying ~70% of visual real estate */}
        <div className="relative aspect-[4/3] bg-[#F5F2EB] border-b border-[#EFECE4] p-6 flex items-center justify-center overflow-hidden">
          <button
            type="button"
            onClick={() => onOpenDetail(product.id)}
            aria-label={`View ${product.name}`}
            className="w-full h-full flex items-center justify-center cursor-pointer"
          >
            <div className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]">
              <ProductVisual product={product} viewIndex={0} size="card" />
            </div>
          </button>

          {/* Subtle Action Affordances */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from saved pieces' : 'Save piece'}
              className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#6E0D25] border-[#6E0D25] text-white'
                  : 'bg-white/90 border-[#E5E0D5] text-[#57534E] hover:text-[#6E0D25] hover:border-[#C59B27]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onOpenDetail(product.id)}
              aria-label={`Inspect ${product.name}`}
              className="w-8 h-8 rounded-full bg-white/90 border border-[#E5E0D5] text-[#57534E] hover:text-[#141416] hover:border-[#C59B27] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Clean Unboxed Metadata & Title */}
        <div className="p-5 pb-3">
          <div className="text-[11px] uppercase tracking-[0.12em] text-[#8B6208] font-medium">
            {vaultName} · {categoryLabel}
          </div>
          <h3 className="mt-1.5">
            <button
              type="button"
              onClick={() => onOpenDetail(product.id)}
              className="font-serif text-lg font-semibold text-[#141416] hover:text-[#6E0D25] transition-colors text-left leading-snug cursor-pointer"
            >
              {product.name}
            </button>
          </h3>
          <div className="mt-1.5 text-xs text-[#57534E] tabular-nums">
            <span className="text-[#9E7B23]">★ {product.rating.toFixed(1)}</span>
            <span className="mx-1.5">·</span>
            <span>{product.reviews} reviews</span>
          </div>
        </div>
      </div>

      {/* Contiguous Pricing & Add to Bag Footer */}
      <div className="px-5 pb-5 pt-2 flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold text-[#141416]">
              {formatINR(product.price)}
            </span>
            {product.oldPrice > product.price && (
              <span className="text-xs text-[#78716C] line-through">
                {formatINR(product.oldPrice)}
              </span>
            )}
          </div>
          <span
            className={`text-xs font-medium tabular-nums ${
              outOfStock
                ? 'text-[#991B1B]'
                : product.stock <= 5
                ? 'text-[#9E7B23]'
                : 'text-[#053d2c]'
            }`}
          >
            {outOfStock
              ? 'Sold Out'
              : product.stock <= 5
              ? `Only ${product.stock} left`
              : `${product.stock} in vault`}
          </span>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => onAddToBag(product.id)}
          className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider rounded border transition-colors cursor-pointer disabled:bg-[#E7E5E4] disabled:text-[#78716C] disabled:border-[#D6D3D1] disabled:cursor-not-allowed bg-[#141416] text-[#E4C773] border-[#141416] hover:bg-[#6E0D25] hover:text-white hover:border-[#6E0D25]"
        >
          {outOfStock ? 'Vault Depleted' : 'Add to Bag'}
        </button>
      </div>
    </article>
  );
};
