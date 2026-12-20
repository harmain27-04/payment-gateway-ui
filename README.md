# Pocketbook Pay

A card payment UI I built for the DScribe React.js intern assignment. It uses React, TypeScript and Zustand. There is no real payment SDK. The "bank" is a small mock service inside the frontend that succeeds, fails or times out at random.

- **Live app:** https://payment-gate-way-ui.netlify.app/
- **Repo:** https://github.com/harmain27-04/payment-gateway-ui

## Running it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

Test card: `4242 4242 4242 4242`, any future expiry (for example `12/30`), CVV `123`.
For Amex, try `3782 8224 6310 005` with a 4-digit CVV. For Mastercard, try `5555 5555 5555 4444`.

Chrome says autofill is disabled on `http://localhost` because it isn't https. That is normal and doesn't appear on the deployed site.

## What it does

**Form and card handling**
- Errors show per field, as you type or when you leave the field, never all at once on submit
- The Pay button stays disabled until every field is valid
- The card number is spaced every 4 digits and the card type (Visa, Mastercard, Amex) is detected from the first digits and shown as a badge
- A Luhn check catches mistyped card numbers
- Expiry rejects past dates. CVV is 3 digits, or 4 for Amex
- Currency selector with INR and USD
- A live card preview updates as you type, and it flips to show the CVV while you fill that field

**Payment flow**
- Five states: idle, processing, success, failed and timeout, each with its own screen
- `services/mockGateway.ts` returns success about 60% of the time, a failure with a reason about 25%, and a reply that only arrives after 8 seconds about 15%
- The UI stops waiting after 6 seconds using `AbortController` and shows the timeout screen
- Failed and timed-out payments can be retried up to 3 times, with "Attempt n of 3" shown. After that, retry is disabled and a final message appears
- Every retry reuses the same transaction ID, which is created once with `crypto.randomUUID()`

**History and robustness**
- Transaction history is saved in localStorage, and clicking an entry opens its details
- Retries update the existing history entry instead of adding a new one
- Offline or unreachable-service errors are handled separately from failures returned by the gateway, and only friendly messages are shown
- Double submits are blocked, a notice appears if a payment takes more than 3 seconds, and the browser warns before closing the tab mid-payment

**Accessibility and responsiveness**
- Every input has a visible label, and errors are linked to inputs with `aria-describedby`
- After each state change, focus moves to the new heading
- The details popup uses a native `<dialog>`, which handles focus trapping, Esc and focus restore
- Checked at 375px (mobile) and 1280px (desktop)

## Folder structure

```
src/
  components/   UI pieces (CardInput, CardPreview, PaymentForm, StatusScreen, TransactionHistory, ...)
  hooks/        form logic, slow-network notice, leave warning
  utils/        card validation, formatting, constants
  services/     mockGateway.ts
  store/        Zustand store
  types/        shared TypeScript types
```

## Decisions and assumptions

- **Zustand instead of Redux Toolkit.** The shared state is small (payment status, current payment, history), so Zustand's tiny API and its built-in `persist` middleware were enough.
- Form field values stay in local state. The payment lifecycle, history and selected transaction live in the store.
- Only the last 4 digits of the card are saved to localStorage. The full card number and CVV are kept in memory only while a payment is in progress.
- Amex numbers are also grouped in 4s, to match the brief.
- The maximum amount per payment is 2,00,000. This is an arbitrary limit I chose for the demo.
- The gateway is a frontend mock, so there is no backend to deploy.

## Not done / what I would add next

- Automated tests for the validation utils and the store
- A small backend (`POST /api/pay`) in place of the frontend mock
- A way to clear the transaction history