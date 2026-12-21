"use client";
import {Copy} from "lucide-react";
import {Img,S} from "@/lib/ui";import {provOf} from "@/lib/cats";import {useToast} from "./Toast";
export function CopyBtn({text,label="কপি"}:{text:string;label?:string}){const {toast}=useToast();
 return <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(text);toast("কপি হয়েছে");}catch{toast("কপি করা যায়নি","err");}}} className="inline-flex items-center gap-1 rounded-md bg-black/25 px-2.5 py-1 text-xs font-bold"><Copy size={13}/>{label}</button>;}
// প্রোভাইডার-ভিত্তিক পেমেন্ট নির্দেশনা কার্ড। এখানে PIN/OTP কিছুই চাওয়া হয় না; ধাপগুলো ইউজারের নিজের অ্যাপের জন্য।
export default function ProviderCard({pm,amount,children,mode="send"}:{pm:any;amount?:string;children?:React.ReactNode;mode?:"send"|"info"}){
 const p=provOf(pm);const num=S(pm.accountNumber);
 const steps:any[]=[
  p.u?<>{p.u} ডায়াল করে আপনার {p.n} মোবাইল মেনুতে যান অথবা {p.n} অ্যাপ খুলুন।</>:<>আপনার {p.n} অ্যাপ বা ব্যাংকিং অ্যাপ খুলুন।</>,
  <>{S(pm.accountType)||"Send Money"} -এ ক্লিক করুন।</>,
  <>এই নম্বরে টাকা পাঠান। <b className="text-yellow-300 break-all">{num||"—"}</b> {num&&<CopyBtn text={num}/>}</>,
  amount?<>টাকার পরিমাণঃ <b className="text-yellow-300">{amount}</b></>:null,
  <>নিশ্চিত করে এখন নিজের {p.n} অ্যাপে পিন দিন (পিন আমাদের জানাবেন না)।</>,
  <>টাকা পাঠান এবং ট্রানজ্যাকশন আইডি কপি করুন।</>,
  <>ট্রানজ্যাকশন আইডি লিখে নিচে জমা দিন। আমরা যাচাই করে স্ট্যাটাস আপডেট করব।</>].filter(Boolean);
 return <div className="rounded-2xl overflow-hidden shadow-card mt-3" style={{background:p.c}}>
  <div className="bg-white px-4 py-3 flex items-center gap-3"><Img src={S(pm.logoUrl)||`/pay/${S(pm.id)}.png`} alt={p.n} className="w-11 h-11 rounded-lg object-contain"/><div><b className="text-navy block">{p.n}</b><span className="text-xs text-slate-500">{S(pm.accountName)||"পেমেন্ট রিসিভার"}</span></div></div>
  <div className="p-4 text-white">{children}
   <ol className="mt-3 divide-y divide-white/15">{steps.map((s,i)=><li key={i} className="py-2.5 text-[13px] leading-6 flex gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-white shrink-0"/><span>{s}</span></li>)}</ol>
   {pm.instructions&&<p className="mt-2 text-xs bg-black/20 rounded-lg p-2.5 whitespace-pre-line">{S(pm.instructions)}</p>}</div></div>;}
