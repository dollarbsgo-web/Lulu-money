"use client";
import {Loader2,ShieldCheck,Zap} from "lucide-react";
import {taka} from "@/lib/ui";
// Lulu Money auto-payment card shown instead of manual receiver number + TrxID.
export default function AutoPay({amountPoisha,busy,onPay,label}:any){
 return <div className="rounded-2xl bg-navy text-white p-5 mt-3">
  <div className="flex items-center gap-3">
   <div className="w-12 h-12 rounded-full bg-teal-400/20 border border-teal-300/40 flex items-center justify-center text-xl font-black text-teal-300">৳</div>
   <div><b className="block text-lg leading-tight">Lulu Money</b>
   <span className="text-xs text-white/70">অটো পেমেন্ট গেটওয়ে • bKash / Nagad</span></div>
   <span className="ml-auto text-[11px] bg-teal-400 text-navy font-bold px-2 py-1 rounded-full flex items-center gap-1"><Zap size={12}/>AUTO</span></div>
  <p className="text-sm text-white/80 mt-3">পেমেন্ট বাটনে ক্লিক করলে নিরাপদ পেমেন্ট পেজে যাবেন। পেমেন্ট হলেই অটোমেটিক নিশ্চিত হয়ে যাবে — ট্রানজেকশন আইডি বসাতে হবে না।</p>
  {amountPoisha>0&&<p className="mt-2 text-sm">মোট দিতে হবে: <b className="text-yellow-300 text-lg">{taka(amountPoisha)}</b></p>}
  <button className="btn mt-4 w-full" disabled={busy} onClick={onPay}>
   {busy?<><Loader2 className="animate-spin" size={18}/>পেমেন্ট পেজে নেওয়া হচ্ছে…</>:(label||"Lulu Money দিয়ে পেমেন্ট করুন")}</button>
  <p className="text-[11px] text-white/60 mt-3 flex items-center gap-1"><ShieldCheck size={13}/>পেমেন্ট সরাসরি আমাদের অ্যাকাউন্টে যাবে, অটোমেটিক যাচাই হবে।</p>
 </div>;}
