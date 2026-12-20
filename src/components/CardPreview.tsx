import type { CardType, PaymentFormValues } from '../types/payment';
import { previewNumber } from '../utils/card';
import { CardBadge } from './CardBadge';

interface Props {
  values: Pick<PaymentFormValues, 'cardNumber' | 'cardholderName' | 'expiry' | 'cvv'>;
  cardType: CardType;
  flipped: boolean; // true while the CVV field is focused
}

export function CardPreview({ values, cardType, flipped }: Props) {
  return (
    <div className={`card-scene area-preview${flipped ? ' flipped' : ''}`} data-type={cardType} aria-hidden="true">
      <div className="card-flip">
        <div className="credit-card">
          <div className="cc-top">
            <span className="chip" />
            <CardBadge type={cardType} />
          </div>
          <p className="cc-number">{previewNumber(values.cardNumber)}</p>
          <div className="cc-bottom">
            <div>
              <span className="cc-label">Cardholder</span>
              <span className="cc-value">{values.cardholderName.trim() || 'Your name'}</span>
            </div>
            <div>
              <span className="cc-label">Expires</span>
              <span className="cc-value">{values.expiry || 'MM/YY'}</span>
            </div>
          </div>
        </div>
        <div className="credit-card back">
          <div className="stripe" />
          <p className="cvv-strip">{'•'.repeat(values.cvv.length) || 'CVV'}</p>
        </div>
      </div>
    </div>
  );
}
