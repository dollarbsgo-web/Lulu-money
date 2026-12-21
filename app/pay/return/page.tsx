"use client";
import {Suspense,useEffect,useState} from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {CheckCircle2,Loader2,XCircle,Clock} from "lucide-react";
import {Shell} from "@/lib/ui";import {verifyAutoPayment} from "@/lib/payClient";
function Inner(){
 const q=useSearchParams();const order=q.get("order")||"";const result=q.get("result")||"";
 const [st,setSt]=useState<"checking"|"paid"|"unpaid"|"cancel"|"error">(result==="cancel"?"cancel":"checking");
 const [msg,setMsg]=useState("");
 useEffect(()=>{if(result==="cancel"||!order)return;let live=true;let n=0;
  const run=async()=>{try{const j=await verifyAutoPayment(order);if(!live)return;
    if(j.paid)setSt("paid");else if(++n<6)setTimeout(run,4000);else setSt("unpaid");}
   catch(e:any){if(live){setMsg(e.message||"");setSt("error");}}};
  run();return()=>{live=false;};},[order,result]);
 const box=(icon:any,title:string,body:string)=><Shell title="পেমেন্ট"><div className="card p-6 mt-4 text-center">{icon}
  <h2 className="font-bold text-xl text-navy mt-3">{title}</h2><p className="text-sm text-slate-600 mt-2">{body}</p>
  {order&&<p className="font-mono font-bold text-primary mt-2">#{order.slice(0,8).toUpperCase()}</p>}
  <div className="grid gap-2 mt-5">{order&&<Link href={`/orders/${order}`} className="btn">অর্ডার দেখুন</Link>}
  <Link href="/" className="btn2">হোমে যান</Link></div></div></Shell>;
 if(st==="checking")return box(<Loader2 className="animate-spin text-primary mx-auto" size={52}/>,"পেমেন্ট যাচাই হচ্ছে…","একটু অপেক্ষা করুন, গেটওয়ে থেকে নিশ্চিত করা হচ্ছে।");
 if(st==="paid")return box(<CheckCircle2 className="text-green-500 mx-auto" size={56}/>,"পেমেন্ট সফল হয়েছে","ধন্যবাদ! আপনার পেমেন্ট নিশ্চিত হয়েছে।");
 if(st==="cancel")return box(<XCircle className="text-red-500 mx-auto" size={56}/>,"পেমেন্ট বাতিল হয়েছে","কোনো টাকা কাটা হয়নি। আবার চেষ্টা করতে পারবেন।");
 if(st==="unpaid")return box(<Clock className="text-amber-500 mx-auto" size={56}/>,"পেমেন্ট এখনো নিশ্চিত হয়নি","টাকা পাঠিয়ে থাকলে কিছুক্ষণ পর অর্ডার পেজে দেখুন, অথবা সাপোর্টে জানান।");
 return box(<XCircle className="text-red-500 mx-auto" size={56}/>,"যাচাই করা যায়নি",msg||"অর্ডার পেজে স্ট্যাটাস দেখুন।");}
export default function P(){return <Suspense fallback={<Shell title="পেমেন্ট"><div className="p-8 text-center"><Loader2 className="animate-spin mx-auto"/></div></Shell>}><Inner/></Suspense>;}
