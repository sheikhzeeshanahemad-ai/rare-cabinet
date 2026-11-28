import React from 'react';
import { Heart, Search, ShoppingBag, X } from 'lucide-react';
import { HeroSettings } from '../types';

interface NavbarProps {
  heroSettings: HeroSettings;
  promoDismissed: boolean;
  onDismissPromo: () => void;
  onClaimOffer: () => void;
  activeNav: 'all' | 'men' | 'women' | 'orders' | 'admin';
  onSelectCollection: (dept: 'all' | 'men' | 'women') => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  onOpenAdmin: () => void;
  onOpenBag: () => void;
  cartCount: number;
  wishlistCount: number;
  isAdminLoggedIn: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  heroSettings,
  promoDismissed,
  onDismissPromo,
  onClaimOffer,
  activeNav,
  onSelectCollection,
  onOpenSearch,
  onOpenWishlist,
  onOpenOrders,
  onOpenAdmin,
  onOpenBag,
  cartCount,
  wishlistCount,
  isAdminLoggedIn,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#111214] text-[#FAF9F6] border-b border-white/10">
      {!promoDismissed && (
        <div className="h-8 px-4 bg-[#191A1E] border-b border-white/10 flex items-center justify-center relative text-xs text-[#E4C773]">
          <button
            type="button"
            onClick={onClaimOffer}
            className="truncate max-w-[85vw] hover:text-white transition-colors cursor-pointer"
          >
            {heroSettings.title} · Code{' '}
            <span className="font-mono font-medium text-white underline underline-offset-2">
              {heroSettings.couponCode}
            </span>{' '}
            for {heroSettings.discountPct}% off
          </button>
          <button
            type="button"
            onClick={onDismissPromo}
            aria-label="Dismiss promotional banner"
            className="absolute right-3 p-1 text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => onSelectCollection('all')}
          className="font-serif text-xl sm:text-2xl tracking-[0.22em] font-semibold text-[#E4C773] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          RARE CABINET
        </button>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-white/80">
          <button
            type="button"
            onClick={() => onSelectCollection('all')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeNav === 'all'
                ? 'border-[#C59B27] text-white'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            All Pieces
          </button>
          <button
            type="button"
            onClick={() => onSelectCollection('men')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeNav === 'men'
                ? 'border-[#C59B27] text-white'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            Gentlemen
          </button>
          <button
            type="button"
            onClick={() => onSelectCollection('women')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeNav === 'women'
                ? 'border-[#C59B27] text-white'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            Ladies
          </button>
          <button
            type="button"
            onClick={onOpenOrders}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeNav === 'orders'
                ? 'border-[#C59B27] text-white'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            Orders
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activeNav === 'admin' || isAdminLoggedIn
                ? 'border-[#C59B27] text-[#E4C773]'
                : 'border-transparent hover:text-white hover:border-white/30'
            }`}
          >
            {isAdminLoggedIn ? 'Admin Suite' : 'Admin'}
          </button>
        </nav>

        {/* Zone 3: Compact Primary Action Cluster */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search pieces"
            className="p-2 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Saved pieces (${wishlistCount})`}
            className="relative p-2 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#C59B27] text-[#111214] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#6E0D25] hover:bg-[#570A1D] text-white border border-[#C59B27]/60 text-xs font-semibold tracking-wider uppercase rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag</span>
            <span className="tabular-nums text-[#E4C773]">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile quick vault strip */}
      <div className="md:hidden border-t border-white/10 px-4 py-1.5 flex items-center justify-between text-xs text-white/80 overflow-x-auto gap-4">
        <button type="button" onClick={() => onSelectCollection('all')} className="whitespace-nowrap shrink-0 hover:text-white">
          All Pieces
        </button>
        <button type="button" onClick={() => onSelectCollection('men')} className="whitespace-nowrap shrink-0 hover:text-white">
          Gentlemen
        </button>
        <button type="button" onClick={() => onSelectCollection('women')} className="whitespace-nowrap shrink-0 hover:text-white">
          Ladies
        </button>
        <button type="button" onClick={onOpenOrders} className="whitespace-nowrap shrink-0 hover:text-white">
          Orders
        </button>
        <button type="button" onClick={onOpenAdmin} className="whitespace-nowrap shrink-0 text-[#E4C773]">
          Admin
        </button>
      </div>
    </header>
  );
};
