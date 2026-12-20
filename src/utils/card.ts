import type { CardType, FormErrors, PaymentFormValues } from '../types/payment';

export const digitsOnly = (v: string) => v.replace(/\D/g, '');

export function detectCardType(number: string): CardType {
  const n = digitsOnly(number);
  if (/^3[47]/.test(n)) return 'amex';
  if (/^4/.test(n)) return 'visa';
  if (/^(5[1-5]|2(22[1-9]|2[3-9]\d|[3-6]\d\d|7[01]\d|720))/.test(n)) return 'mastercard';
  return 'unknown';
}

const cardLength = (type: CardType) => (type === 'amex' ? 15 : 16);
const cvvLength = (type: CardType) => (type === 'amex' ? 4 : 3);

export function formatCardNumber(value: string): string {
  const max = cardLength(detectCardType(value));
  return digitsOnly(value).slice(0, max).replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(value: string): string {
  const d = digitsOnly(value).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

// For the live preview: always show 16 slots, filled in as the user types.
export function previewNumber(value: string): string {
  return digitsOnly(value).padEnd(16, '•').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function validateName(v: string): string {
  const name = v.trim();
  if (!name) return 'Enter the name printed on the card';
  if (name.length < 2 || !/^[a-zA-Z .'-]+$/.test(name)) return 'Use letters only, as it appears on the card';
  return '';
}

export function validateCardNumber(v: string): string {
  const digits = digitsOnly(v);
  const need = cardLength(detectCardType(v));
  if (!digits) return 'Enter your card number';
  if (digits.length < need) return `Card number needs ${need} digits`;
  if (!passesLuhn(digits)) return "This card number doesn't look right. Check for a typo";
  return '';
}

export function validateExpiry(v: string): string {
  if (!/^\d{2}\/\d{2}$/.test(v)) return 'Enter the expiry as MM/YY';
  const [month, year] = v.split('/').map(Number);
  if (month < 1 || month > 12) return 'Month must be between 01 and 12';
  // A card is valid through the last day of its expiry month.
  if (new Date(2000 + year, month, 1) <= new Date()) return 'This card has expired';
  return '';
}

export function validateCvv(v: string, type: CardType): string {
  const len = cvvLength(type);
  if (!/^\d+$/.test(v) || v.length !== len) return `CVV is ${len} digits${type === 'amex' ? ' for American Express' : ''}`;
  return '';
}

export function validateAmount(v: string): string {
  if (!v) return 'Enter the amount you want to pay';
  if (!/^\d+(\.\d{1,2})?$/.test(v) || Number(v) <= 0) return 'Enter an amount greater than zero';
  if (Number(v) > 200000) return 'That is above the limit for a single payment';
  return '';
}

export function validateForm(values: PaymentFormValues): FormErrors {
  return {
    amount: validateAmount(values.amount),
    cardholderName: validateName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, detectCardType(values.cardNumber)),
  };
}
