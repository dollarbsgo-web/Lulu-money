"use client";
import {useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {CheckCircle2,Loader2,ShieldCheck} from "lucide-react";
import {useDocData,usePayMethods,useFlag} from "@/lib/data";
import {uploadProof,placeOrder,orderErr} from "@/lib/order";
import {Shell,Loading,Empty,Step,taka,S,Img} from "@/lib/ui";
import {MethodPicker,Proof} from "./Pay";import ProviderCard,{CopyBtn} from "./ProviderCard";import NeedLogin from "./NeedLogin";import AutoPay from "./AutoPay";import {startAutoPayment} from "@/lib/payClient";
const mask=(s:string)=>s.length<=4?s:s.slice(0,2)+"•".repeat(Math.max(2,s.length-4))+s.slice(-2);
export default function OrderFlow({type}:{type:"buy"|"sell"}){
 const {id}=useParams() as any;const w=useDocData("wallets",id);const methods=usePayMethods("in");const allowProof=useFlag("proofUpload");const manual=useFlag("manualPayment");
 const [stage,setStage]=useState(1);const [usd,setUsd]=useState("");const [pm,setPm]=useState<any>(null);const [acct,setAcct]=useState("");
 const [tx,setTx]=useState("");const [file,setFile]=useState<File|null>(null);const [prev,setPrev]=useState("");
 const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");const buy=type==="buy";
 return <NeedLogin title="অর্ডার" next={`/${type}/${id}`}>{({user,profile}:any)=>{
 if(w===undefined||methods===null)return <Shell back><Loading/></Shell>;
 if(!w||w.active===false||!w[type+"Enabled"]||(w.availability&&w.availability!=="available"))return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="এই সার্ভিসটি এখন চালু নেই।"/></div></Shell>;
 if(done)return <Shell title="অর্ডার জমা হয়েছে"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/><h2 className="font-bold text-xl text-navy mt-3">ধন্যবাদ!</h2>
  <p className="text-sm text-slate-600 mt-2">আপনার অর্ডার <b>যাচাইয়ের অপেক্ষায়</b> আছে (Pending Review)। আমরা নিজে যাচাই করে আপডেট জানাব। অর্ডার আইডি:</p><p className="font-mono font-bold text-lg text-primary mt-2">{done.slice(0,8).toUpperCase()}</p><Link href={`/orders/${done}`} className="btn mt-5">অর্ডার দেখুন</Link></div></Shell>;
 const rate=Number(w[type+"Rate"]||0),fp=Number(w.feePercent||0),cents=Math.round(parseFloat(usd||"0")*100);
 const base=Math.round(cents*rate),fee=Math.round(base*fp/100),total=buy?base+fee:base-fee;const min=Number(w.minAmount||0),max=Number(w.maxAmount||0);
 const upd=w.updatedAt?.seconds?new Date(w.updatedAt.seconds*1000).toLocaleString():"";
 const next=()=>{setErr("");
  if(!(cents>0))return setErr("ডলারের পরিমাণ লিখুন।");if(min&&cents<min*100)return setErr(`সর্বনিম্ন $${min} দিতে হবে।`);if(max&&cents>max*100)return setErr(`সর্বোচ্চ $${max} দেওয়া যাবে।`);
  if(!acct.trim())return setErr(S(w.recipientLabel)?`${S(w.recipientLabel)} লিখুন।`:"আপনার ওয়ালেট তথ্য লিখুন।");setStage(2);};
 async function autoPay(){setErr("");setBusy(true);
  try{await startAutoPayment({kind:"buy",walletId:id,usd:cents/100,walletAccount:acct.trim()});}
  catch(e:any){setErr(e.message||"পেমেন্ট শুরু হয়নি।");setBusy(false);}}
 async function submit(){setErr("");
  if(!pm&&buy)return setErr("পেমেন্ট মেথড বেছে নিন।");if(tx.trim().length<4)return setErr("ট্রানজেকশন আইডি লিখুন।");
  setBusy(true);
  try{const url=file?await uploadProof(file):"";const pmx=pm||{id:"usd",name:"USD Transfer"};
   setDone(await placeOrder(user.uid,pmx.id,tx,{orderType:type,group:type,walletId:id,itemSnapshot:{name:S(w.name),logoUrl:S(w.logoUrl)},usdCents:cents,
    rateSnapshot:{rate,feePercent:fp,quotedAt:new Date().toISOString()},basePoisha:base,feePoisha:fee,totalPoisha:total,creditToWallet:!buy,
    paymentMethodSnapshot:{id:pmx.id,name:S(pmx.name),accountName:S(pmx.accountName),accountNumber:S(pmx.accountNumber),accountType:S(pmx.accountType),instructions:S(pmx.instructions)},
    proofImageUrl:url,customerDetails:{name:profile.name||"",phone:profile.phone,walletAccount:acct.trim(),payoutNumber:""}}));
  }catch(e:any){setErr(orderErr(e));}finally{setBusy(false);}}
 const R=(a:string,b:any)=><div className="flex justify-between gap-4 py-2 border-b border-slate-100 text-sm"><span className="text-slate-500">{a}</span><b className="text-navy text-right break-all">{b}</b></div>;
 return <Shell back title={`${S(w.name)} – ডলার ${buy?"কিনুন":"বিক্রি"}`}>
  <div className="card p-4 mt-4 flex gap-3 items-center"><Img src={S(w.logoUrl)} alt={S(w.name)} className="w-12 h-12 rounded-xl"/><div className="flex-1 text-sm"><b className="text-navy block">{S(w.name)}</b><span className="text-slate-500">১ USD = <b className="text-primary">৳{rate}</b>{fp>0&&` • ফি ${fp}%`}</span>
   <p className="text-[11px] text-slate-400">{(min||max)&&`লিমিট $${min}–$${max||"∞"}`}{upd&&` • রেট আপডেট: ${upd}`}</p></div></div>
  <p className="text-[11px] text-slate-400 mt-1 px-1">রেট নির্দেশক; অর্ডার জমা দেওয়ার সময়ের রেট অর্ডারে সংরক্ষিত হয়।</p>
  {stage===1&&<><div className="card p-4 mt-3"><label className="text-xs text-slate-500">{buy?"আপনি কত ডলার পেতে চান":"আপনি কত ডলার বিক্রি করবেন"} (USD)</label>
   <div className="flex items-center border-b-2 border-primary/30"><span className="text-2xl font-bold text-navy">$</span><input className="flex-1 text-3xl font-bold py-2 px-2 outline-none bg-transparent" inputMode="decimal" placeholder="0.00" value={usd} onChange={e=>setUsd(e.target.value.replace(/[^0-9.]/g,""))}/></div>
   <label className="text-xs text-slate-500 mt-3 block">{buy?"মোট দিতে হবে":"আনুমানিক ওয়ালেটে জমা হবে"}</label><p className="text-3xl font-bold text-navy py-1">{cents>0?taka(total):"৳0"}</p>
   {cents>0&&<p className="text-xs text-slate-500">ডলার × রেট = {taka(base)}{fee>0&&`, ফি = ${taka(fee)}`}</p>}</div>
   <Step n={2} title={buy?"ডলার কোথায় পাবেন (আপনার তথ্য)":"আপনার ওয়ালেট/অ্যাকাউন্ট তথ্য"}><input className="input" placeholder={S(w.recipientLabel)||(buy?`আপনার ${S(w.name)} UID / Email / ঠিকানা`:`আপনার ${S(w.name)} অ্যাকাউন্ট ইমেইল/আইডি`)} value={acct} onChange={e=>setAcct(e.target.value)}/>
    <p className="text-[11px] text-slate-400 mt-2 flex gap-1"><ShieldCheck size={13}/>পাসওয়ার্ড, পিন, OTP, রিকভারি ফ্রেজ বা 2FA কোড কখনো দেবেন না।</p></Step>
   {err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}<button className="btn mt-4" onClick={next}>রিভিউ করুন</button></>}
  {stage===2&&<div className="card p-4 mt-3"><b className="text-navy">অর্ডার রিভিউ</b><div className="mt-2">{R("সার্ভিস",S(w.name))}{R(buy?"পেতে চান":"বিক্রি করবেন",`$${(cents/100).toFixed(2)}`)}{R("রেট",`৳${rate}`)}{R("ডলার × রেট",taka(base))}{fee>0&&R("ফি",taka(fee))}{R(buy?"মোট দিতে হবে":"ওয়ালেটে জমা হবে (যাচাইয়ের পর)",taka(total))}{R("আপনার তথ্য",mask(acct))}</div>
   {!buy&&<p className="text-xs text-slate-500 bg-teal-50 rounded-lg p-2.5 mt-3">যাচাই শেষে টাকা আপনার ওয়ালেটে জমা হবে। এরপর উইথড্র করতে পারবেন।</p>}
   <div className="grid grid-cols-2 gap-3 mt-4"><button className="btn2" onClick={()=>setStage(1)}>সম্পাদনা</button><button className="btn" onClick={()=>setStage(3)}>{buy?"পেমেন্টে যান":"পরের ধাপ"}</button></div></div>}
  {stage===3&&<>{buy&&!manual?<><Step n={3} title="অটো পেমেন্ট"><AutoPay amountPoisha={total} busy={busy} onPay={autoPay}/></Step>
    {err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}
    <button className="btn2 mt-4" onClick={()=>setStage(2)}>পিছনে</button></>
   :buy?<Step n={3} title="পেমেন্ট মেথড"><MethodPicker methods={methods} pm={pm} setPm={setPm}>{null}</MethodPicker>
    {pm&&<ProviderCard pm={pm} amount={taka(total)}><Proof tx={tx} setTx={setTx} file={file} setFile={setFile} prev={prev} setPrev={setPrev} setErr={setErr} allowProof={allowProof}/></ProviderCard>}</Step>
   :<Step n={3} title="USD পাঠান"><div className="rounded-2xl bg-navy text-white p-4"><p className="text-sm">এই অ্যাকাউন্টে USD পাঠান:</p><b className="text-yellow-300 text-lg break-all block mt-1">{S(w.receiveAccount)||"অ্যাডমিন এখনো যোগ করেনি"}</b>{S(w.receiveAccount)&&<div className="mt-1"><CopyBtn text={S(w.receiveAccount)}/></div>}
    {w.sellInstructions&&<p className="mt-2 text-xs whitespace-pre-line text-white/80">{S(w.sellInstructions)}</p>}
    <div className="mt-3"><Proof tx={tx} setTx={setTx} file={file} setFile={setFile} prev={prev} setPrev={setPrev} setErr={setErr} allowProof={allowProof} label="USD পাঠানোর ট্রানজেকশন/রেফারেন্স আইডি"/></div></div></Step>}
   {err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}
   <div className="grid grid-cols-2 gap-3 mt-4"><button className="btn2" onClick={()=>setStage(2)}>পিছনে</button><button className="btn" disabled={busy||(buy&&!pm)} onClick={submit}>{busy?<Loader2 className="animate-spin" size={18}/>:"জমা দিন (যাচাইয়ের জন্য)"}</button></div>
   <p className="text-xs text-slate-400 text-center mt-3">ট্রানজেকশন আইডি জমা দিলেই অর্ডার সম্পন্ন হয় না। আমরা নিজে যাচাই করে স্ট্যাটাস আপডেট করি।</p></>}
  </Shell>;}}</NeedLogin>;}
