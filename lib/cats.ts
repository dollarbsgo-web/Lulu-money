import {Globe,Megaphone,CreditCard,BadgeCheck,Cloud,Gamepad2} from "lucide-react";
export const DEF:any={brandName:"DigiDollar",whatsapp:"8801607659114",email:"dollarbsgo@gmail.com"};
export const FB="https://www.facebook.com/share/1EaDGmxiRR/";
export const APP="https://play.google.com/store/apps/details?id=com.lulu.luluone";
export const DEF_PM:any[]=[{id:"bkash",name:"bKash",accountNumber:"01607659114",accountType:"Send Money",accountName:"",instructions:""},{id:"nagad",name:"Nagad",accountNumber:"01607659114",accountType:"Send Money",accountName:"",instructions:""}];
export const CATS:any={
 card_account:{t:"ভার্চুয়াল কার্ড অ্যাকাউন্ট সার্ভিস",d:"RedotPay, PayPal, Payoneer অ্যাকাউন্ট",I:BadgeCheck,g:"card",wa:true},
 card_purchase:{t:"ভার্চুয়াল কার্ড কিনুন",d:"RedotPay, Fyorin, Neo ও আরও",I:CreditCard,g:"card",wa:true},
 ads:{t:"Ads Top-up",d:"Meta, TikTok, Google Ads",I:Megaphone,g:"ads",wa:false},
 account:{t:"রেডি অ্যাকাউন্ট সার্ভিস",d:"Payoneer, PayPal, LLC অ্যাকাউন্ট",I:BadgeCheck,g:"account",wa:true},
 intl:{t:"International ও Chinese Payment",d:"USD/EUR ট্রান্সফার, Alipay, WeChat",I:Globe,g:"other",wa:false},
 digital:{t:"ডিজিটাল সার্ভিস",d:"ChatGPT Plus, হোস্টিং, ডোমেইন",I:Cloud,g:"other",wa:false},
 game:{t:"গেম টপআপ",d:"গেম ও রিচার্জ প্যাকেজ",I:Gamepad2,g:"other",wa:false}};
export const GROUPS:[string,string][]=[["all","সব অর্ডার"],["buy","ডলার কেনা"],["sell","ডলার বিক্রি"],["card","কার্ড"],["ads","Ads Top-up"],["account","অ্যাকাউন্ট সার্ভিস"],["other","অন্যান্য"]];
