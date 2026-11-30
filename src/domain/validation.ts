import { CheckoutFormInput, PaymentMethod, ValidationResult } from '../types/shop';

export const COD_MAX_ORDER_TOTAL_USD = 2500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/;
const PHONE_DIGIT_MIN = 7;
const PHONE_DIGIT_MAX = 15;
const MONOGRAM_PATTERN = /^[A-Z]{1,3}$/;

export function normalizeMonogram(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
}

export function isValidMonogram(raw: string): boolean {
  const trimmed = raw.trim().toUpperCase();
  if (trimmed === '') {
    return true;
  }
  return MONOGRAM_PATTERN.test(trimmed);
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
  itemCount: number,
  grandTotalUsd: number,
): ValidationResult {
  const errors: ValidationResult['errors'] = {};

  if (itemCount <= 0) {
    errors.cart = 'Your bag must contain at least one pair before checkout.';
  }

  const name = input.fullName.trim();
  if (name.length < 2 || name.length > 80) {
    errors.fullName = 'Enter a full name between 2 and 80 characters.';
  }

  const email = input.email.trim();
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address for order confirmation.';
  }

  const phoneDigits = input.phone.replace(/\D/g, '');
  if (phoneDigits.length < PHONE_DIGIT_MIN || phoneDigits.length > PHONE_DIGIT_MAX) {
    errors.phone = 'Enter a valid contact telephone number (7 to 15 digits).';
  }

  const street = input.streetAddress.trim();
  if (street.length < 5 || street.length > 140) {
    errors.streetAddress = 'Enter a complete street delivery address.';
  }

  const city = input.city.trim();
  if (city.length < 2 || city.length > 60) {
    errors.city = 'Enter a valid city or town.';
  }

  const postal = input.postalCode.trim();
  if (!POSTAL_PATTERN.test(postal)) {
    errors.postalCode = 'Enter a valid postal or ZIP code.';
  }

  if (input.paymentMethod === PaymentMethod.CARD) {
    const digits = (input.cardLastFour ?? '').replace(/\D/g, '');
    if (digits.length !== 4) {
      errors.cardLastFour = 'Enter the final 4 digits of your payment card.';
    }
  }

  if (input.paymentMethod === PaymentMethod.COD && grandTotalUsd > COD_MAX_ORDER_TOTAL_USD) {
    errors.paymentMethod = `Cash on Delivery is capped at $${COD_MAX_ORDER_TOTAL_USD.toFixed(2)}. Select Card or Bank Wire.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
