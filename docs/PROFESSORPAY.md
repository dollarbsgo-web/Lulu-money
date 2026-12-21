# Lulu Money Auto Payment Gateway (Profess0rPay)

User payment (deposit, dollar buy, service/item order) now goes through the
self-hosted Profess0rPay gateway at https://pay.coinshoaib.com, branded
**Lulu Money**. Manual receiver-number + TrxID payment is OFF by default.

## Flow
1. User clicks "Lulu Money দিয়ে পেমেন্ট করুন" → `POST /api/pay/checkout`
   (login required; amount recomputed on the server from Firestore).
2. Server creates a pending order (`paymentStatus:"unpaid"`) and calls
   `POST {PROFESSORPAY_BASE_URL}/api/checkout-v2` with the Bearer API key,
   then redirects the user to the returned `checkout_url`.
3. Gateway redirects back to `/pay/return?order=…`, which calls
   `POST /api/pay/verify`; the server asks the gateway
   (`/api/verify-payment`) before trusting anything.
4. Gateway also calls `POST /api/pay/webhook` (HMAC `X-PP-Timestamp` /
   `X-PP-Signature`); the payment is re-verified server-to-server, then
   settled idempotently:
   - Deposit → wallet credited automatically, order `completed`.
   - Dollar buy / service order → `paymentStatus:"paid"`, order
     `processing` for admin fulfilment, then admin marks completed.
   - User notification + admin push are sent. Duplicate webhook/verify
     calls never credit twice.

Sell (USD send) and withdraw payout are unchanged.

## Required Vercel environment variables (server-side only)
- `PROFESSORPAY_API_KEY` — API key from gateway admin (pay.coinshoaib.com/admin)
- `PROFESSORPAY_WEBHOOK_SECRET` — webhook signing secret from gateway admin
- `PROFESSORPAY_BASE_URL` — `https://pay.coinshoaib.com`
- `FIREBASE_SERVICE_ACCOUNT` — already required (order creation/credit server-side)

Never put these in code, GitHub, or client-side (`NEXT_PUBLIC_*`) variables.

## Admin toggle
Admin → Website Settings → "Auto Payment Gateway (Lulu Money)":
- Manual payment OFF (default) = Lulu Money auto payment.
- Manual payment ON = old manual number + TrxID flow returns.

Admin → Orders shows Gateway / Payment Status / Invoice ID for auto orders.

## Before going live
1. Set the env vars above in Vercel, then deploy.
2. In the gateway admin, whitelist/allow the site domain if required and
   confirm bKash/Nagad personal numbers are active.
3. The Android companion app must run on the phone that receives the
   bKash/Nagad SMS, otherwise auto-verification cannot detect payment.
4. Test with a small real amount (e.g. ৳10 deposit) end-to-end.
