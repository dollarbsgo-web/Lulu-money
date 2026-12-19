"use client";
import {useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {CheckCircle2,Loader2} from "lucide-react";
import {useAuth} from "@/lib/auth";
import {useDocData,usePayMethods} from "@/lib/data";
import {uploadProof,placeOrder,orderErr} from "@/lib/order";
import {Shell,Loading,Empty,Step,NeedPhone,taka,S} from "@/lib/ui";
import {MethodPicker,PayInfo,Proof} from "./Pay";
export default function OrderFlow({type}:{type:"buy"|"sell"}){
 const {id}=useParams() as any;const {user,profile,loading}=useAuth();
 const w=useDocData("wallets",id);const methods=usePayMethods();
 const [usd,setUsd]=useState("");const [pm,setPm]=useState<any>(null);const [acct,setAcct]=useState("");const [recv,setRecv]=useState("");
 const [tx,setTx]=useState("");const [file,setFile]=useState<File|null>(null);const [prev,setPrev]=useState("");
 const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");const buy=type==="buy";
 if(loading||w===undefined||methods===null)return <Shell back><Loading/></Shell>;
 if(!w||w.active===false||!w[type+"Enabled"]||(w.availability&&w.availability!=="available"))return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="এই সার্ভিসটি এখন চালু নেই।"/></div></Shell>;
 if(done)return <Shell title="অর্ডার জমা হয়েছে"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/>
  <h2 className="font-bold text-xl text-navy mt-3">ধন্যবাদ!</h2><p className="text-sm text-slate-600 mt-2">আপনার অর্ডার জমা হয়েছে (Pending)। আমরা পেমেন্ট যাচাই করে আপডেট জানাব। অর্ডার আইডি:</p>
  <p className="font-mono font-bold text-lg text-primary mt-2">{done.slice(0,8).toUpperCase()}</p><Link href={`/orders/${done}`} className="btn mt-5">অর্ডার দেখুন</Link></div></Shell>;
 if(!user)return <Shell back title={S(w.name)}><div className="card p-6 mt-4 text-center"><p className="text-slate-600">অর্ডার করতে আগে লগইন করুন।</p><Link href={`/login?next=/${type}/${id}`} className="btn mt-4">লগইন করুন</Link><Link href="/signup" className="btn2 mt-3">নতুন অ্যাকাউন্ট খুলুন</Link></div></Shell>;
 if(!profile?.phone)return <Shell back title={S(w.name)}><NeedPhone/></Shell>;
 const rate=Number(w[type+"Rate"]||0),fp=Number(w.feePercent||0),cents=Math.round(parseFloat(usd||"0")*100);
 const base=Math.round(cents*rate),fee=Math.round(base*fp/100),total=buy?base+fee:base-fee;const min=Number(w.minAmount||0),max=Number(w.maxAmount||0);
 async function submit(){
  setErr("");
  if(!(cents>0))return setErr("ডলারের পরিমাণ লিখুন।");if(min&&cents<min*100)return setErr(`সর্বনিম্ন $${min} দিতে হবে।`);if(max&&cents>max*100)return setErr(`সর্বোচ্চ $${max} দেওয়া যাবে।`);
  if(!acct.trim())return setErr(buy?"আপনার ওয়ালেট আইডি/অ্যাকাউন্ট তথ্য লিখুন।":"আপনার ওয়ালেট/অ্যাকাউন্ট তথ্য লিখুন।");
  if(!pm)return setErr(buy?"পেমেন্ট মেথড বেছে নিন।":"টাকা গ্রহণের মাধ্যম বেছে নিন।");
  if(!buy&&recv.trim().length<6)return setErr("টাকা পাওয়ার নম্বর/অ্যাকাউন্ট লিখুন।");
  if(tx.trim().length<4)return setErr("ট্রানজেকশন আইডি লিখুন।");if(!file)return setErr("পেমেন্টের স্ক্রিনশট দিন।");
  if(!confirm(`${buy?"কেনার":"বিক্রির"} অর্ডার জমা দিতে চান?\n$${(cents/100).toFixed(2)} → ${taka(total)}`))return;
  setBusy(true);
  try{const url=await uploadProof(file);
   setDone(await placeOrder(user.uid,pm.id,tx,{orderType:type,group:type,walletId:id,itemSnapshot:{name:S(w.name),logoUrl:S(w.logoUrl)},usdCents:cents,
    rateSnapshot:{rate,feePercent:fp},basePoisha:base,feePoisha:fee,totalPoisha:total,
    paymentMethodSnapshot:{id:pm.id,name:S(pm.name),accountName:S(pm.accountName),accountNumber:S(pm.accountNumber),accountType:S(pm.accountType),instructions:S(pm.instructions)},
    proofImageUrl:url,customerDetails:{name:profile.name||"",phone:profile.phone,walletAccount:acct.trim(),payoutNumber:recv.trim()}}));
  }catch(e:any){setErr(orderErr(e));}finally{setBusy(false);}}
 return <Shell back title={`${S(w.name)} – ডলার ${buy?"কিনুন":"বিক্রি"}`}>
  <div className="card p-4 mt-4"><label className="text-xs text-slate-500">{buy?"কত ডলার কিনবেন":"কত ডলার বিক্রি করবেন"} (USD)</label>
   <div className="flex items-center border-b-2 border-primary/30"><span className="text-2xl font-bold text-navy">$</span><input className="flex-1 text-3xl font-bold py-2 px-2 outline-none bg-transparent" inputMode="decimal" placeholder="0.00" value={usd} onChange={e=>setUsd(e.target.value.replace(/[^0-9.]/g,""))}/></div>
   <p className="mx-auto my-3 w-fit bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold">১ USD = ৳{rate}{fp>0&&` (${fp}% ফি ${buy?"যোগ":"বাদ"})`}</p>
   <label className="text-xs text-slate-500">{buy?"মোট দিতে হবে":"আপনি পাবেন"}</label><p className="text-3xl font-bold text-navy py-1">{cents>0?taka(total):"৳0"}</p>
   {cents>0&&<p className="text-xs text-slate-500">ডলার × রেট = {taka(base)}{fee>0&&`, ফি = ${taka(fee)}`}। এই রেট আপনার অর্ডারের জন্য নির্ধারিত থাকবে।</p>}{(min||max)&&<p className="text-xs text-slate-400 mt-1">লিমিট: ${min} – ${max||"সীমাহীন"}</p>}</div>
  {!buy&&<Step n={2} title="USD পাঠান"><div className="bg-sky-50 rounded-xl p-3 text-sm"><p>এই অ্যাকাউন্টে USD পাঠান:</p><b className="text-navy text-base break-all">{S(w.receiveAccount)||"অ্যাডমিন এখনো যোগ করেনি"}</b>{w.sellInstructions&&<p className="mt-2 whitespace-pre-line text-slate-600">{S(w.sellInstructions)}</p>}</div></Step>}
  <Step n={buy?2:3} title={buy?"আপনার ওয়ালেট/অ্যাকাউন্ট তথ্য":"আপনার ওয়ালেট/অ্যাকাউন্ট তথ্য"}><input className="input" placeholder={buy?`আপনার ${S(w.name)} Wallet ID / UID / Email`:`আপনার ${S(w.name)} অ্যাকাউন্ট ইমেইল/আইডি`} value={acct} onChange={e=>setAcct(e.target.value)}/></Step>
  <Step n={buy?3:4} title={buy?"পেমেন্ট মেথড":"টাকা গ্রহণের মাধ্যম"}><MethodPicker methods={methods} pm={pm} setPm={setPm}>
   {buy?<PayInfo pm={pm} total={cents>0?taka(total):""}/>:<input className="input mt-3" placeholder={`আপনার ${S(pm?.name)} নম্বর/অ্যাকাউন্ট`} value={recv} onChange={e=>setRecv(e.target.value)}/>}</MethodPicker></Step>
  <Step n={buy?4:5} title="ট্রানজেকশন আইডি ও স্ক্রিনশট"><Proof tx={tx} setTx={setTx} file={file} setFile={setFile} prev={prev} setPrev={setPrev} setErr={setErr} label={buy?"আপনার পেমেন্টের ট্রানজেকশন আইডি":"USD পাঠানোর ট্রানজেকশন/রেফারেন্স আইডি"}/></Step>
  {err&&<p className="text-red-600 text-sm mt-4 bg-red-50 rounded-xl p-3">{err}</p>}
  <button className="btn mt-4" disabled={busy} onClick={submit}>{busy?<><Loader2 className="animate-spin" size={18}/>জমা হচ্ছে…</>:buy?"অর্ডার জমা দিন":"রিকোয়েস্ট জমা দিন"}</button>
  <p className="text-xs text-slate-400 text-center mt-3">স্ক্রিনশট বা ট্রানজেকশন আইডি জমা দিলেই অর্ডার সম্পন্ন হয় না। আমরা নিজে যাচাই করে স্ট্যাটাস আপডেট করি।</p></Shell>;}
