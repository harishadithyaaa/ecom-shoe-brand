export enum ShoeCategory {
  ALL = 'All',
  OXFORD = 'Oxford',
  MONK_STRAP = 'Monk Strap',
  LOAFER = 'Loafer',
  DERBY = 'Derby',
  BOOT = 'Boot',
}

export enum WidthFitting {
  D_NARROW = 'D (Narrow)',
  E_STANDARD = 'E (Standard)',
  F_WIDE = 'F (Wide)',
}

export enum LastShape {
  LAST_202 = '202 Classic Round',
  LAST_888 = '888 Sculpted Chisel',
  LAST_341 = '341 Elongated Almond',
}

export enum ShippingTier {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
}

export enum PaymentMethod {
  CARD = 'CARD',
  BANK_WIRE = 'BANK_WIRE',
  COD = 'COD',
}

export enum OrderStatus {
  CART_DRAFT = 'CART_DRAFT',
  CHECKOUT_PENDING = 'CHECKOUT_PENDING',
  CONFIRMED = 'CONFIRMED',
  LASTING = 'LASTING',
  QUALITY_CHECK = 'QUALITY_CHECK',
  DISPATCHED = 'DISPATCHED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface LeatherVariant {
  id: string;
  name: string;
  swatchHex: string;
  tannery: string;
  stockBySize: Record<string, number>;
}

export interface ShoeProduct {
  id: string;
  skuPrefix: string;
  name: string;
  subtitle: string;
  category: Exclude<ShoeCategory, ShoeCategory.ALL>;
  priceUsd: number;
  last: LastShape;
  construction: string;
  sole: string;
  heelHeightMm: number;
  imageUrl: string;
  description: string;
  featuredRank: number;
  variants: LeatherVariant[];
}

export interface CartItem {
  lineId: string;
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  ukSize: number;
  width: WidthFitting;
  unitPriceUsd: number;
  quantity: number;
  monogram?: string;
  imageUrl: string;
}

export interface PromoEvaluation {
  code: string;
  valid: boolean;
  discountRate: number;
  discountAmountUsd: number;
  message: string;
}

export interface PricingBreakdown {
  merchandiseSubtotalUsd: number;
  monogramTotalUsd: number;
  cedarTreesUsd: number;
  discountUsd: number;
  shippingUsd: number;
  taxUsd: number;
  grandTotalUsd: number;
  freeShippingThresholdUsd: number;
  amountToFreeShippingUsd: number;
  promoEvaluation: PromoEvaluation | null;
}

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  cardLastFour?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput | 'monogram' | 'cart', string>>;
}

export interface OrderRecord {
  orderNumber: string;
  status: OrderStatus;
  createdAtIso: string;
  updatedAtIso: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingTier: ShippingTier;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  pricing: PricingBreakdown;
  history: Array<{
    status: OrderStatus;
    timestampIso: string;
    note: string;
  }>;
}
