export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';
export type Currency = 'INR' | 'USD';
export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';
export type TransactionStatus = Exclude<PaymentStatus, 'idle'>;

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type FormErrors = Partial<Record<keyof PaymentFormValues, string>>;

export interface PaymentPayload {
  transactionId: string;
  attempt: number;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
}

export type GatewayResponse =
  | { status: 'success'; reference: string }
  | { status: 'failed'; reason: string };

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: TransactionStatus;
  attempts: number;
  cardType: CardType;
  cardLast4: string;
  cardholderName: string;
  createdAt: number;
  updatedAt: number;
  reason?: string;
  reference?: string;
}
