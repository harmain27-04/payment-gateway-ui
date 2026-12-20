import type { CardType } from '../types/payment';
import { CardBadge } from './CardBadge';
import { Field, type FieldProps } from './Field';

type Props = Omit<FieldProps, 'id' | 'label' | 'adornment'> & { cardType: CardType };

// The card number field: auto-formatting happens in the form hook, the badge is shown here.
export function CardInput({ cardType, ...rest }: Props) {
  return (
    <Field
      id="cardNumber"
      name="cardNumber"
      label="Card number"
      inputMode="numeric"
      autoComplete="cc-number"
      placeholder="4242 4242 4242 4242"
      adornment={<CardBadge type={cardType} />}
      {...rest}
    />
  );
}
