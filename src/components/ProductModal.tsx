import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { UK_SIZES } from '../data/catalog';
import {
  buildSku,
  clampQuantity,
  findDefaultAvailableSize,
  formatUkSizeKey,
  getAvailableStock,
} from '../domain/inventory';
import { MONOGRAM_FEE_PER_PAIR_USD } from '../domain/pricing';
import { isValidMonogram, normalizeMonogram } from '../domain/validation';
import { CartItem, ShoeProduct, WidthFitting } from '../types/shop';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductModalProps {
  product: ShoeProduct | null;
  onClose: () => void;
  onAddToBag: (item: CartItem) => void;
}

const WIDTH_OPTIONS: readonly WidthFitting[] = [
  WidthFitting.D_NARROW,
  WidthFitting.E_STANDARD,
  WidthFitting.F_WIDE,
];

export function ProductModal({ product, onClose, onAddToBag }: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<number>(8.5);
  const [selectedWidth, setSelectedWidth] = useState<WidthFitting>(WidthFitting.E_STANDARD);
  const [quantity, setQuantity] = useState<number>(1);
  const [monogram, setMonogram] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  useEffect(() => {
    if (!product) {
      return;
    }
    const defaultVariant = product.variants[0]?.id ?? '';
    setSelectedVariantId(defaultVariant);
    setSelectedSize(findDefaultAvailableSize(product, defaultVariant));
    setSelectedWidth(WidthFitting.E_STANDARD);
    setQuantity(1);
    setMonogram('');
    setAddedFeedback(false);
  }, [product]);

  useEffect(() => {
    if (!product) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const availableStock = getAvailableStock(
    [product],
    product.id,
    activeVariant.id,
    selectedSize,
  );
  const sku = buildSku(product, activeVariant.id, selectedSize, selectedWidth);
  const safeQty = clampQuantity(quantity, availableStock);
  const cleanMonogram = normalizeMonogram(monogram);
  const monogramValid = isValidMonogram(monogram);

  const handleVariantChange = (variantId: string) => {
    setSelectedVariantId(variantId);
    const nextSize = findDefaultAvailableSize(product, variantId);
    setSelectedSize(nextSize);
    setQuantity(1);
    setAddedFeedback(false);
  };

  const handleSizeChange = (size: number) => {
    setSelectedSize(size);
    const nextStock = getAvailableStock([product], product.id, activeVariant.id, size);
    setQuantity((prev) => Math.max(1, Math.min(prev, Math.max(1, nextStock))));
    setAddedFeedback(false);
  };

  const handleAdd = () => {
    if (availableStock <= 0 || safeQty <= 0 || !monogramValid) {
      return;
    }
    onAddToBag({
      lineId: `${product.id}::${activeVariant.id}::${selectedSize.toFixed(1)}::${selectedWidth}::${cleanMonogram}`,
      productId: product.id,
      productName: product.name,
      variantId: activeVariant.id,
      variantName: activeVariant.name,
      ukSize: selectedSize,
      width: selectedWidth,
      unitPriceUsd: product.priceUsd,
      quantity: safeQty,
      monogram: cleanMonogram || undefined,
      imageUrl: product.imageUrl,
    });
    setAddedFeedback(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-[#F7F5F2] border border-[#DED8CE] rounded-sm w-full max-w-[1040px] max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#F7F5F2]/95 backdrop-blur-sm border-b border-[#E2DDD5]">
          <div className="text-xs uppercase tracking-wider text-[#5B564E] font-mono-tabular">
            {sku} <span aria-hidden="true">·</span> {product.last}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product configuration"
            className="p-2 text-[#4A4640] hover:text-[#1A1918] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-8">
          <div className="lg:col-span-6 space-y-6">
            <div className="aspect-[4/3] bg-[#EDE8E0] rounded-sm overflow-hidden border border-[#E2DDD5]">
              <ImageWithFallback
                src={product.imageUrl}
                alt={`${product.name} — ${activeVariant.name}`}
                fallbackTitle={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-[#FFFFFF] border border-[#E2DDD5] rounded-sm p-5 space-y-3 text-sm">
              <p className="text-xs uppercase tracking-widest text-[#6B2420] font-medium">
                Bench Specifications
              </p>
              <p className="text-[#4A4640] leading-relaxed">{product.description}</p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-[#EFECE6] text-xs">
                <div>
                  <dt className="text-[#736D65]">Tannery</dt>
                  <dd className="font-medium text-[#1A1918] mt-0.5">{activeVariant.tannery}</dd>
                </div>
                <div>
                  <dt className="text-[#736D65]">Construction</dt>
                  <dd className="font-medium text-[#1A1918] mt-0.5">{product.construction}</dd>
                </div>
                <div>
                  <dt className="text-[#736D65]">Outsole</dt>
                  <dd className="font-medium text-[#1A1918] mt-0.5">{product.sole}</dd>
                </div>
                <div>
                  <dt className="text-[#736D65]">Heel Stack</dt>
                  <dd className="font-mono-tabular font-medium text-[#1A1918] mt-0.5">
                    {product.heelHeightMm} mm
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#736D65] mb-1">
                  {product.category} <span aria-hidden="true">·</span> {product.last}
                </p>
                <h2
                  id="pdp-title"
                  className="font-display text-3xl font-semibold text-[#1A1918] leading-tight"
                >
                  {product.name}
                </h2>
                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <p className="font-mono-tabular text-xl font-semibold text-[#1A1918]">
                    ${product.priceUsd.toFixed(2)}
                  </p>
                  <p className="text-xs font-medium text-[#4A4640]">
                    {availableStock > 0
                      ? `${availableStock} pairs ready to dispatch (UK ${formatUkSizeKey(selectedSize)})`
                      : `Out of stock in UK ${formatUkSizeKey(selectedSize)}`}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#4A4640] mb-2.5">
                  Leather Finish: <span className="text-[#1A1918]">{activeVariant.name}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleVariantChange(variant.id)}
                        className={`flex items-center gap-2.5 px-3.5 py-2 border rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#1A1918] bg-[#FFFFFF] text-[#1A1918]'
                            : 'border-[#DED8CE] bg-[#EFECE6] text-[#4A4640] hover:border-[#948D82]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#D4CEC3]"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#4A4640]">
                    UK Size (5.5 – 13.0)
                  </span>
                  <span className="text-xs text-[#736D65]">US = UK + 1.0</span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {UK_SIZES.map((size) => {
                    const key = formatUkSizeKey(size);
                    const stock = activeVariant.stockBySize[key] ?? 0;
                    const isSelected = selectedSize === size;
                    const outOfStock = stock <= 0;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleSizeChange(size)}
                        aria-label={`UK size ${key}${outOfStock ? ' — Out of stock' : ` — ${stock} available`}`}
                        className={`py-2 text-xs font-mono-tabular rounded-sm border transition-colors ${
                          outOfStock
                            ? 'border-[#E6E1D8] bg-[#F2EFE9] text-[#A9A297] line-through cursor-not-allowed'
                            : isSelected
                              ? 'border-[#1A1918] bg-[#1A1918] text-[#F7F5F2] cursor-pointer'
                              : 'border-[#DED8CE] bg-[#FFFFFF] text-[#1A1918] hover:border-[#6B2420] cursor-pointer'
                        }`}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#4A4640] mb-2.5">
                  Width Fitting
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {WIDTH_OPTIONS.map((width) => {
                    const active = selectedWidth === width;
                    return (
                      <button
                        key={width}
                        type="button"
                        onClick={() => setSelectedWidth(width)}
                        className={`py-2 px-3 border rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1A1918] bg-[#FFFFFF] text-[#1A1918]'
                            : 'border-[#DED8CE] bg-[#EFECE6] text-[#4A4640] hover:border-[#948D82]'
                        }`}
                      >
                        {width}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label
                    htmlFor="monogram-input"
                    className="block text-xs font-medium uppercase tracking-wider text-[#4A4640] mb-1.5"
                  >
                    Sole Monogram (+${MONOGRAM_FEE_PER_PAIR_USD})
                  </label>
                  <input
                    id="monogram-input"
                    type="text"
                    maxLength={3}
                    value={monogram}
                    onChange={(e) => setMonogram(normalizeMonogram(e.target.value))}
                    placeholder="Optional (e.g. HMC)"
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#DED8CE] rounded-sm text-sm font-mono-tabular uppercase text-[#1A1918] placeholder:normal-case placeholder:font-sans placeholder:text-[#8A8378] focus:outline-none focus:border-[#6B2420]"
                  />
                  <p className="mt-1 text-[11px] text-[#736D65]">
                    Up to 3 letters brass-nailed into the waist.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="pdp-qty"
                    className="block text-xs font-medium uppercase tracking-wider text-[#4A4640] mb-1.5"
                  >
                    Quantity
                  </label>
                  <div className="flex items-center border border-[#DED8CE] bg-[#FFFFFF] rounded-sm w-fit">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={safeQty <= 1 || availableStock <= 0}
                      className="px-3.5 py-2 text-sm text-[#1A1918] disabled:text-[#A9A297] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span
                      id="pdp-qty"
                      className="px-4 py-2 text-sm font-mono-tabular text-[#1A1918] min-w-[2.5rem] text-center"
                    >
                      {availableStock > 0 ? safeQty : 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => clampQuantity(q + 1, availableStock))}
                      disabled={safeQty >= availableStock || availableStock <= 0}
                      className="px-3.5 py-2 text-sm text-[#1A1918] disabled:text-[#A9A297] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2DDD5] space-y-3">
              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={handleAdd}
                className="w-full py-3.5 px-6 bg-[#1A1918] text-[#F7F5F2] text-sm font-medium rounded-sm hover:bg-[#6B2420] disabled:bg-[#C7C1B7] disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : availableStock > 0 ? (
                  <span>
                    Add to Bag —{' '}
                    <span className="font-mono-tabular">
                      $
                      {(
                        (product.priceUsd + (cleanMonogram ? MONOGRAM_FEE_PER_PAIR_USD : 0)) *
                        safeQty
                      ).toFixed(2)}
                    </span>
                  </span>
                ) : (
                  <span>Unavailable in Selected Size</span>
                )}
              </button>
              <p className="text-xs text-[#5B564E] text-center">
                Includes cotton flannel dust bags and lifetime Northampton recrafting eligibility.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
