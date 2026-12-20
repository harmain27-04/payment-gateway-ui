import type { GatewayResponse, PaymentPayload } from '../types/payment';

const PROCESSING_MS = 2000;
const SLOW_RESPONSE_MS = 8000;

const FAIL_REASONS = [
  'Insufficient funds',
  'The bank declined this card',
  'Card flagged for unusual activity',
];

/**
 * Pretends to be a payment gateway.
 * ~60% success, ~25% failure with a reason, ~15% a reply that only arrives after 8s.
 * Rejects with an AbortError as soon as the caller's signal fires.
 */
export function processPayment(payload: PaymentPayload, signal: AbortSignal): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    const abortError = () => new DOMException('Request aborted', 'AbortError');
    if (signal.aborted) return reject(abortError());

    const roll = Math.random();
    let delay = PROCESSING_MS;
    let response: GatewayResponse;

    if (roll < 0.6) {
      response = { status: 'success', reference: `PB-${payload.transactionId.slice(0, 8).toUpperCase()}` };
    } else if (roll < 0.85) {
      response = { status: 'failed', reason: FAIL_REASONS[Math.floor(Math.random() * FAIL_REASONS.length)] };
    } else {
      delay = SLOW_RESPONSE_MS;
      response = { status: 'failed', reason: 'Gateway replied too late' };
    }

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve(response);
    }, delay);

    function onAbort() {
      clearTimeout(timer);
      reject(abortError());
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}
