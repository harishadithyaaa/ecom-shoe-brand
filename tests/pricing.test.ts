import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateOrderPricing,
  calculateShippingFee,
  evaluatePromoCode,
} from '../src/domain/pricing.ts';
import { CartItem, ShippingTier, WidthFitting } from '../src/types/shop.ts';

function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    lineId: 'test-line',
    productId: 'mayfair-cap-toe-oxford',
    productName: 'The Mayfair Cap-Toe Oxford',
    variantId: 'black-museum-calf',
    variantName: 'Black Museum Calf',
    ukSize: 8.5,
    width: WidthFitting.E_STANDARD,
    unitPriceUsd: 685,
    quantity: 1,
    imageUrl: '/src/assets/images/shoe_mayfair_oxford_1796019722831.jpg',
    ...overrides,
  };
}

test('Boundary Value Analysis: Standard shipping fee around $450.00 threshold', () => {
  assert.equal(calculateShippingFee(0, ShippingTier.STANDARD, false), 0);
  assert.equal(calculateShippingFee(449.99, ShippingTier.STANDARD, true), 25);
  assert.equal(calculateShippingFee(450.0, ShippingTier.STANDARD, true), 0);
  assert.equal(calculateShippingFee(450.01, ShippingTier.STANDARD, true), 0);
});

test('Decision Table: Express shipping always charges $45 regardless of threshold', () => {
  assert.equal(calculateShippingFee(300, ShippingTier.EXPRESS, true), 45);
  assert.equal(calculateShippingFee(450, ShippingTier.EXPRESS, true), 45);
  assert.equal(calculateShippingFee(1500, ShippingTier.EXPRESS, true), 45);
});

test('Boundary Value Analysis: Promo code minimum spend thresholds', () => {
  const belowMin = evaluatePromoCode('ATELIER10', 399.99);
  assert.equal(belowMin.valid, false);
  assert.equal(belowMin.discountAmountUsd, 0);

  const exactMin = evaluatePromoCode('atelier10', 400.0);
  assert.equal(exactMin.valid, true);
  assert.equal(exactMin.discountAmountUsd, 40.0);

  const bespokeBelow = evaluatePromoCode('BESPOKE15', 899.99);
  assert.equal(bespokeBelow.valid, false);

  const bespokeExact = evaluatePromoCode('BESPOKE15', 900.0);
  assert.equal(bespokeExact.valid, true);
  assert.equal(bespokeExact.discountAmountUsd, 135.0);
});

test('Decision Table: Full order pricing with monogram, cedar trees, promo, and express shipping', () => {
  const item = makeCartItem({ unitPriceUsd: 685, quantity: 1, monogram: 'HMC' });
  const breakdown = calculateOrderPricing({
    items: [item],
    shippingTier: ShippingTier.EXPRESS,
    includeCedarTrees: true,
    promoCode: 'ATELIER10',
  });

  assert.equal(breakdown.merchandiseSubtotalUsd, 685);
  assert.equal(breakdown.monogramTotalUsd, 35);
  assert.equal(breakdown.cedarTreesUsd, 65);
  assert.equal(breakdown.discountUsd, 68.5);
  assert.equal(breakdown.shippingUsd, 45);
  // Pre-shipping taxable base = 685 + 35 + 65 - 68.5 = 716.50; 8.25% tax = 59.11
  assert.equal(breakdown.taxUsd, 59.11);
  assert.equal(breakdown.grandTotalUsd, 820.61);
});

test('Empty bag returns zero totals and full $450.00 gap to complimentary shipping', () => {
  const breakdown = calculateOrderPricing({
    items: [],
    shippingTier: ShippingTier.STANDARD,
    includeCedarTrees: true,
    promoCode: 'ATELIER10',
  });

  assert.equal(breakdown.merchandiseSubtotalUsd, 0);
  assert.equal(breakdown.cedarTreesUsd, 0);
  assert.equal(breakdown.shippingUsd, 0);
  assert.equal(breakdown.grandTotalUsd, 0);
  assert.equal(breakdown.amountToFreeShippingUsd, 450);
});
