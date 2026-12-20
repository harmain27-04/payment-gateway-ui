import { useEffect, useRef } from 'react';
import { usePaymentStore } from '../store/paymentStore';
import { formatDateTime, formatMoney } from '../utils/format';
import { StatusPill } from './StatusPill';

// A native <dialog> gives us focus trapping, Esc to close and focus restore for free.
export function TransactionDetails() {
  const tx = usePaymentStore((s) => s.history.find((t) => t.id === s.selectedId));
  const select = usePaymentStore((s) => s.selectTransaction);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (tx && !dialog.open) dialog.showModal();
    if (!tx && dialog.open) dialog.close();
  }, [tx]);

  const rows: [string, string | number | undefined][] = tx
    ? [
        ['Transaction ID', tx.id],
        ['Amount', formatMoney(tx.amount, tx.currency)],
        ['Card', `${tx.cardType === 'unknown' ? 'Card' : tx.cardType} ending ${tx.cardLast4}`],
        ['Cardholder', tx.cardholderName],
        ['Attempts', tx.attempts],
        ['Started', formatDateTime(tx.createdAt)],
        ['Last update', formatDateTime(tx.updatedAt)],
        ['Reference', tx.reference],
        ['Reason', tx.reason],
      ]
    : [];

  return (
    <dialog ref={ref} className="details" aria-labelledby="tx-title" onClose={() => select(null)}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      {tx && (
        <div className="details-body">
          <div className="details-head">
            <h2 id="tx-title">Payment details</h2>
            <StatusPill status={tx.status} />
          </div>
          <dl>
            {rows.filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <button className="btn ghost" onClick={() => ref.current?.close()}>Close</button>
        </div>
      )}
    </dialog>
  );
}
