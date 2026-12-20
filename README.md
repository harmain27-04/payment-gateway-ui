# Pocketbook Pay

A payment gateway UI built with React, TypeScript and Zustand. No real payment SDK is used; the gateway is a mock service in the frontend.

**Live:** _add your deployed link_

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

Chrome shows "autofill disabled, not a secure connection" on `http://localhost`. That is expected and goes away on the https deployment.

Test card: `4242 4242 4242 4242`, any future expiry, CVV `123` (Amex: 4 digits).

## What's in it

- Live validation per field (on typing and on blur), submit disabled until the form is valid
- Card number auto-spacing, Visa / Mastercard / Amex detection, Luhn check, expired-date rejection
- Live card preview that flips to show the CVV while you type it
- Slow-network notice if a payment takes more than 3s, and a browser warning if you try to close the tab mid-payment
- Lifecycle: idle, processing, success, failed, timeout, each with its own screen
- `services/mockGateway.ts`: ~60% success, ~25% failure with a reason, ~15% reply after 8s
- Frontend cancels after 6s with `AbortController` and shows the timeout screen
- Up to 3 attempts per payment, "Attempt n of 3" shown, same transaction ID reused on every retry
- Transaction history in localStorage, click an entry for details (native `<dialog>`)
- Network errors (offline / service unreachable) are handled separately from gateway failures

## Structure

`components/` UI pieces, `hooks/` form logic, `utils/` validation and formatting, `services/` mock gateway, `store/` Zustand store, `types/` shared types.

## Decisions and assumptions

- **Zustand over Redux Toolkit:** the state is small (status, current payment, history), so Zustand's tiny API and built-in `persist` middleware were enough.
- Form field values stay in local state; payment lifecycle and history live in the store.
- Only the last 4 digits of the card are saved to localStorage. The full number and CVV exist in memory only for the duration of a payment.
- Amex numbers are also grouped in 4s to match the brief.
- Maximum amount per payment is capped at 2,00,000 as an arbitrary demo limit.

## Not done / could be better

- No automated tests yet
- No backend, the gateway lives in the frontend
