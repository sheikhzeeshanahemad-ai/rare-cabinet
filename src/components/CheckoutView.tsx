import React from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Landmark, Truck } from 'lucide-react';
import { CartItem, HeroSettings, Order, OrderItemSnapshot, Product } from '../types';
import { formatINR, getCouponsMap } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface CheckoutViewProps {
  items: CartItem[];
  products: Product[];
  heroSettings: HeroSettings;
  activeCoupon: string;
  onBackToStore: () => void;
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  onPlaceOrder: (orderData: {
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
  }) => Order;
  onOpenOrdersDrawer: () => void;
}

type PaymentTab = 'upi' | 'card' | 'netbanking' | 'cod';

function detectCardBrand(digits: string): string {
  if (/^4/.test(digits)) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (/^6/.test(digits)) return 'RuPay';
  return 'Card';
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  products,
  heroSettings,
  activeCoupon,
  onBackToStore,
  onApplyCoupon,
  onRemoveCoupon,
  onPlaceOrder,
  onOpenOrdersDrawer,
}) => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [country, setCountry] = React.useState('India');
  const [address, setAddress] = React.useState('');
  const [city, setCity] = React.useState('');
  const [zip, setZip] = React.useState('');

  const [deliveryTier, setDeliveryTier] = React.useState<'standard' | 'priority'>('standard');
  const [payTab, setPayTab] = React.useState<PaymentTab>('upi');
  const [upiId, setUpiId] = React.useState('');
  const [cardNumber, setCardNumber] = React.useState('');
  const [cardHolder, setCardHolder] = React.useState('');
  const [cardExpiry, setCardExpiry] = React.useState('');
  const [cardCvv, setCardCvv] = React.useState('');
  const [bankName, setBankName] = React.useState('HDFC Bank');

  const [couponInput, setCouponInput] = React.useState(activeCoupon);
  const [formError, setFormError] = React.useState('');
  const [confirmedOrder, setConfirmedOrder] = React.useState<Order | null>(null);

  React.useEffect(() => {
    setCouponInput(activeCoupon);
  }, [activeCoupon]);

  const couponsMap = getCouponsMap(heroSettings);
  const couponObj = activeCoupon ? couponsMap[activeCoupon.toUpperCase()] : null;

  let subtotal = 0;
  const lineEntries = items
    .map((ci) => {
      const product = products.find((p) => p.id === ci.id);
      if (!product || product.stock <= 0) return null;
      const qty = Math.min(ci.qty, product.stock);
      subtotal += product.price * qty;
      return { item: ci, product, qty };
    })
    .filter((entry): entry is { item: CartItem; product: Product; qty: number } => entry !== null);

  const deliveryFee = deliveryTier === 'priority' ? 499 : 0;
  const discount = couponObj ? subtotal * (couponObj.pct / 100) : 0;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (lineEntries.length === 0) {
      setFormError('No available pieces in your checkout selection.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 8) {
      setFormError('Please enter a valid contact phone number for insured courier verification.');
      return;
    }

    if (payTab === 'upi' && (!upiId.trim() || !upiId.includes('@'))) {
      setFormError('Please enter a valid UPI ID (e.g. name@okaxis) or switch payment method.');
      return;
    }

    if (payTab === 'card') {
      const rawDigits = cardNumber.replace(/\s/g, '');
      if (rawDigits.length < 13) {
        setFormError('Please enter a valid 13–16 digit card number.');
        return;
      }
      if (!cardHolder.trim()) {
        setFormError('Please enter the cardholder name.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        setFormError('Please enter a valid card expiry in MM/YY format.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('Please enter a valid 3 or 4 digit security code (CVV).');
        return;
      }
    }

    const payMethodLabel =
      payTab === 'upi'
        ? `UPI (${upiId.trim()})`
        : payTab === 'card'
        ? `${detectCardBrand(cardNumber.replace(/\s/g, ''))} ending in ${cardNumber
            .replace(/\s/g, '')
            .slice(-4)}`
        : payTab === 'netbanking'
        ? `Net Banking (${bankName})`
        : 'White-Glove Cash on Delivery';

    const snapshots: OrderItemSnapshot[] = lineEntries.map(({ item, product, qty }) => ({
      id: product.id,
      name: product.name,
      qty,
      price: product.price,
      finish: item.finish,
      department: product.department,
    }));

    const order = onPlaceOrder({
      customer: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: `${address.trim()}, ${city.trim()} ${zip.trim()}, ${country.trim()}`,
      payMethod: payMethodLabel,
      deliveryTier:
        deliveryTier === 'priority'
          ? 'Priority White-Glove Courier (24–48h)'
          : 'Complimentary Insured Courier (3–5 Days)',
      deliveryFee,
      subtotal,
      discount,
      couponCode: couponObj ? activeCoupon.toUpperCase() : '',
      total: finalTotal,
      snapshots,
    });

    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#C59B27] rounded-md p-8 sm:p-10 text-center shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-[#053d2c] mx-auto mb-4" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#8B6208] font-semibold">
            Acquisition Confirmed
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141416] mt-2">
            Thank you, {confirmedOrder.customer}
          </h1>
          <p className="text-sm text-[#57534E] mt-2">
            Order Reference{' '}
            <span className="font-mono font-semibold text-[#6E0D25]">#{confirmedOrder.id}</span> ·
            Confirmation dispatched to <strong className="text-[#141416]">{confirmedOrder.email}</strong>
          </p>

          {/* Fulfillment Timeline */}
          <div className="grid grid-cols-4 gap-2 my-7 pt-6 border-t border-[#EFECE4]">
            {['Confirmed', 'Inspecting', 'Dispatched', 'Delivered'].map((stage, idx) => (
              <div key={stage} className="text-center">
                <div
                  className={`h-1.5 rounded-sm mb-2 ${
                    idx === 0 ? 'bg-[#053d2c]' : 'bg-[#E5E0D5]'
                  }`}
                />
                <div
                  className={`text-xs ${
                    idx === 0 ? 'text-[#141416] font-semibold' : 'text-[#78716C]'
                  }`}
                >
                  {stage}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#FAF9F6] border border-[#E5E0D5] rounded p-5 text-left text-sm space-y-2.5">
            <div className="flex justify-between gap-4">
              <span className="text-[#57534E]">Pieces</span>
              <span className="font-medium text-[#141416] text-right">
                {confirmedOrder.itemsSummary}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#57534E]">Delivery Tier</span>
              <span className="font-medium text-[#141416] text-right">
                {confirmedOrder.deliveryTier}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#57534E]">Destination</span>
              <span className="font-medium text-[#141416] text-right">
                {confirmedOrder.address}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#57534E]">Payment</span>
              <span className="font-medium text-[#141416] text-right">
                {confirmedOrder.payMethod}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2.5 border-t border-[#E5E0D5] text-base font-bold text-[#141416] tabular-nums">
              <span>Total Paid</span>
              <span>{formatINR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToStore}
              className="px-6 py-3 bg-[#141416] hover:bg-[#6E0D25] text-[#E4C773] hover:text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
            >
              Return to Rare Cabinet
            </button>
            <button
              type="button"
              onClick={onOpenOrdersDrawer}
              className="px-6 py-3 bg-white border border-[#E5E0D5] hover:border-[#9E7B23] text-[#141416] text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
            >
              View Order History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#141416] hover:text-[#6E0D25] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Browsing</span>
        </button>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#053d2c]">
          <Lock className="w-3.5 h-3.5" />
          <span>Encrypted Acquisition Checkout</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Client, Shipping & Payment Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E5E0D5] rounded-md p-6 sm:p-8 space-y-8"
        >
          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded border border-[#991B1B]/30 bg-[#FEF2F2] text-xs font-medium text-[#991B1B]"
            >
              {formError}
            </div>
          )}

          {/* Step 1: Client & Delivery */}
          <div className="space-y-4">
            <h1 className="font-serif text-2xl font-semibold text-[#141416] border-b border-[#EFECE4] pb-3">
              01. Client &amp; Delivery Details
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-[#57534E] mb-1">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arjun Mehta"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-[#57534E] mb-1">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@domain.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-[#57534E] mb-1">
                  Phone Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
              <div>
                <label htmlFor="chk-country" className="block text-xs font-semibold text-[#57534E] mb-1">
                  Country *
                </label>
                <input
                  id="chk-country"
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-address" className="block text-xs font-semibold text-[#57534E] mb-1">
                Street Address &amp; Suite *
              </label>
              <input
                id="chk-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="42 Marine Drive, Suite 5"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-city" className="block text-xs font-semibold text-[#57534E] mb-1">
                  City *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
              <div>
                <label htmlFor="chk-zip" className="block text-xs font-semibold text-[#57534E] mb-1">
                  PIN / Postal Code *
                </label>
                <input
                  id="chk-zip"
                  type="text"
                  required
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="400001"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Courier Selection */}
          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#141416] border-b border-[#EFECE4] pb-3">
              02. Insured Courier Tier
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryTier('standard')}
                className={`p-4 text-left rounded border transition-colors cursor-pointer ${
                  deliveryTier === 'standard'
                    ? 'border-[#141416] bg-[#FAF9F6]'
                    : 'border-[#E5E0D5] bg-white hover:border-[#9E7B23]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#141416]">
                  <span>Insured Standard Courier</span>
                  <span className="text-[#053d2c]">Complimentary</span>
                </div>
                <p className="text-xs text-[#57534E] mt-1">3–5 business days · Signature required</p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryTier('priority')}
                className={`p-4 text-left rounded border transition-colors cursor-pointer ${
                  deliveryTier === 'priority'
                    ? 'border-[#141416] bg-[#FAF9F6]'
                    : 'border-[#E5E0D5] bg-white hover:border-[#9E7B23]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#141416]">
                  <span>Priority White-Glove</span>
                  <span className="tabular-nums">{formatINR(499)}</span>
                </div>
                <p className="text-xs text-[#57534E] mt-1">24–48 hour express · Dedicated armored transit</p>
              </button>
            </div>
          </div>

          {/* Step 3: Payment Method */}
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#141416] border-b border-[#EFECE4] pb-3">
              03. Payment Method
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'upi', label: 'UPI / Instant', icon: Smartphone },
                { id: 'card', label: 'Credit / Debit', icon: CreditCard },
                { id: 'netbanking', label: 'Net Banking', icon: Landmark },
                { id: 'cod', label: 'Cash on Delivery', icon: Truck },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = payTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPayTab(tab.id as PaymentTab)}
                    className={`p-3 rounded border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#141416] text-[#E4C773] border-[#141416]'
                        : 'bg-[#FAF9F6] text-[#44403C] border-[#E5E0D5] hover:border-[#9E7B23]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {payTab === 'upi' && (
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E0D5] rounded space-y-2">
                <label htmlFor="chk-upi" className="block text-xs font-semibold text-[#57534E]">
                  UPI ID (GPay / PhonePe / Paytm / BHIM)
                </label>
                <input
                  id="chk-upi"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="arjun.mehta@okaxis"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                />
                <p className="text-[11px] text-[#57534E]">
                  Instant verification request will be authorized via your UPI handle.
                </p>
              </div>
            )}

            {payTab === 'card' && (
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E0D5] rounded space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="chk-cardnum" className="text-xs font-semibold text-[#57534E]">
                      Card Number
                    </label>
                    <span className="text-[11px] font-mono text-[#8B6208]">
                      {cardNumber ? detectCardBrand(cardNumber.replace(/\s/g, '')) : 'Visa · Mastercard · Amex · RuPay'}
                    </span>
                  </div>
                  <input
                    id="chk-cardnum"
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    placeholder="4532 8810 4920 8891"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                  />
                </div>
                <div>
                  <label htmlFor="chk-cardholder" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Name on Card
                  </label>
                  <input
                    id="chk-cardholder"
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="ARJUN MEHTA"
                    className="w-full px-3.5 py-2.5 text-sm uppercase bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-exp" className="block text-xs font-semibold text-[#57534E] mb-1">
                      Expiry (MM/YY)
                    </label>
                    <input
                      id="chk-exp"
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder="08/29"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-cvv" className="block text-xs font-semibold text-[#57534E] mb-1">
                      CVV
                    </label>
                    <input
                      id="chk-cvv"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="•••"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                    />
                  </div>
                </div>
              </div>
            )}

            {payTab === 'netbanking' && (
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E0D5] rounded space-y-2">
                <label htmlFor="chk-bank" className="block text-xs font-semibold text-[#57534E]">
                  Select Banking Institution
                </label>
                <select
                  id="chk-bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
                >
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {payTab === 'cod' && (
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E0D5] rounded text-xs text-[#44403C] space-y-1">
                <p className="font-semibold text-[#141416]">
                  White-Glove Cash on Delivery Verification
                </p>
                <p>
                  Pay <strong className="tabular-nums">{formatINR(finalTotal)}</strong> upon hand
                  delivery (complimentary insured delivery on standard tier). Our concierge confirms
                  the delivery window via phone prior to dispatch.
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={lineEntries.length === 0}
            className="w-full py-4 bg-[#6E0D25] hover:bg-[#570A1D] text-white border border-[#C59B27] text-xs font-semibold uppercase tracking-widest rounded transition-colors cursor-pointer disabled:opacity-50"
          >
            Authorize &amp; Place Order · {formatINR(finalTotal)}
          </button>
        </form>

        {/* Right: Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E5E0D5] rounded-md p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#141416] border-b border-[#EFECE4] pb-3">
            Order Summary
          </h2>

          <div className="divide-y divide-[#EFECE4] max-h-[340px] overflow-y-auto">
            {lineEntries.map(({ item, product, qty }) => (
              <div key={`${product.id}-${item.finish || 'default'}`} className="py-3 flex gap-3 items-center">
                <div className="w-14 h-14 bg-[#F5F2EB] border border-[#E5E0D5] rounded p-1.5 flex items-center justify-center shrink-0">
                  <ProductVisual product={product} viewIndex={0} size="thumb" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#141416] truncate">
                    {qty} × {product.name}
                  </div>
                  <div className="text-xs text-[#57534E]">
                    {product.department === 'men' ? "Gentlemen's Vault" : 'Ladies Vault'}
                    {item.finish ? ` · ${item.finish}` : ''}
                  </div>
                </div>
                <div className="text-sm font-bold text-[#141416] tabular-nums">
                  {formatINR(product.price * qty)}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#EFECE4]">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder={`Privilege code (${heroSettings.couponCode})`}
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
              <div className="mt-1.5 flex items-center justify-between text-xs text-[#053d2c] font-medium">
                <span>{couponObj.label}</span>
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

          <div className="space-y-2 text-sm pt-3 border-t border-[#EFECE4]">
            <div className="flex justify-between text-[#57534E] tabular-nums">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#57534E] tabular-nums">
              <span>Courier</span>
              <span className={deliveryFee === 0 ? 'text-[#053d2c] font-medium' : ''}>
                {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#053d2c] font-medium tabular-nums">
                <span>Privilege ({activeCoupon})</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-[#141416] pt-3 border-t border-[#E5E0D5] tabular-nums">
              <span>Total Due</span>
              <span>{formatINR(finalTotal)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-[#57534E] bg-[#FAF9F6] p-3 rounded border border-[#E5E0D5]">
            <ShieldCheck className="w-4 h-4 text-[#9E7B23] shrink-0 mt-0.5" />
            <span>
              Every Rare Cabinet piece ships sealed in a velvet collector box with a serialized
              Certificate of Authenticity.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
