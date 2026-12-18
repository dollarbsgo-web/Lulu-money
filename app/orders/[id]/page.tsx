"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {doc,getDoc} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {Shell,Loading,Empty,Badge,STATUS,taka} from "@/lib/ui";
import {useAuth} from "@/lib/auth";
export default function P(){const {id}=useParams() as any;const {user,loading}=useAuth();const [o,setO]=useState<any>(undefined);
 useEffect(()=>{if(!user)return;getDoc(doc(db,"orders",id)).then(s=>setO(s.exists()?{id:s.id,...s.data()}:null)).catch(()=>setO(null));},[user,id]);
 if(loading||(user&&o===undefined))return <Shell back title="অর্ডার"><Loading/></Shell>;
 if(!user||!o)return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="অর্ডার পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।"/></div></Shell>;
 const R=({a,b}:{a:string;b:any})=><div className="flex justify-between gap-4 py-2 border-b border-slate-100 text-sm"><span className="text-slate-500">{a}</span><b className="text-navy text-right break-all">{b}</b></div>;
 const t=(x:any)=>x?.seconds?new Date(x.seconds*1000).toLocaleString("bn-BD"):"";
 return <Shell back title={`অর্ডার #${o.id.slice(0,8).toUpperCase()}`}>
  <div className="card p-5 mt-4"><div className="flex justify-between items-center mb-2"><b className="text-navy">{o.orderType==="buy"?"ডলার কেনা":"ডলার বিক্রি"}</b><Badge s={o.status}/></div>
   {o.status==="rejected"&&o.adminReason&&<p className="bg-red-50 text-red-700 text-sm rounded-xl p-3 my-2">কারণ: {o.adminReason}</p>}
   {o.adminMessage&&<p className="bg-purple-50 text-purple-700 text-sm rounded-xl p-3 my-2">{o.adminMessage}</p>}
   <R a="ওয়ালেট" b={o.itemSnapshot?.name}/><R a="ডলার" b={`$${(o.usdCents/100).toFixed(2)}`}/><R a="রেট" b={`৳${o.rateSnapshot?.rate}`}/>
   {o.feePoisha>0&&<R a="ফি" b={taka(o.feePoisha)}/>}<R a={o.orderType==="buy"?"মোট দিয়েছেন":"আপনি পাবেন"} b={taka(o.totalPoisha)}/>
   <R a="পেমেন্ট মেথড" b={o.paymentMethodSnapshot?.name}/><R a="ট্রানজেকশন আইডি" b={o.transactionId}/>
   {o.customerDetails?.walletAccount&&<R a="আপনার ওয়ালেট" b={o.customerDetails.walletAccount}/>}{o.customerDetails?.payoutNumber&&<R a="টাকা পাওয়ার নম্বর" b={o.customerDetails.payoutNumber}/>}
   <R a="তারিখ" b={t(o.createdAt)}/>
   {o.proofImageUrl&&<a href={o.proofImageUrl} target="_blank" rel="noreferrer" className="text-primary text-sm font-semibold block mt-3">পেমেন্টের স্ক্রিনশট দেখুন</a>}</div>
  <div className="card p-5 mt-4"><h3 className="font-bold text-navy mb-3">স্ট্যাটাস টাইমলাইন</h3>{(o.statusHistory||[]).map((h:any,i:number)=><div key={i} className="flex gap-3 pb-3"><span className="w-3 h-3 rounded-full bg-primary mt-1.5"/><div><b className="text-sm">{STATUS[h.status]?.[0]||h.status}</b><p className="text-xs text-slate-500">{t(h.at)}</p>{h.note&&<p className="text-xs">{h.note}</p>}</div></div>)}</div></Shell>;}
