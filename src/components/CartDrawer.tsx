import { useEffect, useState } from 'react';
import { CheckCircle2, Trash2, X } from 'lucide-react';
import {
  CEDAR_TREES_FEE_USD,
  EXPRESS_SHIPPING_FEE_USD,
  MONOGRAM_FEE_PER_PAIR_USD,
  STANDARD_SHIPPING_FEE_USD,
} from '../domain/pricing';
import { validateCheckoutForm } from '../domain/validation';
import {
  CartItem,
  CheckoutFormInput,
  OrderRecord,
  PaymentMethod,
  PricingBreakdown,
  ShippingTier,
} from '../types/shop';
import { ImageWithFallback } from './ImageWithFallback';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: readonly CartItem[];
  pricing: PricingBreakdown;
  shippingTier: ShippingTier;
  onChangeShippingTier: (tier: ShippingTier) => void;
  includeCedarTrees: boolean;
  onToggleCedarTrees: (enabled: boolean) => void;
  promoCode: string;
  onApplyPromoCode: (code: string) => void;
  onUpdateQuantity: (lineId: string, nextQty: number) => void;
  onRemoveItem: (lineId: string) => void;
  getMaxStockForItem: (item: CartItem) => number;
  onPlaceOrder: (form: CheckoutFormInput) => { ok: boolean; order?: OrderRecord; error?: string };
  onInspectOrder: (orderNumber: string) => void;
}

const INITIAL_FORM: CheckoutFormInput = {
  fullName: '',
  email: '',
  phone: '',
  streetAddress: '',
  city: '',
  postalCode: '',
  paymentMethod: PaymentMethod.CARD,
  cardLastFour: '',
};

