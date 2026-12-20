import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { processPayment } from '../services/mockGateway';
import type { PaymentFormValues, PaymentPayload, PaymentStatus, Transaction } from '../types/payment';
import { detectCardType, digitsOnly } from '../utils/card';
import { CLIENT_TIMEOUT_MS, MAX_ATTEMPTS } from '../utils/constants';

interface PaymentState {
  status: PaymentStatus;
  current: Transaction | null;
  attempt: number;
  history: Transaction[];
  selectedId: string | null;
  // Kept in memory only (never persisted) so a retry can resend the same details.
  lastPayload: PaymentPayload | null;
  submitPayment: (values: PaymentFormValues) => Promise<void>;
  retryPayment: () => Promise<void>;
  reset: () => void;
  selectTransaction: (id: string | null) => void;
}

// Same id => replace the entry, so retries never create duplicates.
const upsert = (list: Transaction[], tx: Transaction) =>
  list.some((t) => t.id === tx.id) ? list.map((t) => (t.id === tx.id ? tx : t)) : [tx, ...list];

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => {
      async function attemptPayment(payload: PaymentPayload) {
        if (get().status === 'processing') return; // no double submits

        set({
          status: 'processing',
          attempt: payload.attempt,
          lastPayload: payload,
          current: { ...get().current!, status: 'processing', attempts: payload.attempt, reason: undefined },
        });

        const finish = (status: 'success' | 'failed' | 'timeout', extra: { reason?: string; reference?: string } = {}) => {
          const tx: Transaction = { ...get().current!, status, attempts: payload.attempt, updatedAt: Date.now(), ...extra };
          set((s) => ({ status, current: tx, history: upsert(s.history, tx) }));
        };

        if (!navigator.onLine) {
          finish('failed', { reason: "You're offline. Reconnect to the internet and try again." });
          return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);
        try {
          const res = await processPayment(payload, controller.signal);
          if (res.status === 'success') finish('success', { reference: res.reference });
          else finish('failed', { reason: res.reason });
        } catch (e) {
          if (isAbort(e)) finish('timeout', { reason: "The bank didn't respond in time." });
          else finish('failed', { reason: "We couldn't reach the payment service. Check your connection and try again." });
        } finally {
          clearTimeout(timer);
        }
      }

      return {
        status: 'idle',
        current: null,
        attempt: 0,
        history: [],
        selectedId: null,
        lastPayload: null,

        submitPayment: async (values) => {
          const now = Date.now();
          const id = crypto.randomUUID(); // one id for the whole payment, reused on retries
          const tx: Transaction = {
            id,
            amount: Number(values.amount),
            currency: values.currency,
            status: 'processing',
            attempts: 0,
            cardType: detectCardType(values.cardNumber),
            cardLast4: digitsOnly(values.cardNumber).slice(-4),
            cardholderName: values.cardholderName.trim(),
            createdAt: now,
            updatedAt: now,
          };
          set({ current: tx });
          await attemptPayment({
            transactionId: id,
            attempt: 1,
            cardholderName: tx.cardholderName,
            cardNumber: digitsOnly(values.cardNumber),
            expiry: values.expiry,
            cvv: values.cvv,
            amount: tx.amount,
            currency: tx.currency,
          });
        },

        retryPayment: async () => {
          const { lastPayload, attempt, status } = get();
          const retryable = status === 'failed' || status === 'timeout';
          if (!lastPayload || !retryable || attempt >= MAX_ATTEMPTS) return;
          await attemptPayment({ ...lastPayload, attempt: attempt + 1 });
        },

        reset: () => set({ status: 'idle', current: null, attempt: 0, lastPayload: null }),
        selectTransaction: (id) => set({ selectedId: id }),
      };
    },
    { name: 'pocketbook-history', partialize: (s) => ({ history: s.history }) },
  ),
);
