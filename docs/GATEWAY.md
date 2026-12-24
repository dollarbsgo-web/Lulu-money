# Profess0rPay অটো গেটওয়ে (v8)
Base: `https://pay.coinshoaib.com` • Create: `POST /api/create-payment` • Verify: `POST /api/verify-payment` • Header: `Authorization: Bearer <API_KEY>`
Webhook URL (গেটওয়ে প্যানেলে বসান): `https://lulumoney.vercel.app/api/gateway/webhook`

## Vercel Environment Variables (শুধু Vercel-এ)
| নাম | মান |
|---|---|
| `PROFESSORPAY_API_KEY` | গেটওয়ের API কী |
| `PROFESSORPAY_WEBHOOK_SECRET` | গেটওয়ের Webhook secret (HMAC) |
| `PROFESSORPAY_BASE_URL` | `https://pay.coinshoaib.com` |
| `PROFESSORPAY_SIGNATURE_HEADER` | (ঐচ্ছিক) সিগনেচার হেডারের নাম, ডিফল্ট `x-signature` |

Admin → Website Settings → Deposit Payment Mode থেকে ম্যানুয়াল/অটো টগল।

## কীভাবে কাজ করে
1. `/api/gateway/create` — সার্ভারে pending ডিপোজিট অর্ডার (`gw…`) বানিয়ে `create-payment` ডাকে।
2. ওয়েবহুক এলে HMAC-SHA256 (কাঁচা বডি, timing-safe) যাচাই → তারপর `verify-payment` দিয়ে আবার যাচাই → অ্যামাউন্ট/BDT মিলিয়ে ঠিক একবার ওয়ালেটে জমা (`gatewayTx/{id}` ইউনিক ডক + ট্রানজ্যাকশন)।
3. রিডাইরেক্ট/ব্রাউজার সাকসেস শুধু `/api/gateway/verify` ডাকে; ওটা নিজে টাকা জমা করে না, সার্ভার গেটওয়েকে জিজ্ঞেস করে।

## ⚠️ নিশ্চিত করতে হবে (ব্লকার)
গেটওয়ের অফিসিয়াল API ডকুমেন্টের লিংক পাইনি এবং সাইট আমার এখান থেকে খোলেনি। তাই `lib/gateway.ts`-এর `pick*` ফাংশন (response/webhook-এর ফিল্ড নাম: payment url, transaction id, status, amount) এবং সিগনেচারের হেডার/ফরম্যাট **অনুমানভিত্তিক** (একাধিক সম্ভাব্য নাম পড়ে)। ডকুমেন্টের সঙ্গে মিলিয়ে ওই একটি ফাইল ঠিক করলেই হবে। না মিললে সেটআপ নিরাপদে ফেল করে (টাকা জমা হয় না), কখনো ভুয়া সফল দেখায় না।
