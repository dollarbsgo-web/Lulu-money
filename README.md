# DigiDollar – ইউজার ওয়েবসাইট
1. `npm install` তারপর `npm run dev`
2. Vercel-এ ডেপ্লয় করে Environment Variable দিন: `IMGBB_API_KEY`
3. Firebase Console: Authentication > Email/Password ও Google চালু করুন; Authorized domains-এ Vercel ডোমেইন যোগ করুন
4. Firestore > Rules-এ `firestore.rules` এর লেখা পেস্ট করে Publish করুন
5. `docs/DATA.md` অনুযায়ী ডেটা যোগ করুন (অ্যাডমিন প্যানেল আসার আগ পর্যন্ত)
লগইন: ফোন নম্বর ভেতরে `নম্বর@digidollar.app` ইমেইল হিসেবে Firebase Email/Password-এ কাজ করে।
