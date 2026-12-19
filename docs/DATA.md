# Firestore ডেটা (অ্যাডমিন প্যানেল আসার আগে Firebase Console থেকে যোগ করুন)
সব ক্যাটালগে `active: true` (boolean) ও `sortOrder` (number) লাগবে।
- **siteSettings/main**: brandName, logoUrl, whatsapp (880...), email, hours, buyRate, sellRate, minBuy, minSell, ratesUpdatedAt(timestamp). Facebook ও Play Store লিংক কোডে স্থায়ী।
- **wallets** (ডলার কেনা/বেচা): name, logoUrl, buyEnabled, sellEnabled, buyRate, sellRate, feePercent, minAmount, maxAmount, availability, receiveAccount, sellInstructions
- **items** (কার্ড/Ads/অ্যাকাউন্ট/International/Digital/Game): category (card_account | card_purchase | ads | account | intl | digital | game), name, imageUrl, images[], type, price (টাকা) অথবা rate+unit+minAmount+maxAmount, priceLabel, shortDescription, fullDescription, features[], terms, inputLabel (যেমন "Ad Account ID"), whatsappAfter, availability
- **paymentMethods**: name, logoUrl, accountName, accountNumber, accountType, instructions (খালি থাকলে bKash/Nagad ডিফল্ট নম্বর দেখায়)
- **banners**: imageUrl, title, subtitle, targetUrl | **offers**: imageUrl, title, description, expiresAt, href | **notices**: title, body
- **notifications**: title, body, audience ("all" অথবা ইউজারের uid), createdAt | **balances/{uid}**: available, totalDeposit, totalSpent (পয়সায়) | **walletTx**: userId, type(deposit|spend), amountPoisha, note, createdAt
- **pages/{about|privacy|terms|refund|contact|faq}**: title, body
