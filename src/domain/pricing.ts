import { CartItem, PricingBreakdown, PromoEvaluation, ShippingTier } from '../types/shop';

export const FREE_SHIPPING_THRESHOLD_USD = 450;
export const STANDARD_SHIPPING_FEE_USD = 25;
export const EXPRESS_SHIPPING_FEE_USD = 45;
export const MONOGRAM_FEE_PER_PAIR_USD = 35;
export const CEDAR_TREES_FEE_USD = 65;
export const TAX_RATE = 0.0825;

interface PromoRule {
  rate: number;
  minSubtotalUsd: number;
  label: string;
}

const PROMO_RULES: Record<string, PromoRule> = {
  ATELIER10: {
    rate: 0.1,
    minSubtotalUsd: 400,
    label: '10% Atelier Privilege',
  },
  BESPOKE15: {
    rate: 0.15,
    minSubtotalUsd: 900,
    label: '15% Collector Tier',
  },
};

export function roundCurrency(amount: number): number {
  if (!Number.isFinite(amount)) {
    return 0;
  }
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function evaluatePromoCode(
  rawCode: string,
  merchandiseSubtotalUsd: number,
): PromoEvaluation {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      code: '',
      valid: false,
      discountRate: 0,
      discountAmountUsd: 0,
      message: 'Enter a privilege code to apply.',
    };
  }

  const rule = PROMO_RULES[normalized];
  if (!rule) {
    return {
      code: normalized,
      valid: false,
      discountRate: 0,
      discountAmountUsd: 0,
      message: `Code "${normalized}" is not recognized.`,
    };
  }

  if (merchandiseSubtotalUsd < rule.minSubtotalUsd) {
    return {
      code: normalized,
      valid: false,
      discountRate: 0,
      discountAmountUsd: 0,
      message: `${normalized} requires a minimum shoe subtotal of $${rule.minSubtotalUsd.toFixed(2)}.`,
    };
  }

  const discountAmountUsd = roundCurrency(merchandiseSubtotalUsd * rule.rate);
  return {
    code: normalized,
    valid: true,
    discountRate: rule.rate,
    discountAmountUsd,
    message: `${rule.label} applied (-$${discountAmountUsd.toFixed(2)}).`,
  };
}

export function calculateShippingFee(
  merchandiseAndAddonsSubtotalUsd: number,
  tier: ShippingTier,
  hasItems: boolean,
): number {
  if (!hasItems) {
    return 0;
  }
  if (tier === ShippingTier.EXPRESS) {
    return EXPRESS_SHIPPING_FEE_USD;
  }
  return merchandiseAndAddonsSubtotalUsd >= FREE_SHIPPING_THRESHOLD_USD
    ? 0
    : STANDARD_SHIPPING_FEE_USD;
}

export function calculateOrderPricing(params: {
  items: readonly CartItem[];
  shippingTier: ShippingTier;
  includeCedarTrees: boolean;
  promoCode?: string;
}): PricingBreakdown {
  const { items, shippingTier, includeCedarTrees, promoCode = '' } = params;

  const merchandiseSubtotalUsd = roundCurrency(
    items.reduce((sum, item) => sum + item.unitPriceUsd * item.quantity, 0),
  );

  const monogramTotalUsd = roundCurrency(
    items.reduce(
      (sum, item) => sum + (item.monogram ? MONOGRAM_FEE_PER_PAIR_USD * item.quantity : 0),
      0,
    ),
  );

  const hasItems = items.length > 0 && merchandiseSubtotalUsd > 0;
  const cedarTreesUsd = hasItems && includeCedarTrees ? CEDAR_TREES_FEE_USD : 0;

  const promoEvaluation = promoCode.trim()
    ? evaluatePromoCode(promoCode, merchandiseSubtotalUsd)
    : null;

  const discountUsd = promoEvaluation?.valid ? promoEvaluation.discountAmountUsd : 0;
  const preShippingSubtotal = roundCurrency(
    Math.max(0, merchandiseSubtotalUsd + monogramTotalUsd + cedarTreesUsd - discountUsd),
  );

  const shippingUsd = calculateShippingFee(
    roundCurrency(merchandiseSubtotalUsd + monogramTotalUsd + cedarTreesUsd),
    shippingTier,
    hasItems,
  );

  const taxUsd = roundCurrency(preShippingSubtotal * TAX_RATE);
  const grandTotalUsd = roundCurrency(preShippingSubtotal + shippingUsd + taxUsd);

  const amountToFreeShippingUsd = hasItems
    ? roundCurrency(
        Math.max(
          0,
          FREE_SHIPPING_THRESHOLD_USD - (merchandiseSubtotalUsd + monogramTotalUsd + cedarTreesUsd),
        ),
      )
    : FREE_SHIPPING_THRESHOLD_USD;

  return {
    merchandiseSubtotalUsd,
    monogramTotalUsd,
    cedarTreesUsd,
    discountUsd,
    shippingUsd,
    taxUsd,
    grandTotalUsd,
    freeShippingThresholdUsd: FREE_SHIPPING_THRESHOLD_USD,
    amountToFreeShippingUsd,
    promoEvaluation,
  };
}