export function CartDrawer({
  isOpen,
  onClose,
  items,
  pricing,
  shippingTier,
  onChangeShippingTier,
  includeCedarTrees,
  onToggleCedarTrees,
  promoCode,
  onApplyPromoCode,
  onUpdateQuantity,
  onRemoveItem,
  getMaxStockForItem,
  onPlaceOrder,
  onInspectOrder,
}: CartDrawerProps) {
  const [promoDraft, setPromoDraft] = useState(promoCode);
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [form, setForm] = useState<CheckoutFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    setPromoDraft(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleCheckoutSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError('');

    const validation = validateCheckoutForm(
      form,
      items.reduce((sum, item) => sum + item.quantity, 0),
      pricing.grandTotalUsd,
    );

    if (!validation.valid) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    setErrors({});
    const result = onPlaceOrder(form);
    if (!result.ok || !result.order) {
      setSubmitError(result.error ?? 'Unable to finalize order.');
      return;
    }

    setConfirmedOrder(result.order);
    setForm(INITIAL_FORM);
    setStep('confirmed');
  };

  const freeShippingProgress = Math.min(
    100,
    Math.round(
      ((pricing.freeShippingThresholdUsd - pricing.amountToFreeShippingUsd) /
        pricing.freeShippingThresholdUsd) *
        100,
    ),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <aside className="w-full max-w-[500px] bg-[#F7F5F2] h-full flex flex-col border-l border-[#DED8CE] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E2DDD5] flex items-center justify-between bg-[#F7F5F2]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1A1918]">
              {step === 'bag'
                ? 'Shopping Bag'
                : step === 'checkout'
                  ? 'Order Verification'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag drawer"
            className="p-2 text-[#4A4640] hover:text-[#1A1918] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6 py-4">
              <div className="bg-[#FFFFFF] border border-[#DED8CE] rounded-sm p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#2C5E3B] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#2C5E3B] font-medium">
                      Receipt &amp; Dispatch Queue
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#1A1918] mt-0.5">
                      Order {confirmedOrder.orderNumber} Confirmed
                    </h3>
                    <p className="text-sm text-[#4A4640] mt-1">
                      Confirmation recorded for {confirmedOrder.customerName} (
                      {confirmedOrder.customerEmail}).
                    </p>
                  </div>
                </div>

                <dl className="pt-4 border-t border-[#EFECE6] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#736D65]">Delivery Destination</dt>
                    <dd className="text-[#1A1918] text-right max-w-[240px]">
                      {confirmedOrder.shippingAddress}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#736D65]">Payment Method</dt>
                    <dd className="font-medium text-[#1A1918]">{confirmedOrder.paymentMethod}</dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#EFECE6] text-sm font-semibold">
                    <dt className="text-[#1A1918]">Total Settled</dt>
                    <dd className="font-mono-tabular text-[#1A1918]">
                      ${confirmedOrder.pricing.grandTotalUsd.toFixed(2)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const orderNo = confirmedOrder.orderNumber;
                    handleClose();
                    onInspectOrder(orderNo);
                  }}
                  className="w-full py-3 bg-[#1A1918] text-[#F7F5F2] text-sm font-medium rounded-sm hover:bg-[#6B2420] transition-colors cursor-pointer"
                >
                  Track Order Lifecycle ({confirmedOrder.orderNumber})
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-3 border border-[#DED8CE] bg-[#FFFFFF] text-[#1A1918] text-sm font-medium rounded-sm hover:bg-[#EFECE6] transition-colors cursor-pointer"
                >
                  Return to Collection
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl font-semibold text-[#1A1918]">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#4A4640] max-w-[34ch] mx-auto">
                Select a benchmade Oxford, Double Monk, Loafer, Derby, or Dress Boot to configure
                your UK size and width fitting.
              </p>
            </div>
          ) : step === 'bag' ? (
            <>
              <div className="bg-[#FFFFFF] border border-[#DED8CE] rounded-sm p-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#4A4640]">
                    {pricing.amountToFreeShippingUsd === 0
                      ? 'Complimentary insured courier unlocked'
                      : `Add $${pricing.amountToFreeShippingUsd.toFixed(2)} for complimentary insured courier`}
                  </span>
                  <span className="font-mono-tabular text-[#1A1918]">
                    ${pricing.freeShippingThresholdUsd}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#EFECE6] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#6B2420] transition-all duration-200"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>

              <div className="divide-y divide-[#E2DDD5] border-y border-[#E2DDD5]">
                {items.map((item) => {
                  const maxStock = getMaxStockForItem(item);
                  return (
                    <div key={item.lineId} className="py-4 flex gap-4">
                      <div className="w-24 h-20 bg-[#EDE8E0] rounded-sm overflow-hidden shrink-0 border border-[#E2DDD5]">
                        <ImageWithFallback
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#1A1918] truncate">
                            {item.productName}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.lineId)}
                            aria-label={`Remove ${item.productName}`}
                            className="text-[#736D65] hover:text-[#6B2420] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-[#5B564E] mt-0.5">
                          {item.variantName} · UK {item.ukSize.toFixed(1)} · {item.width.split(' ')[0]}
                        </p>
                        {item.monogram && (
                          <p className="text-xs font-mono-tabular text-[#6B2420] mt-0.5">
                            Sole Monogram: {item.monogram} (+${MONOGRAM_FEE_PER_PAIR_USD}/pair)
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-[#DED8CE] bg-[#FFFFFF] rounded-sm">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.lineId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="px-2.5 py-1 text-xs text-[#1A1918] cursor-pointer"
                            >
                              −
                            </button>
                            <span className="px-2.5 py-1 text-xs font-mono-tabular text-[#1A1918]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= maxStock}
                              onClick={() => onUpdateQuantity(item.lineId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="px-2.5 py-1 text-xs text-[#1A1918] disabled:text-[#A9A297] cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <p className="font-mono-tabular text-sm font-medium text-[#1A1918]">
                            ${(item.unitPriceUsd * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <label className="flex items-start gap-3 p-4 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCedarTrees}
                  onChange={(e) => onToggleCedarTrees(e.target.checked)}
                  className="mt-0.5 accent-[#6B2420]"
                />
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between font-medium text-[#1A1918]">
                    <span>Lasted Aromatic Cedar Shoe Trees</span>
                    <span className="font-mono-tabular">+${CEDAR_TREES_FEE_USD}.00</span>
                  </div>
                  <p className="text-[#5B564E] mt-0.5">
                    Draws moisture from calfskin lining and preserves toe spring between wears.
                  </p>
                </div>
              </label>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-[#4A4640]">
                  Delivery Tier
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onChangeShippingTier(ShippingTier.STANDARD)}
                    className={`p-3 border rounded-sm text-left text-xs transition-colors cursor-pointer ${
                      shippingTier === ShippingTier.STANDARD
                        ? 'border-[#1A1918] bg-[#FFFFFF]'
                        : 'border-[#DED8CE] bg-[#EFECE6]'
                    }`}
                  >
                    <p className="font-medium text-[#1A1918]">Standard Insured</p>
                    <p className="font-mono-tabular text-[#5B564E] mt-0.5">
                      {pricing.amountToFreeShippingUsd === 0
                        ? 'Complimentary'
                        : `$${STANDARD_SHIPPING_FEE_USD}.00`}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeShippingTier(ShippingTier.EXPRESS)}
                    className={`p-3 border rounded-sm text-left text-xs transition-colors cursor-pointer ${
                      shippingTier === ShippingTier.EXPRESS
                        ? 'border-[#1A1918] bg-[#FFFFFF]'
                        : 'border-[#DED8CE] bg-[#EFECE6]'
                    }`}
                  >
                    <p className="font-medium text-[#1A1918]">White-Glove Express</p>
                    <p className="font-mono-tabular text-[#5B564E] mt-0.5">
                      ${EXPRESS_SHIPPING_FEE_USD}.00
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="promo-code-input"
                  className="block text-xs font-medium uppercase tracking-wider text-[#4A4640]"
                >
                  Atelier Privilege Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoDraft}
                    onChange={(e) => setPromoDraft(e.target.value.toUpperCase())}
                    placeholder="ATELIER10 or BESPOKE15"
                    className="flex-1 px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-xs font-mono-tabular uppercase text-[#1A1918] placeholder:normal-case placeholder:font-sans placeholder:text-[#8A8378] focus:outline-none focus:border-[#6B2420]"
                  />
                  <button
                    type="button"
                    onClick={() => onApplyPromoCode(promoDraft)}
                    className="px-4 py-2 bg-[#1A1918] text-[#F7F5F2] text-xs font-medium rounded-sm hover:bg-[#6B2420] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {pricing.promoEvaluation && (
                  <p
                    className={`text-xs ${
                      pricing.promoEvaluation.valid ? 'text-[#2C5E3B]' : 'text-[#9B2C2C]'
                    }`}
                  >
                    {pricing.promoEvaluation.message}
                  </p>
                )}
              </div>
            </>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {submitError && (
                <div className="p-3 bg-[#FDECEC] border border-[#E5B4B4] text-xs text-[#8A1F1F] rounded-sm">
                  {submitError}
                </div>
              )}

              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#4A4640] mb-1">
                  Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                />
                {errors.fullName && (
                  <p className="text-xs text-[#9B2C2C] mt-1">{errors.fullName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-email" className="block text-xs font-medium text-[#4A4640] mb-1">
                    Email Address
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                  />
                  {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-[#4A4640] mb-1">
                    Contact Telephone
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                  />
                  {errors.phone && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="chk-street" className="block text-xs font-medium text-[#4A4640] mb-1">
                  Street Delivery Address
                </label>
                <input
                  id="chk-street"
                  type="text"
                  value={form.streetAddress}
                  onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                />
                {errors.streetAddress && (
                  <p className="text-xs text-[#9B2C2C] mt-1">{errors.streetAddress}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-[#4A4640] mb-1">
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                  />
                  {errors.city && <p className="text-xs text-[#9B2C2C] mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="chk-postal" className="block text-xs font-medium text-[#4A4640] mb-1">
                    Postal / ZIP Code
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm font-mono-tabular text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-[#9B2C2C] mt-1">{errors.postalCode}</p>
                  )}
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs font-medium text-[#4A4640]">Payment Settlement</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: PaymentMethod.CARD, label: 'Card' },
                    { id: PaymentMethod.BANK_WIRE, label: 'Bank Wire' },
                    { id: PaymentMethod.COD, label: 'COD' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setForm({ ...form, paymentMethod: option.id })}
                      className={`py-2 px-2 text-xs font-medium border rounded-sm cursor-pointer ${
                        form.paymentMethod === option.id
                          ? 'border-[#1A1918] bg-[#FFFFFF] text-[#1A1918]'
                          : 'border-[#DED8CE] bg-[#EFECE6] text-[#4A4640]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {errors.paymentMethod && (
                  <p className="text-xs text-[#9B2C2C]">{errors.paymentMethod}</p>
                )}

                {form.paymentMethod === PaymentMethod.CARD && (
                  <div className="pt-1">
                    <label
                      htmlFor="chk-last4"
                      className="block text-xs text-[#5B564E] mb-1"
                    >
                      Card Reference (Last 4 Digits)
                    </label>
                    <input
                      id="chk-last4"
                      type="text"
                      maxLength={4}
                      value={form.cardLastFour ?? ''}
                      onChange={(e) =>
                        setForm({ ...form, cardLastFour: e.target.value.replace(/\D/g, '') })
                      }
                      placeholder="4242"
                      className="w-36 px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm font-mono-tabular text-[#1A1918] focus:outline-none focus:border-[#6B2420]"
                    />
                    {errors.cardLastFour && (
                      <p className="text-xs text-[#9B2C2C] mt-1">{errors.cardLastFour}</p>
                    )}
                  </div>
                )}

                {form.paymentMethod === PaymentMethod.COD && (
                  <p className="text-xs text-[#5B564E]">
                    Cash on Delivery eligible up to $2,500.00 with signature verification.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>

        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 bg-[#FFFFFF] border-t border-[#E2DDD5] space-y-4">
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#4A4640]">
                <dt>Footwear Subtotal</dt>
                <dd className="font-mono-tabular text-[#1A1918]">
                  ${pricing.merchandiseSubtotalUsd.toFixed(2)}
                </dd>
              </div>
              {pricing.monogramTotalUsd > 0 && (
                <div className="flex justify-between text-[#4A4640]">
                  <dt>Sole Monogramming</dt>
                  <dd className="font-mono-tabular text-[#1A1918]">
                    ${pricing.monogramTotalUsd.toFixed(2)}
                  </dd>
                </div>
              )}
              {pricing.cedarTreesUsd > 0 && (
                <div className="flex justify-between text-[#4A4640]">
                  <dt>Cedar Shoe Trees</dt>
                  <dd className="font-mono-tabular text-[#1A1918]">
                    ${pricing.cedarTreesUsd.toFixed(2)}
                  </dd>
                </div>
              )}
              {pricing.discountUsd > 0 && (
                <div className="flex justify-between text-[#2C5E3B]">
                  <dt>Atelier Discount</dt>
                  <dd className="font-mono-tabular">-${pricing.discountUsd.toFixed(2)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#4A4640]">
                <dt>Courier ({shippingTier === ShippingTier.EXPRESS ? 'Express' : 'Standard'})</dt>
                <dd className="font-mono-tabular text-[#1A1918]">
                  {pricing.shippingUsd === 0 ? 'Complimentary' : `$${pricing.shippingUsd.toFixed(2)}`}
                </dd>
              </div>
              <div className="flex justify-between text-[#4A4640]">
                <dt>Estimated Duties &amp; Tax (8.25%)</dt>
                <dd className="font-mono-tabular text-[#1A1918]">${pricing.taxUsd.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EFECE6] text-sm font-semibold text-[#1A1918]">
                <dt>Grand Total</dt>
                <dd className="font-mono-tabular">${pricing.grandTotalUsd.toFixed(2)}</dd>
              </div>
            </dl>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 bg-[#1A1918] text-[#F7F5F2] text-sm font-medium rounded-sm hover:bg-[#6B2420] transition-colors cursor-pointer"
              >
                Proceed to Order Verification
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 border border-[#DED8CE] bg-[#EFECE6] text-[#1A1918] text-xs font-medium rounded-sm hover:bg-[#E2DDD5] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 bg-[#1A1918] text-[#F7F5F2] text-sm font-medium rounded-sm hover:bg-[#6B2420] transition-colors cursor-pointer"
                >
                  Confirm &amp; Place Order
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
