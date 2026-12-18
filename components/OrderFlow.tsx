"use client";
import {useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {collection,doc,writeBatch,serverTimestamp,Timestamp} from "firebase/firestore";
import {CheckCircle2,Loader2} from "lucide-react";
import {db} from "@/lib/firebase";
import {useAuth} from "@/lib/auth";
import {useCol,useDocData} from "@/lib/data";
import {Shell,Img,Loading,Empty,Step,NeedPhone,taka} from "@/lib/ui";
export default function OrderFlow({type}:{type:"buy"|"sell"}){
 const {id}=useParams() as any;const {user,profile,loading}=useAuth();
 const w=useDocData("wallets",id);const methods=useCol("paymentMethods");
 const [usd,setUsd]=useState("");const [pm,setPm]=useState<any>(null);const [acct,setAcct]=useState("");const [recv,setRecv]=useState("");
 const [tx,setTx]=useState("");const [file,setFile]=useState<File|null>(null);const [prev,setPrev]=useState("");
 const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");
 const buy=type==="buy";
 if(loading||w===undefined||methods===null)return <Shell back><Loading/></Shell>;
 if(!w||w.active===false||!w[type+"Enabled"]||(w.availability&&w.availability!=="available"))return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="এই সার্ভিসটি এখন চালু নেই।"/></div></Shell>;
 if(done)return <Shell title="অর্ডার জমা হয়েছে"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/>
  <h2 className="font-bold text-xl text-navy mt-3">ধন্যবাদ!</h2><p className="text-sm text-slate-600 mt-2">আপনার অর্ডার জমা হয়েছে। আমরা পেমেন্ট যাচাই করে আপডেট জানাব। আপনার অর্ডার আইডি:</p>
  <p className="font-mono font-bold text-lg text-primary mt-2">{done.slice(0,8).toUpperCase()}</p>
  <Link href={`/orders/${done}`} className="btn mt-5">অর্ডার দেখুন</Link></div></Shell>;
 if(!user)return <Shell back title={w.name}><div className="card p-6 mt-4 text-center"><p className="text-slate-600">অর্ডার করতে আগে লগইন করুন।</p><Link href={`/login?next=/${type}/${id}`} className="btn mt-4">লগইন করুন</Link><Link href="/signup" className="btn2 mt-3">নতুন অ্যাকাউন্ট খুলুন</Link></div></Shell>;
 if(!profile?.phone)return <Shell back title={w.name}><NeedPhone/></Shell>;
 const rate=Number(w[type+"Rate"]||0),fp=Number(w.feePercent||0),cents=Math.round(parseFloat(usd||"0")*100);
 const base=Math.round(cents*rate),fee=Math.round(base*fp/100),total=buy?base+fee:base-fee;
 const min=Number(w.minAmount||0),max=Number(w.maxAmount||0);
 const pick=(f?:File)=>{setErr("");if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type))return setErr("শুধু JPG, PNG বা WebP ছবি দিন।");
  if(f.size>5*1024*1024)return setErr("ছবি ৫MB এর কম হতে হবে।");setFile(f);setPrev(URL.createObjectURL(f));};
 async function submit(){
  setErr("");
  if(!(cents>0))return setErr("ডলারের পরিমাণ লিখুন।");
  if(min&&cents<min*100)return setErr(`সর্বনিম্ন $${min} দিতে হবে।`);
  if(max&&cents>max*100)return setErr(`সর্বোচ্চ $${max} দেওয়া যাবে।`);
  if(!pm)return setErr(buy?"পেমেন্ট মেথড বেছে নিন।":"পেআউট মেথড বেছে নিন।");
  if(!buy&&!acct.trim())return setErr("আপনার ওয়ালেট অ্যাকাউন্ট/আইডি লিখুন।");
  if(!buy&&recv.trim().length<6)return setErr("টাকা পাওয়ার নম্বর/অ্যাকাউন্ট লিখুন।");
  if(tx.trim().length<4)return setErr("ট্রানজেকশন আইডি লিখুন।");
  if(!file)return setErr("পেমেন্টের স্ক্রিনশট দিন।");
  if(!confirm(`${buy?"কেনার":"বিক্রির"} অর্ডার জমা দিতে চান?\n$${(cents/100).toFixed(2)} → ${taka(total)}`))return;
  setBusy(true);
  try{
   const fd=new FormData();fd.append("file",file);
   const r=await fetch("/api/upload",{method:"POST",body:fd});const j=await r.json().catch(()=>({}));
   if(!r.ok||!j.url)throw new Error(j.error||"ছবি আপলোড হয়নি। আবার চেষ্টা করুন।");
   const ref=doc(collection(db,"orders"));const txKey=`${pm.id}_${tx.trim().toUpperCase().replace(/\s+/g,"")}`;
   const b=writeBatch(db);
   b.set(doc(db,"txIds",txKey),{orderId:ref.id,userId:user.uid,createdAt:serverTimestamp()});
   b.set(ref,{userId:user.uid,orderType:type,walletId:id,itemSnapshot:{name:w.name,logoUrl:w.logoUrl||""},usdCents:cents,
    rateSnapshot:{rate,feePercent:fp,quotedAt:Timestamp.now()},basePoisha:base,feePoisha:fee,totalPoisha:total,
    paymentMethodSnapshot:{id:pm.id,name:pm.name||"",accountName:pm.accountName||"",accountNumber:pm.accountNumber||"",accountType:pm.accountType||"",instructions:pm.instructions||""},
    transactionId:tx.trim(),txKey,proofImageUrl:j.url,
    customerDetails:{name:profile.name||"",phone:profile.phone,walletAccount:acct.trim(),payoutNumber:recv.trim()},
    status:"pending",statusHistory:[{status:"pending",at:Timestamp.now()}],createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
   await b.commit();setDone(ref.id);
  }catch(e:any){setErr(e?.code==="permission-denied"?"এই ট্রানজেকশন আইডি আগেই ব্যবহার করা হয়েছে, অথবা অর্ডার জমা দেওয়া যায়নি।":(e?.message||"ত্রুটি হয়েছে।"));}
  finally{setBusy(false);}}
 return <Shell back title={`${w.name} – ডলার ${buy?"কিনুন":"বিক্রি"}`}>
  <div className="card p-4 mt-4"><label className="text-xs text-slate-500">{buy?"আপনি কিনবেন":"আপনি বিক্রি করবেন"} (USD)</label>
   <div className="flex items-center border-b-2 border-primary/30"><span className="text-2xl font-bold text-navy">$</span><input className="flex-1 text-3xl font-bold py-2 px-2 outline-none bg-transparent" inputMode="decimal" placeholder="0.00" value={usd} onChange={e=>setUsd(e.target.value.replace(/[^0-9.]/g,""))}/></div>
   <p className="mx-auto my-3 w-fit bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold">১ USD = ৳{rate}{fp>0&&` (+${fp}% ফি ${buy?"যোগ":"বাদ"})`}</p>
   <label className="text-xs text-slate-500">{buy?"আপনাকে দিতে হবে":"আপনি পাবেন"}</label><p className="text-3xl font-bold text-navy py-2">{cents>0?taka(total):"৳0"}</p>
   {cents>0&&<p className="text-xs text-slate-500">ডলার × রেট = {taka(base)}{fee>0&&`, ফি = ${taka(fee)}`}। এই রেট আপনার অর্ডারের জন্য নির্ধারিত থাকবে।</p>}
   {(min||max)&&<p className="text-xs text-slate-400 mt-1">লিমিট: ${min} – ${max||"সীমাহীন"}</p>}</div>
  {!buy&&<Step n={2} title="USD পাঠান"><div className="bg-sky-50 rounded-xl p-3 text-sm"><p>এই অ্যাকাউন্টে USD পাঠান:</p><b className="text-navy text-base break-all">{w.receiveAccount||"অ্যাডমিন এখনো যোগ করেনি"}</b>{w.sellInstructions&&<p className="mt-2 whitespace-pre-line text-slate-600">{w.sellInstructions}</p>}</div>
   <input className="input mt-3" placeholder={`আপনার ${w.name} অ্যাকাউন্ট/আইডি`} value={acct} onChange={e=>setAcct(e.target.value)}/></Step>}
  <Step n={buy?2:3} title={buy?"পেমেন্ট মেথড":"টাকা পাওয়ার মেথড"}>
   {methods.length?<div className="grid grid-cols-2 gap-3">{methods.map((m:any)=><button key={m.id} type="button" onClick={()=>setPm(m)} className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 ${pm?.id===m.id?"border-primary bg-sky-50":"border-slate-200"}`}><Img src={m.logoUrl} alt={m.name} className="w-12 h-12 rounded-lg object-contain"/><span className="text-sm font-semibold">{m.name}</span></button>)}</div>:<Empty text="কোনো পেমেন্ট মেথড চালু নেই।"/>}
   {pm&&buy&&<div className="bg-sky-50 rounded-xl p-3 mt-3 text-sm"><p>{pm.accountType||"পেমেন্ট"} করুন এই নম্বরে:</p><b className="text-lg text-navy break-all">{pm.accountNumber}</b><p className="text-slate-600">{pm.accountName}</p>{pm.instructions&&<p className="mt-2 whitespace-pre-line text-slate-600">{pm.instructions}</p>}{cents>0&&<p className="mt-2 font-semibold text-navy">মোট: {taka(total)}</p>}</div>}
   {pm&&!buy&&<input className="input mt-3" placeholder={`${pm.name} নম্বর/অ্যাকাউন্ট`} value={recv} onChange={e=>setRecv(e.target.value)}/>}</Step>
  <Step n={buy?3:4} title="পেমেন্ট প্রমাণ">
   <input className="input" placeholder={buy?"আপনার পেমেন্টের ট্রানজেকশন আইডি":"USD পাঠানোর ট্রানজেকশন/রেফারেন্স আইডি"} value={tx} onChange={e=>setTx(e.target.value)}/>
   <label className="mt-3 block border-2 border-dashed border-slate-300 rounded-xl p-4 text-center text-sm text-slate-500 cursor-pointer">{prev?<img src={prev} alt="প্রিভিউ" className="max-h-56 mx-auto rounded-lg"/>:"স্ক্রিনশট বেছে নিন (JPG/PNG/WebP, সর্বোচ্চ ৫MB)"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>pick(e.target.files?.[0])}/></label></Step>
  {err&&<p className="text-red-600 text-sm mt-4 bg-red-50 rounded-xl p-3">{err}</p>}
  <button className="btn mt-4" disabled={busy} onClick={submit}>{busy?<><Loader2 className="animate-spin" size={18}/>জমা হচ্ছে…</>:"অর্ডার জমা দিন"}</button>
  <p className="text-xs text-slate-400 text-center mt-3">স্ক্রিনশট বা ট্রানজেকশন আইডি জমা দিলেই অর্ডার সম্পন্ন হয় না। আমরা নিজে যাচাই করে স্ট্যাটাস আপডেট করি।</p></Shell>;}
