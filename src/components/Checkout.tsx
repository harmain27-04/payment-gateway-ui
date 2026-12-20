import { usePaymentForm } from '../hooks/usePaymentForm';
import { CardPreview } from './CardPreview';
import { PaymentForm } from './PaymentForm';

// Owns the form state so the preview and the form stay in sync.
export function Checkout() {
  const form = usePaymentForm();
  return (
    <>
      <CardPreview values={form.values} cardType={form.cardType} flipped={form.focusedField === 'cvv'} />
      <PaymentForm form={form} />
    </>
  );
}
