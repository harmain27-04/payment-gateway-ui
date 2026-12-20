import { usePaymentStore } from '../store/paymentStore';
import { formatDateTime, formatMoney, shortId } from '../utils/format';
import { StatusPill } from './StatusPill';

export function TransactionHistory() {
  const history = usePaymentStore((s) => s.history);
  const select = usePaymentStore((s) => s.selectTransaction);

  return (
    <section className="panel area-history" aria-labelledby="history-title">
      <h2 id="history-title">Recent payments</h2>
      {history.length === 0 ? (
        <p className="empty">Nothing here yet. Your payments will show up once you make one.</p>
      ) : (
        <ul className="tx-list">
          {history.map((t) => (
            <li key={t.id}>
              <button className="tx" onClick={() => select(t.id)}>
                <span className="tx-main">
                  <strong>{formatMoney(t.amount, t.currency)}</strong>
                  <StatusPill status={t.status} />
                </span>
                <span className="tx-sub">#{shortId(t.id)} · {formatDateTime(t.updatedAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
