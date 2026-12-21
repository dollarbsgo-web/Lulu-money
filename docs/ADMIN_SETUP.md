# অ্যাডমিন প্যানেল সেটআপ (একবারের কাজ)
অ্যাডমিন প্যানেল একই সাইটে: `https://আপনার-ডোমেইন/admin`

1. **Rules:** Firebase Console → Firestore → Rules → `firestore.rules` এর লেখা পেস্ট করে Publish।
2. **অ্যাডমিন অ্যাকাউন্ট:** Authentication → Users → Add user → Email: `01XXXXXXXXX@digidollar.app` (আপনার নম্বর), পাসওয়ার্ড দিন। (অথবা ইউজার সাইটে ওই নম্বর দিয়ে সাইন-আপ করুন।) তারপর ওই ইউজারের **UID** কপি করুন।
3. **অ্যাডমিন অনুমতি:** Firestore → Start collection → `admins` → Document ID = সেই UID → ফিল্ড: `name` (string), `role` = `owner` (string), `active` = true (boolean)।
4. `/admin/login` এ নম্বর ও পাসওয়ার্ড দিয়ে ঢুকুন।
5. **নোটিফিকেশন পুশ ও Image API key পরিবর্তনের জন্য (ঐচ্ছিক কিন্তু প্রস্তাবিত):** Firebase → Project settings → Service accounts → Generate new private key → JSON ফাইলের পুরো লেখা Vercel Environment Variable `FIREBASE_SERVICE_ACCOUNT` এ বসান। ফাইলটি কাউকে দেবেন না, GitHub-এ রাখবেন না।
6. Vercel-এ `IMGBB_API_KEY` ও আগের মতোই থাকবে (ব্যাকআপ হিসেবে)।

## v6 অতিরিক্ত ধাপ
- **Rules আবার Publish করুন** (firestore.rules বদলেছে)।
- **Withdraw ও অ্যাডমিন পুশ** কাজ করতে Vercel-এ `FIREBASE_SERVICE_ACCOUNT` লাগবেই।
- অ্যাডমিন ডিভাইসে নোটিফিকেশন: প্যানেলে ঢুকে উপরের বেল আইকনে ক্লিক → "চালু করুন"।
- Payment Methods পেজে "bKash / Nagad / Rocket যোগ করুন" বাটনে Upay-ও আসে। Upay নম্বর বসিয়ে Active করুন।
- Website Settings → Payment Proof থেকে ঐচ্ছিক স্ক্রিনশট আপলোড চালু/বন্ধ করা যায় (ডিফল্ট বন্ধ)।
