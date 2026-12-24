# অটো পেমেন্ট গেটওয়ে (ম্যানুয়াল ↔ অটো টগল)

Admin → Website Settings → **Deposit Payment Mode**
- ম্যানুয়াল ON + গেটওয়ে OFF = শুধু বিকাশ/নগদ/ব্যাংক (স্ক্রিনশটসহ)
- ম্যানুয়াল OFF + গেটওয়ে ON = শুধু অটো পেমেন্ট
- দুটোই ON = ইউজার দুটোই দেখবে

## Vercel Environment Variables (শুধু Vercel-এ, কোডে/GitHub-এ নয়)
| নাম | কাজ |
|---|---|
| `GATEWAY_BASE_URL` | গেটওয়ের API ঠিকানা (https://…) |
| `GATEWAY_API_KEY` | গেটওয়ের API কী |
| `GATEWAY_WEBHOOK_SECRET` | নিজে বানানো গোপন শব্দ; গেটওয়ের Webhook-এ header `x-webhook-secret` হিসেবে দিন |
| `GATEWAY_CREATE_PATH` | (ঐচ্ছিক) পেমেন্ট-তৈরির পাথ, ডিফল্ট `/api/payment/create` |

Webhook URL গেটওয়েতে বসান: `https://আপনার-সাইট/api/gateway/webhook`

## গুরুত্বপূর্ণ সীমাবদ্ধতা
`pay.coinshoaib.com`-এর API ডকুমেন্ট আমি দেখতে পাইনি। তাই `app/api/gateway/create/route.ts` ও `webhook/route.ts` সাধারণ ফরম্যাটে লেখা
(`order_id, amount, payment_url, status`)। তাদের ডকুমেন্টের ফিল্ডের নাম আলাদা হলে ওই দুই ফাইলে নাম মিলিয়ে নিতে হবে।
টেস্ট ছোট অঙ্কে (টেস্ট ডেটা) করুন। ওয়েবহুক সফল হলে ওয়ালেটে টাকা ঠিক একবারই যোগ হয়।
