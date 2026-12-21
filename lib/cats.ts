import {Globe,Megaphone,CreditCard,BadgeCheck,Cloud} from "lucide-react";
export const DEF:any={brandName:"Lulu Money",whatsapp:"8801607659114",email:"dollarbsgo@gmail.com"};
export const FB="https://www.facebook.com/share/1EaDGmxiRR/";
export const APP="https://play.google.com/store/apps/details?id=com.lulu.luluone";
export const DEF_PM:any[]=[{id:"bkash",name:"bKash",accountNumber:"01607659114",accountType:"Send Money",accountName:"",instructions:""},{id:"nagad",name:"Nagad",accountNumber:"01607659114",accountType:"Send Money",accountName:"",instructions:""}];
export const CATS:any={
 card_account:{t:"ভার্চুয়াল কার্ড অ্যাকাউন্ট সার্ভিস",d:"RedotPay, PayPal, Payoneer অ্যাকাউন্ট",I:BadgeCheck,g:"card",wa:true},
 card_purchase:{t:"ভার্চুয়াল কার্ড কিনুন",d:"RedotPay, Fyorin, Neo ও আরও",I:CreditCard,g:"card",wa:true},
 ads:{t:"Ads Top-up",d:"Meta, TikTok, Google Ads",I:Megaphone,g:"ads",wa:false},
 account:{t:"রেডি অ্যাকাউন্ট সার্ভিস",d:"Payoneer, PayPal, LLC অ্যাকাউন্ট",I:BadgeCheck,g:"account",wa:true},
 intl:{t:"International ও Chinese Payment",d:"USD/EUR ট্রান্সফার, Alipay, WeChat",I:Globe,g:"other",wa:false},
 digital:{t:"ডিজিটাল সার্ভিস",d:"ChatGPT Plus, হোস্টিং, ডোমেইন",I:Cloud,g:"other",wa:false}};
export const GROUPS:[string,string][]=[["all","সব অর্ডার"],["buy","ডলার কেনা"],["sell","ডলার বিক্রি"],["card","কার্ড"],["ads","Ads Top-up"],["deposit","ডিপোজিট"],["withdraw","উইথড্র"],["account","অ্যাকাউন্ট সার্ভিস"],["other","অন্যান্য"]];

// প্রোভাইডার অনুযায়ী ডিফল্ট রঙ ও ডায়াল কোড (অ্যাডমিন বদলাতে পারে)
export const PROV:any={bkash:{c:"#D12053",u:"*247#",n:"bKash"},nagad:{c:"#E2181F",u:"*167#",n:"NAGAD"},rocket:{c:"#8C2A8F",u:"*322#",n:"Rocket"},upay:{c:"#0A4C9A",u:"*268#",n:"Upay"}};
export const provOf=(m:any)=>{const k=String(m?.id||m?.name||"").toLowerCase().replace(/[^a-z]/g,"");const p=PROV[k]||Object.values(PROV).find((x:any)=>k.includes(x.n.toLowerCase().replace(/[^a-z]/g,"")))||null;return {c:m?.accent||p?.c||"#10243A",u:m?.ussd||p?.u||"",n:m?.name||p?.n||"পেমেন্ট"};};
export const SELL_CREDIT=true;
export const DEF_PM2:any[]=[...DEF_PM,{id:"upay",name:"Upay",accountNumber:"",accountType:"Send Money",accountName:"",instructions:""}];
