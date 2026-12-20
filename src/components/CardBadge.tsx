import type { CardType } from '../types/payment';

const names: Record<Exclude<CardType, 'unknown'>, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
};

export function CardBadge({ type }: { type: CardType }) {
  if (type === 'unknown') return null;
  return (
    <span className={`badge badge-${type}`} aria-label={`${names[type]} card detected`}>
      {type === 'mastercard' && <span className="mc-dots" aria-hidden="true" />}
      {names[type]}
    </span>
  );
}
