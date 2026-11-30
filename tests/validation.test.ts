import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COD_MAX_ORDER_TOTAL_USD,
  isValidMonogram,
  normalizeMonogram,
  validateCheckoutForm,
} from '../src/domain/validation.ts';
import { CheckoutFormInput, PaymentMethod } from '../src/types/shop.ts';

function makeValidForm(overrides: Partial<CheckoutFormInput> = {}): CheckoutFormInput {
  return {
    fullName: 'Julian Sterling',
    email: 'julian.sterling@example.com',
    phone: '+44 20 7946 0958',
    streetAddress: '18 Jermyn Street',
    city: 'London',
    postalCode: 'SW1Y 6HP',
    paymentMethod: PaymentMethod.CARD,
    cardLastFour: '4242',
    ...overrides,
  };
}

test('Monogram normalization and 3-character boundary validation', () => {
  assert.equal(normalizeMonogram(' h.m.c! '), 'HMC');
  assert.equal(normalizeMonogram('abcd'), 'ABC');
  assert.equal(isValidMonogram(''), true);
  assert.equal(isValidMonogram('J'), true);
  assert.equal(isValidMonogram('JRS'), true);
  assert.equal(isValidMonogram('JRST'), false);
  assert.equal(isValidMonogram('12'), false);
});

test('Checkout form rejects empty cart and malformed contact fields', () => {
  const result = validateCheckoutForm(
    makeValidForm({
      fullName: 'A',
      email: 'invalid-email',
      phone: '123',
      postalCode: '!',
      cardLastFour: '12',
    }),
    0,
    685,
  );

  assert.equal(result.valid, false);
  assert.ok(result.errors.cart);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.postalCode);
  assert.ok(result.errors.cardLastFour);
});

test('Boundary Value Analysis: Cash on Delivery ceiling at $2,500.00', () => {
  const atLimit = validateCheckoutForm(
    makeValidForm({ paymentMethod: PaymentMethod.COD }),
    3,
    COD_MAX_ORDER_TOTAL_USD,
  );
  assert.equal(atLimit.valid, true);

  const aboveLimit = validateCheckoutForm(
    makeValidForm({ paymentMethod: PaymentMethod.COD }),
    4,
    COD_MAX_ORDER_TOTAL_USD + 0.01,
  );
  assert.equal(aboveLimit.valid, false);
  assert.ok(aboveLimit.errors.paymentMethod);
});
