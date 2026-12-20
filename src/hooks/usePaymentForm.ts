import { useMemo, useState, type ChangeEvent, type FocusEvent } from 'react';
import type { PaymentFormValues } from '../types/payment';
import { detectCardType, digitsOnly, formatCardNumber, formatExpiry, validateForm } from '../utils/card';
import { sanitizeAmount } from '../utils/format';

type FieldName = keyof PaymentFormValues;

const initialValues: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

const formatters: Partial<Record<FieldName, (v: string) => string>> = {
  cardNumber: formatCardNumber,
  expiry: formatExpiry,
  cvv: (v) => digitsOnly(v).slice(0, 4),
  amount: sanitizeAmount,
};

export function usePaymentForm() {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [focusedField, setFocusedField] = useState<FieldName | null>(null);

  const allErrors = useMemo(() => validateForm(values), [values]);
  const cardType = detectCardType(values.cardNumber);

  // Only surface an error once the person has typed in, or left, that field.
  const errors = Object.fromEntries(
    Object.entries(allErrors).filter(([name, msg]) => touched[name as FieldName] && msg),
  ) as typeof allErrors;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const name = e.target.name as FieldName;
    const format = formatters[name];
    const value = format ? format(e.target.value) : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleFocus = (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFocusedField(e.target.name as FieldName);
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const name = e.target.name as FieldName;
    setTouched((t) => ({ ...t, [name]: true }));
    setFocusedField(null);
  };

  const isValid = Object.values(allErrors).every((msg) => !msg);

  return { values, errors, cardType, isValid, focusedField, handleChange, handleFocus, handleBlur };
}

export type PaymentFormApi = ReturnType<typeof usePaymentForm>;
