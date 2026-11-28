import React from 'react';
import { Award, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import {
  ActivityLog,
  CartItem,
  Department,
  FilterState,
  HeroSettings,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  Review,
} from './types';
import { defaultHeroSettings, defaultProducts, defaultReviews } from './data/defaults';
import {
  formatINR,
  getAdminSession,
  getCouponsMap,
  loadStoreState,
  saveStoreState,
  setAdminSession,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FilterBar } from './components/FilterBar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { OrdersDrawer } from './components/OrdersDrawer';
import { CheckoutView } from './components/CheckoutView';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminSuite } from './components/AdminSuite';
import { RareCabinetCrest } from './components/ProductVisual';

type ActiveView = 'storefront' | 'product' | 'checkout' | 'admin';

const INITIAL_FILTERS: FilterState = {
  department: 'all',
  category: 'all',
  search: '',
  minPrice: '',
  maxPrice: '',
  tone: 'all',
  minRating: 0,
  inStockOnly: false,
  sortBy: 'featured',
};

export default function App() {
  const [hydrated, setHydrated] = React.useState(false);
  const [products, setProducts] = React.useState<Product[]>(defaultProducts);
  const [heroSettings, setHeroSettings] = React.useState<HeroSettings>(defaultHeroSettings);
  const [productReviews, setProductReviews] = React.useState<Record<number, Review[]>>(defaultReviews);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [wishlist, setWishlist] = React.useState<number[]>([]);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [activityLogs, setActivityLogs] = React.useState<ActivityLog[]>([]);
  const [activeCoupon, setActiveCoupon] = React.useState('');

  const [isAdminLoggedIn, setIsAdminLoggedIn] = React.useState(() => getAdminSession());
  const [view, setView] = React.useState<ActiveView>('storefront');
  const [selectedProductId, setSelectedProductId] = React.useState<number | null>(null);
  const [checkoutItems, setCheckoutItems] = React.useState<CartItem[]>([]);
  const [checkoutSource, setCheckoutSource] = React.useState<'bag' | 'buyNow'>('bag');

  const [filters, setFilters] = React.useState<FilterState>(INITIAL_FILTERS);
  const [promoDismissed, setPromoDismissed] = React.useState(false);

  const [cartOpen, setCartOpen] = React.useState(false);
  const [wishlistOpen, setWishlistOpen] = React.useState(false);
  const [ordersOpen, setOrdersOpen] = React.useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = React.useState(false);

  const [toastMsg, setToastMsg] = React.useState('');
  const toastTimerRef = React.useRef<number | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const catalogRef = React.useRef<HTMLDivElement | null>(null);

  const showToast = React.useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2800);
  }, []);

  React.useEffect(() => {
    let active = true;
    loadStoreState().then((state) => {
      if (!active) return;
      setProducts(state.products);
      setHeroSettings(state.heroSettings);
      setProductReviews(state.productReviews);
      setCart(state.cart);
      setWishlist(state.wishlist);
      setOrders(state.orders);
      setActivityLogs(state.activityLogs);
      setActiveCoupon(state.activeCoupon);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    saveStoreState({
      products,
      heroSettings,
      productReviews,
      cart,
      wishlist,
      orders,
      activityLogs,
      activeCoupon,
    });
  }, [
    hydrated,
    products,
    heroSettings,
    productReviews,
    cart,
    wishlist,
    orders,
    activityLogs,
    activeCoupon,
  ]);

  const appendLog = React.useCallback((message: string) => {
    const time = new Date().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setActivityLogs((prev) => [{ message, time }, ...prev].slice(0, 60));
  }, []);

  const handleSelectCollection = (dept: 'all' | Department) => {
    setView('storefront');
    setFilters((prev) => ({ ...prev, department: dept }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVaultFromHero = (dept: Department) => {
    setView('storefront');
    setFilters((prev) => ({ ...prev, department: dept }));
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleOpenSearch = () => {
    setView('storefront');
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
      searchInputRef.current?.focus();
    }, 80);
  };

  const handleClaimOffer = () => {
    const code = (heroSettings.couponCode || 'RARE20').toUpperCase();
    setActiveCoupon(code);
    showToast(`Privilege ${code} (${heroSettings.discountPct}% off) applied to your bag`);
  };

  const handleApplyCoupon = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    const map = getCouponsMap(heroSettings);
    if (!code || !map[code]) {
      showToast(`Invalid code. Try ${heroSettings.couponCode}, PRIVILEGE15, or CABINET10.`);
      return;
    }
    setActiveCoupon(code);
    showToast(`Privilege code ${code} applied`);
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon('');
    showToast('Privilege code removed');
  };

  const handleToggleWishlist = (id: number) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [id, ...prev];
      const prod = products.find((p) => p.id === id);
      if (prod) {
        showToast(exists ? `Removed "${prod.name}" from saved pieces` : `Saved "${prod.name}"`);
      }
      return next;
    });
  };

  const handleAddToBag = (id: number, qty = 1, finish?: string) => {
    const prod = products.find((p) => p.id === id);
    if (!prod || prod.stock <= 0) {
      showToast('This piece is currently sold out.');
      return;
    }
    const chosenFinish = finish || prod.finishes[0] || 'Signature Finish';

    setCart((prev) => {
      const idx = prev.findIndex((ci) => ci.id === id && (ci.finish || '') === chosenFinish);
      if (idx !== -1) {
        const nextQty = prev[idx].qty + qty;
        if (nextQty > prod.stock) {
          showToast(`Maximum vault allocation (${prod.stock}) reached.`);
          return prev;
        }
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: nextQty };
        showToast(`Added "${prod.name}" to your bag`);
        return copy;
      }
      if (qty > prod.stock) {
        showToast(`Only ${prod.stock} available in vault.`);
        return prev;
      }
      showToast(`Added "${prod.name}" to your bag`);
      return [...prev, { id, qty, finish: chosenFinish }];
    });
  };

  const handleUpdateCartQty = (id: number, delta: number, finish?: string) => {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    setCart((prev) =>
      prev
        .map((ci) => {
          if (ci.id !== id || (ci.finish || '') !== (finish || '')) return ci;
          const nextQty = ci.qty + delta;
          if (delta > 0 && nextQty > prod.stock) {
            showToast(`Only ${prod.stock} available in vault.`);
            return ci;
          }
          return { ...ci, qty: nextQty };
        })
        .filter((ci) => ci.qty > 0)
    );
  };

  const handleRemoveCartItem = (id: number, finish?: string) => {
    setCart((prev) => prev.filter((ci) => !(ci.id === id && (ci.finish || '') === (finish || ''))));
  };

  const handleBuyNow = (id: number, qty = 1, finish?: string) => {
    const prod = products.find((p) => p.id === id);
    if (!prod || prod.stock <= 0) return;
    setCheckoutItems([{ id, qty: Math.min(qty, prod.stock), finish: finish || prod.finishes[0] }]);
    setCheckoutSource('buyNow');
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckoutFromBag = () => {
    if (cart.length === 0) return;
    setCheckoutItems(cart.map((ci) => ({ ...ci })));
    setCheckoutSource('bag');
    setCartOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = (orderInput: {
    customer: string;
    email: string;
    phone: string;
    address: string;
    payMethod: string;
    deliveryTier: string;
    deliveryFee: number;
    subtotal: number;
    discount: number;
    couponCode: string;
    total: number;
    snapshots: OrderItemSnapshot[];
  }): Order => {
    // Deduct stock atomically
    setProducts((prev) =>
      prev.map((prod) => {
        const bought = orderInput.snapshots
          .filter((s) => s.id === prod.id)
          .reduce((sum, s) => sum + s.qty, 0);
        if (!bought) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought) };
      })
    );

    const orderId = `RC-${Math.floor(10000 + Math.random() * 90000)}`;
    const itemsSummary = orderInput.snapshots.map((s) => `${s.qty}× ${s.name}`).join(', ');
    const newOrder: Order = {
      id: orderId,
      customer: orderInput.customer,
      email: orderInput.email,
      phone: orderInput.phone,
      address: orderInput.address,
      payMethod: orderInput.payMethod,
      deliveryTier: orderInput.deliveryTier,
      deliveryFee: orderInput.deliveryFee,
      itemsSummary,
      items: orderInput.snapshots,
      subtotal: orderInput.subtotal,
      discount: orderInput.discount,
      couponCode: orderInput.couponCode,
      total: orderInput.total,
      status: 'Confirmed',
      time: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setOrders((prev) => [newOrder, ...prev]);
    appendLog(`Order #${orderId} confirmed for ${orderInput.customer} (${formatINR(orderInput.total)})`);
    if (checkoutSource === 'bag') {
      setCart([]);
    }
    return newOrder;
  };

  const handleSubmitReview = (productId: number, rev: Omit<Review, 'date'>) => {
    const newRev: Review = {
      ...rev,
      date: new Date().toLocaleDateString([], { month: 'short', year: 'numeric' }),
    };

    setProductReviews((prev) => {
      const existing = prev[productId] || [];
      const updated = [newRev, ...existing];
      const avg = updated.reduce((s, r) => s + r.rating, 0) / updated.length;

      setProducts((curr) =>
        curr.map((p) =>
          p.id === productId
            ? { ...p, reviews: p.reviews + 1, rating: Number(avg.toFixed(1)) }
            : p
        )
      );
      return { ...prev, [productId]: updated };
    });

    showToast('Your collector review has been published');
  };

  // Admin handlers
  const handleSaveProduct = (
    payload: Omit<Product, 'id' | 'rating' | 'reviews'>,
    editId?: number
  ) => {
    if (editId) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editId ? { ...p, ...payload } : p))
      );
      appendLog(`Updated SKU #RC-${String(editId).padStart(3, '0')}: ${payload.name}`);
      showToast(`Updated "${payload.name}"`);
    } else {
      const nextId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
      setProducts((prev) => [
        { ...payload, id: nextId, rating: 5.0, reviews: 1 },
        ...prev,
      ]);
      appendLog(`Added SKU #RC-${String(nextId).padStart(3, '0')}: ${payload.name}`);
      showToast(`Added "${payload.name}" to vault`);
    }
  };

  const handleAdjustStock = (id: number, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextStock = Math.max(0, p.stock + delta);
        appendLog(`Adjusted stock for "${p.name}" to ${nextStock}`);
        return { ...p, stock: nextStock };
      })
    );
  };

  const handleDeleteProduct = (id: number) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((ci) => ci.id !== id));
    appendLog(`Removed "${target.name}" from vault`);
    showToast(`Removed "${target.name}"`);
  };

  const handleSaveHero = (nextHero: HeroSettings) => {
    setHeroSettings(nextHero);
    appendLog(`Updated hero campaign (${nextHero.couponCode} · ${nextHero.discountPct}% off)`);
    showToast('Hero campaign settings published');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    appendLog(`Order #${orderId} marked as ${status}`);
    showToast(`Order #${orderId} updated to ${status}`);
  };

  const handleResetDefaults = () => {
    setProducts(structuredClone(defaultProducts));
    setHeroSettings(structuredClone(defaultHeroSettings));
    setProductReviews(structuredClone(defaultReviews));
    setCart([]);
    setOrders([]);
    setActiveCoupon('');
    appendLog('Restored default vault catalog & hero settings');
    showToast('Vault restored to default curated pieces');
  };

  const handleExportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ products, heroSettings, productReviews, orders }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rare-cabinet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Rare Cabinet JSON backup');
  };

  // Apply custom product filtering & sorting
  const filteredProducts = React.useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const minP = filters.minPrice !== '' ? parseFloat(filters.minPrice) : null;
    const maxP = filters.maxPrice !== '' ? parseFloat(filters.maxPrice) : null;

    const list = products.filter((p) => {
      if (filters.department !== 'all' && p.department !== filters.department) return false;
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.tone !== 'all' && p.tone !== filters.tone) return false;
      if (filters.inStockOnly && p.stock <= 0) return false;
      if (filters.minRating > 0 && p.rating < filters.minRating) return false;
      if (minP !== null && !isNaN(minP) && p.price < minP) return false;
      if (maxP !== null && !isNaN(maxP) && p.price > maxP) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.material} ${p.desc} ${p.origin}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filters.sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (filters.sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (filters.sortBy === 'rating-desc') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }
    if (filters.sortBy === 'newest') {
      return [...list].sort((a, b) => b.id - a.id);
    }
    return list;
  }, [products, filters]);

  const cartCount = cart.reduce((sum, ci) => {
    const p = products.find((item) => item.id === ci.id);
    if (!p || p.stock <= 0) return sum;
    return sum + Math.min(ci.qty, p.stock);
  }, 0);

  const selectedProduct =
    selectedProductId !== null ? products.find((p) => p.id === selectedProductId) : undefined;

  const activeNav =
    view === 'admin'
      ? 'admin'
      : ordersOpen
      ? 'orders'
      : filters.department === 'men'
      ? 'men'
      : filters.department === 'women'
      ? 'women'
      : 'all';

  const splitByVault = filters.department === 'all' && filters.sortBy === 'featured';
  const menProducts = filteredProducts.filter((p) => p.department === 'men');
  const womenProducts = filteredProducts.filter((p) => p.department === 'women');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141416]">
      <Navbar
        heroSettings={heroSettings}
        promoDismissed={promoDismissed}
        onDismissPromo={() => setPromoDismissed(true)}
        onClaimOffer={handleClaimOffer}
        activeNav={activeNav}
        onSelectCollection={handleSelectCollection}
        onOpenSearch={handleOpenSearch}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAdmin={() => {
          if (isAdminLoggedIn) {
            setView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            setAdminLoginOpen(true);
          }
        }}
        onOpenBag={() => setCartOpen(true)}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      <main className="flex-1">
        {view === 'storefront' && (
          <>
            <HeroSection
              heroSettings={heroSettings}
              activeCoupon={activeCoupon}
              onClaimOffer={handleClaimOffer}
              onSelectVault={handleSelectVaultFromHero}
            />

            <div ref={catalogRef} className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
              <FilterBar
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(INITIAL_FILTERS)}
                totalResults={filteredProducts.length}
                searchInputRef={searchInputRef}
              />

              {filteredProducts.length === 0 ? (
                <div className="bg-white border border-[#E5E0D5] rounded-md p-12 text-center">
                  <h2 className="font-serif text-2xl font-semibold text-[#141416]">
                    No Matching Vault Pieces
                  </h2>
                  <p className="text-sm text-[#57534E] mt-2">
                    Refine your price range, finish, or search criteria to explore available pieces.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                    className="mt-5 px-5 py-2.5 bg-[#141416] text-[#E4C773] text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : splitByVault ? (
                <div className="space-y-12">
                  {menProducts.length > 0 && (
                    <section>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-6 border-b border-[#C59B27]/50">
                        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141416]">
                          Gentlemen&apos;s Vault
                        </h2>
                        <span className="text-xs text-[#8B6208] uppercase tracking-widest">
                          Eyewear · Timepieces · Calfskin
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                        {menProducts.map((p) => (
                          <ProductCard
                            key={p.id}
                            product={p}
                            isWishlisted={wishlist.includes(p.id)}
                            onToggleWishlist={handleToggleWishlist}
                            onOpenDetail={(id) => {
                              setSelectedProductId(id);
                              setView('product');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            onAddToBag={(id) => handleAddToBag(id)}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {womenProducts.length > 0 && (
                    <section>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-6 border-b border-[#C59B27]/50">
                        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141416]">
                          Ladies Vault
                        </h2>
                        <span className="text-xs text-[#8B6208] uppercase tracking-widest">
                          Cat-Eye · Dress Watches · Lambskin
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                        {womenProducts.map((p) => (
                          <ProductCard
                            key={p.id}
                            product={p}
                            isWishlisted={wishlist.includes(p.id)}
                            onToggleWishlist={handleToggleWishlist}
                            onOpenDetail={(id) => {
                              setSelectedProductId(id);
                              setView('product');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            onAddToBag={(id) => handleAddToBag(id)}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {filteredProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      isWishlisted={wishlist.includes(p.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onOpenDetail={(id) => {
                        setSelectedProductId(id);
                        setView('product');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onAddToBag={(id) => handleAddToBag(id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Craftsmanship & Provenance Section */}
            <section className="border-t border-[#E5E0D5] bg-white">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2">
                  <Sparkles className="w-5 h-5 text-[#9E7B23]" />
                  <h3 className="font-serif text-xl font-semibold text-[#141416]">
                    Atelier Provenance
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Every titanium frame, automatic movement, and vegetable-tanned hide is sourced
                    in limited runs from heritage workshops across Sabae, Geneva, and Florence.
                  </p>
                </div>
                <div className="space-y-2">
                  <Award className="w-5 h-5 text-[#9E7B23]" />
                  <h3 className="font-serif text-xl font-semibold text-[#141416]">
                    Serialized Authenticity
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Each acquisition arrives sealed inside a velvet collector box accompanied by an
                    engraved provenance card and 2-year mechanical warranty.
                  </p>
                </div>
                <div className="space-y-2">
                  <Truck className="w-5 h-5 text-[#9E7B23]" />
                  <h3 className="font-serif text-xl font-semibold text-[#141416]">
                    Insured White-Glove Transit
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Complimentary signature-verified delivery across India with real-time
                    inspection milestones from vault dispatch to doorstep arrival.
                  </p>
                </div>
              </div>
            </section>
          </>
        )}

        {view === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            relatedProducts={products.filter(
              (p) => p.department === selectedProduct.department && p.id !== selectedProduct.id
            )}
            reviews={productReviews[selectedProduct.id] || []}
            heroSettings={heroSettings}
            activeCoupon={activeCoupon}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            onBack={() => setView('storefront')}
            onSelectProduct={(id) => {
              setSelectedProductId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={checkoutItems}
            products={products}
            heroSettings={heroSettings}
            activeCoupon={activeCoupon}
            onBackToStore={() => setView('storefront')}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            onPlaceOrder={handlePlaceOrder}
            onOpenOrdersDrawer={() => setOrdersOpen(true)}
          />
        )}

        {view === 'admin' && isAdminLoggedIn && (
          <AdminSuite
            products={products}
            heroSettings={heroSettings}
            orders={orders}
            activityLogs={activityLogs}
            onSaveProduct={handleSaveProduct}
            onAdjustStock={handleAdjustStock}
            onDeleteProduct={handleDeleteProduct}
            onSaveHero={handleSaveHero}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onResetDefaults={handleResetDefaults}
            onExportBackup={handleExportBackup}
            onExitAdmin={() => setView('storefront')}
            onLogout={() => {
              setIsAdminLoggedIn(false);
              setAdminSession(false);
              setView('storefront');
              showToast('Logged out of Admin Suite');
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#111214] text-[#A8A29E] border-t border-[#C59B27]/30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 space-y-8 text-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <RareCabinetCrest size={24} />
              <div>
                <div className="font-serif text-base tracking-[0.2em] text-[#E4C773] font-semibold">
                  RARE CABINET
                </div>
                <div className="font-serif italic text-[#A8A29E]">Own the Uncommon.</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => handleSelectCollection('men')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Gentlemen&apos;s Vault
              </button>
              <button
                type="button"
                onClick={() => handleSelectCollection('women')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ladies Vault
              </button>
              <button
                type="button"
                onClick={() => setOrdersOpen(true)}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Order Tracking
              </button>
              <span className="inline-flex items-center gap-1.5 text-[#D6D2C9] whitespace-nowrap shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
                Insured White-Glove Delivery
              </span>
            </div>

            {/* Social Media Integration */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="text-[#D6D2C9] font-medium whitespace-nowrap">
                Collectors Community
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://www.instagram.com/rarecabinet"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Rare Cabinet on Instagram"
                  title="Instagram"
                  className="w-9 h-9 rounded border border-white/15 bg-white/[0.03] text-[#D6D2C9] hover:text-[#E4C773] hover:border-[#C59B27] transition-colors flex items-center justify-center"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://twitter.com/rarecabinet"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Rare Cabinet on Twitter"
                  title="Twitter"
                  className="w-9 h-9 rounded border border-white/15 bg-white/[0.03] text-[#D6D2C9] hover:text-[#E4C773] hover:border-[#C59B27] transition-colors flex items-center justify-center"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/company/rarecabinet"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Connect with Rare Cabinet on LinkedIn"
                  title="LinkedIn"
                  className="w-9 h-9 rounded border border-white/15 bg-white/[0.03] text-[#D6D2C9] hover:text-[#E4C773] hover:border-[#C59B27] transition-colors flex items-center justify-center"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#78716C]">
            <span>© {new Date().getFullYear()} Rare Cabinet. All rights reserved.</span>
            <span>Private Atelier Drops · Collector Provenance · @rarecabinet</span>
          </div>
        </div>
      </footer>

      {/* Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={products}
        heroSettings={heroSettings}
        activeCoupon={activeCoupon}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={handleRemoveCoupon}
        onProceedToCheckout={handleCheckoutFromBag}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlist}
        products={products}
        onMoveToBag={(id) => {
          handleAddToBag(id);
          setWishlist((prev) => prev.filter((x) => x !== id));
        }}
        onRemoveWishlist={handleToggleWishlist}
        onOpenDetail={(id) => {
          setSelectedProductId(id);
          setView('product');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <OrdersDrawer open={ordersOpen} onClose={() => setOrdersOpen(false)} orders={orders} />

      <AdminLoginModal
        open={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onLoginSuccess={() => {
          setIsAdminLoggedIn(true);
          setAdminSession(true);
          setAdminLoginOpen(false);
          setView('admin');
          appendLog('Admin signed into Control Suite');
          showToast('Welcome to Rare Cabinet Admin Suite');
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#111214] text-[#E4C773] border border-[#C59B27] rounded shadow-xl text-xs sm:text-sm font-medium whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
