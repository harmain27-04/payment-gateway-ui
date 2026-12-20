import type { TransactionStatus } from '../types/payment';
import { statusLabel } from '../utils/format';

export const StatusPill = ({ status }: { status: TransactionStatus }) => (
  <span className={`pill pill-${status}`}>{statusLabel[status]}</span>
);
