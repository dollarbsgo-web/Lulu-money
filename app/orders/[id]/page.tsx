"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {doc,getDoc} from "firebase/firestore";
import {db,auth} from "@/lib/firebase";import {useSettings} from "@/lib/data";
import {Shell,Loading,Empty,Badge,STATUS,taka,S,waLink} from "@/lib/ui";import {useAuth} from "@/lib/auth";
export default function P(){const {id}=useParams() as any;const {user,loading}=useAuth();const s=useSettings();const [o,setO]=useState<any>(undefined);
 const load=()=>getDoc(doc(db,"orders",id)).then(x=>setO(x.exists()?{id:x.id,...x.data()}:null)).catch(()=>setO(null));
 const [vb,setVb]=useState(false);const [vm,setVm]=useState("");
 const recheck=async()=>{setVb(true);setVm("");try{const t=await auth.currentUser?.getIdToken();const r=await fetch("/api/gateway/verify",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({orderId:id})});const j=await r.json().catch(()=>({}));setVm(j.state==="paid"||j.state==="dup"?"পেমেন্ট যাচাই হয়েছে ✅":j.state==="pending"?"পেমেন্ট এখনো পাওয়া যায়নি। পেমেন্ট শেষ করে আবার চেষ্টা করুন।":j.state==="failed"?"পেমেন্ট ব্যর্থ/বাতিল হয়েছে।":j.state==="mismatch"?"পরিমাণ মেলেনি — সাপোর্টে যোগাযোগ করুন।":"এখন যাচাই করা যায়নি, একটু পরে চেষ্টা করুন।");await load();}catch{setVm("যাচাই করা যায়নি।");}finally{setVb(false);}};
 useEffect(()=>{if(!user)return;load().then(()=>{});},[user,id]);
 useEffect(()=>{if(user&&o&&o.gateway&&o.status==="pending"&&new URLSearchParams(location.search).get("gw"))recheck();},[o?.id]);
 if(loading||(user&&o===undefined))return <Shell back title="অর্ডার"><Loading/></Shell>;
 if(!user||!o)return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="অর্ডার পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।"/></div></Shell>;
 const gwBox=o.gateway&&o.status==="pending"?<div className="card p-4 mt-3"><p className="text-sm text-slate-600">অটো পেমেন্টের অপেক্ষায়। পেমেন্ট শেষ করে থাকলে নিচের বাটনে যাচাই করুন (টাকা শুধু যাচাই হলেই জমা হয়)।</p>{o.gatewayUrl&&<a href={o.gatewayUrl} className="btn2 mt-3 !py-2.5">পেমেন্ট পেজ খুলুন</a>}<button className="btn mt-2 !py-2.5" disabled={vb} onClick={recheck}>{vb?"যাচাই হচ্ছে…":"পেমেন্ট যাচাই করুন"}</button>{vm&&<p className="text-sm mt-2">{vm}</p>}</div>:null;
 const R=({a,b}:{a:string;b:any})=><div className="flex justify-between gap-4 py-2 border-b border-slate-100 text-sm"><span className="text-slate-500">{a}</span><b className="text-navy text-right break-all">{b}</b></div>;
 const t=(x:any)=>x?.seconds?new Date(x.seconds*1000).toLocaleString():"";const dl=o.orderType==="buy"||o.orderType==="sell";const wd=o.orderType==="withdraw",dp=o.orderType==="deposit";const oid=o.id.slice(0,8).toUpperCase();
 return <Shell back title={`অর্ডার #${oid}`}>
  {gwBox}<div className="card p-5 mt-4"><div className="flex justify-between items-center mb-2"><b className="text-navy">{S(o.itemSnapshot?.name)}</b><Badge s={o.status}/></div>
   {o.status==="rejected"&&o.adminReason&&<p className="bg-red-50 text-red-700 text-sm rounded-xl p-3 my-2">বাতিলের কারণ: {S(o.adminReason)}</p>}{o.adminMessage&&<p className="bg-purple-50 text-purple-700 text-sm rounded-xl p-3 my-2">{S(o.adminMessage)}</p>}
   <R a="অর্ডার আইডি" b={oid}/><R a="ধরন" b={o.orderType==="buy"?"ডলার কেনা":o.orderType==="sell"?"ডলার বিক্রি":dp?"ডিপোজিট":wd?"উইথড্র":"সার্ভিস অর্ডার"}/>{dp&&<R a="জমা হবে" b={taka(o.amountPoisha)}/>}{dp&&<R a="পাঠাতে হবে" b={taka(o.payablePoisha)}/>}{wd&&<R a="উইথড্র পরিমাণ" b={taka(o.amountPoisha)}/>}{wd&&<R a="গন্তব্য" b={S(o.withdrawDetails?.number||o.withdrawDetails?.account)}/>}{o.creditToWallet&&<R a="জমা হবে" b="ওয়ালেটে (যাচাইয়ের পর)"/>}
   {dl?<><R a="ডলার" b={`$${((o.usdCents||0)/100).toFixed(2)}`}/><R a="রেট" b={`৳${S(o.rateSnapshot?.rate)}`}/></>:o.unit?<R a="পরিমাণ" b={`${S(o.amount)} ${S(o.unit)}`}/>:null}
   {o.feePoisha>0&&<R a="ফি" b={taka(o.feePoisha)}/>}<R a={wd?"নেট পাবেন":o.orderType==="sell"||dp?"ওয়ালেটে জমা":"মোট মূল্য"} b={taka(o.totalPoisha)}/>
   <R a={wd?"মাধ্যম":"পেমেন্ট মেথড"} b={S(o.paymentMethodSnapshot?.name)}/><R a="রেফারেন্স / ট্রানজেকশন আইডি" b={S(o.transactionId)}/>
   {o.customerDetails?.walletAccount&&<R a="আপনার অ্যাকাউন্ট তথ্য" b={S(o.customerDetails.walletAccount)}/>}{o.customerDetails?.payoutNumber&&<R a="টাকা পাওয়ার নম্বর" b={S(o.customerDetails.payoutNumber)}/>}<R a="অর্ডারের তারিখ" b={t(o.createdAt)}/>
   {o.proofImageUrl&&<><p className="text-sm text-slate-500 mt-3">পেমেন্ট স্ক্রিনশট</p><a href={S(o.proofImageUrl)} target="_blank" rel="noreferrer"><img src={S(o.proofImageUrl)} alt="স্ক্রিনশট" className="rounded-xl mt-1 max-h-60"/></a></>}
   {o.whatsappAfter&&["processing","completed"].includes(o.status)&&<a className="btn mt-4" target="_blank" rel="noreferrer" href={waLink(s,`আমার অর্ডার: ${S(o.itemSnapshot?.name)}, Order ID: ${oid}`)}>WhatsApp-এ যোগাযোগ করুন</a>}</div>
  <div className="card p-5 mt-4"><h3 className="font-bold text-navy mb-3">স্ট্যাটাস টাইমলাইন</h3>{(o.statusHistory||[]).map((h:any,i:number)=><div key={i} className="flex gap-3 pb-3"><span className="w-3 h-3 rounded-full bg-primary mt-1.5"/><div><b className="text-sm">{STATUS[h.status]?.[0]||S(h.status)}</b><p className="text-xs text-slate-500">{t(h.at)}</p>{h.note&&<p className="text-xs">{S(h.note)}</p>}</div></div>)}</div></Shell>;}
