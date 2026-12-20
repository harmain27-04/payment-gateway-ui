import type { FormEvent } from 'react';
import type { PaymentFormApi } from '../hooks/usePaymentForm';
import { usePaymentStore } from '../store/paymentStore';
import { formatMoney } from '../utils/format';
import { CardInput } from './CardInput';
import { Field } from './Field';

export function PaymentForm({ form }: { form: PaymentFormApi }) {
  const { values, errors, cardType, isValid, handleChange, handleFocus, handleBlur } = form;
  const status = usePaymentStore((s) => s.status);
  const submitPayment = usePaymentStore((s) => s.submitPayment);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValid || status === 'processing') return; // blocks double submits
    void submitPayment(values);
  };

  const common = { onChange: handleChange, onFocus: handleFocus, onBlur: handleBlur };

  return (
    <section className="panel area-main" aria-labelledby="checkout-title">
      <h1 id="checkout-title">Pay with card</h1>
      <p className="sub">Fill in your card details and we'll take it from there.</p>

      <form onSubmit={onSubmit} noValidate>
        <div className="amount-row">
          <div className="field">
            <label htmlFor="currency">Currency</label>
            <div className="control">
              <select id="currency" name="currency" value={values.currency} {...common}>
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>
          <Field id="amount" name="amount" label="Amount" inputMode="decimal" placeholder="0.00" autoFocus
            value={values.amount} error={errors.amount} {...common} />
        </div>

        <Field id="cardholderName" name="cardholderName" label="Name on card" autoComplete="cc-name"
          placeholder="As printed on the card" value={values.cardholderName} error={errors.cardholderName} {...common} />

        <CardInput cardType={cardType} value={values.cardNumber} error={errors.cardNumber} {...common} />

        <div className="row">
          <Field id="expiry" name="expiry" label="Expiry" inputMode="numeric" autoComplete="cc-exp"
            placeholder="MM/YY" value={values.expiry} error={errors.expiry} {...common} />
          <Field id="cvv" name="cvv" label="CVV" inputMode="numeric" autoComplete="cc-csc" type="password"
            placeholder={cardType === 'amex' ? '4 digits' : '3 digits'} value={values.cvv} error={errors.cvv} {...common} />
        </div>

        <button className="btn primary" type="submit" disabled={!isValid || status === 'processing'}>
          {isValid ? `Pay ${formatMoney(Number(values.amount), values.currency)}` : 'Pay'}
        </button>
      </form>
    </section>
  );
}
