import { Checkout } from './components/Checkout';
import { StatusScreen } from './components/StatusScreen';
import { TransactionDetails } from './components/TransactionDetails';
import { TransactionHistory } from './components/TransactionHistory';
import { usePaymentStore } from './store/paymentStore';

export default function App() {
  const status = usePaymentStore((s) => s.status);
  return (
    <div className="shell">
      <header className="top">
        <span className="brand">Pocketbook Pay</span>
        
      </header>
      <main className="layout">
        {status === 'idle' ? <Checkout /> : <StatusScreen />}
        <TransactionHistory />
      </main>
      <TransactionDetails />
    </div>
  );
}
