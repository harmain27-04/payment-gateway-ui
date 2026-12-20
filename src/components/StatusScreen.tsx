import { useEffect, useRef } from 'react';
import { useLeaveWarning } from '../hooks/useLeaveWarning';
import { useSlowNotice } from '../hooks/useSlowNotice';
import { usePaymentStore } from '../store/paymentStore';
import { MAX_ATTEMPTS, SLOW_NOTICE_MS } from '../utils/constants';
import { formatMoney } from '../utils/format';
import { AttemptDots } from './AttemptDots';

export function StatusScreen() {
  const status = usePaymentStore((s) => s.status);
  const current = usePaymentStore((s) => s.current);
  const attempt = usePaymentStore((s) => s.attempt);
  const retryPayment = usePaymentStore((s) => s.retryPayment);
  const reset = usePaymentStore((s) => s.reset);

  // Move focus to the new heading whenever the outcome changes, so keyboard
  // and screen-reader users land on the result instead of a vanished button.
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), [status]);

  const slow = useSlowNotice(status === 'processing', SLOW_NOTICE_MS);
  useLeaveWarning(status === 'processing');

  if (!current) return null;
  const amount = formatMoney(current.amount, current.currency);
  const outOfRetries = attempt >= MAX_ATTEMPTS;
  const heading = (text: string) => (
    <h2 ref={headingRef} tabIndex={-1}>
      {text}
    </h2>
  );

  if (status === 'processing') {
    return (
      <section className="panel result area-main" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        {heading(`Processing ${amount}`)}
        <AttemptDots attempt={attempt} />
        <p>Attempt {attempt} of {MAX_ATTEMPTS}. Please keep this page open.</p>
        {slow && <p className="notice">This is taking longer than usual. We'll stop waiting shortly, and you can try again.</p>}
      </section>
    );
  }

  if (status === 'success') {
    return (
      <section className="panel result area-main">
        <div className="icon icon-ok" aria-hidden="true">✓</div>
        {heading('Payment received')}
        <p>{amount} was paid with your {current.cardType === 'unknown' ? '' : current.cardType + ' '}card ending {current.cardLast4}.</p>
        <p className="meta">Reference {current.reference}</p>
        <button className="btn primary" onClick={reset}>Make another payment</button>
      </section>
    );
  }

  const timedOut = status === 'timeout';
  return (
    <section className="panel result area-main">
      <div className="icon icon-bad" aria-hidden="true">!</div>
      {heading(timedOut ? "The bank didn't answer" : "Payment didn't go through")}
      <AttemptDots attempt={attempt} tone="bad" />
      <p>{current.reason}</p>
      <p>
        {outOfRetries
          ? `We've tried ${MAX_ATTEMPTS} times and it still isn't working. You haven't been charged. Try a different card or come back a little later.`
          : `Attempt ${attempt} of ${MAX_ATTEMPTS}. You haven't been charged.`}
      </p>
      <div className="actions">
        <button className="btn primary" onClick={() => void retryPayment()} disabled={outOfRetries}>
          {outOfRetries ? 'No retries left' : 'Try again'}
        </button>
        <button className="btn ghost" onClick={reset}>Start over</button>
      </div>
    </section>
  );
}
