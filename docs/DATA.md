# Firestore ডেটা (অ্যাডমিন প্যানেল আসার আগে Firebase Console থেকে হাতে যোগ করুন)
সব কালেকশনে `active: true` (boolean) এবং `sortOrder` (number) থাকতে হবে, নাহলে সাইটে দেখাবে না।
- **siteSettings/main**: brandName, logoUrl, whatsapp, telegram, phone, facebook, instagram, email, hours, footerText, buyRate, sellRate, ratesUpdatedAt(timestamp)
- **wallets**: name, logoUrl, description, buyEnabled, sellEnabled, buyRate, sellRate, feePercent, minAmount, maxAmount, availability(available|unavailable|soon), receiveAccount, sellInstructions
- **paymentMethods**: name, logoUrl, accountName, accountNumber, accountType, instructions
- **cards / services**: name, imageUrl, images[], priceLabel/price, shortDescription, fullDescription, features[], terms, deliveryNote, availability, contactUrl
- **banners**: imageUrl, title, subtitle, targetUrl
- **notices**: title, body
- **tiles** (ঐচ্ছিক): title, href, iconUrl
