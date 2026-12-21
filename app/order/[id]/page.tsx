"use client";
import {useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {CheckCircle2,Loader2} from "lucide-react";
import {useAuth} from "@/lib/auth";import {useDocData,usePayMethods,useFlag} from "@/lib/data";
import {uploadProof,placeOrder,orderErr} from "@/lib/order";import {CATS} from "@/lib/cats";
import {Shell,Img,Loading,Empty,Step,NeedPhone,taka,S} from "@/lib/ui";
import {MethodPicker,Proof} from "@/components/Pay";import ProviderCard from "@/components/ProviderCard";import AutoPay from "@/components/AutoPay";import {startAutoPayment} from "@/lib/payClient";
export default function P(){
 const {id}=useParams() as any;const {user,profile,loading}=useAuth();const it=useDocData("items",id);const methods=usePayMethods("in");const allowProof=useFlag("proofUpload");const manual=useFlag("manualPayment");
 const [amt,setAmt]=useState("");const [acct,setAcct]=useState("");const [pm,setPm]=useState<any>(null);const [tx,setTx]=useState("");const [file,setFile]=useState<File|null>(null);const [prev,setPrev]=useState("");
 const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");
 if(loading||it===undefined||methods===null)return <Shell back><Loading/></Shell>;
 if(!it||it.active===false||(it.availability&&it.availability!=="available")||!(it.price||it.rate))return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="এই সার্ভিসটি এখন অর্ডার নেওয়া হচ্ছে না।"/></div></Shell>;
 if(done)return <Shell title="অর্ডার জমা হয়েছে"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/><h2 className="font-bold text-xl text-navy mt-3">ধন্যবাদ!</h2>
  <p className="text-sm text-slate-600 mt-2">আপনার অর্ডার জমা হয়েছে (Pending)। পেমেন্ট যাচাইয়ের পর আপডেট জানানো হবে। অর্ডার আইডি:</p><p className="font-mono font-bold text-lg text-primary mt-2">{done.slice(0,8).toUpperCase()}</p><Link href={`/orders/${done}`} className="btn mt-5">অর্ডার দেখুন</Link></div></Shell>;
 if(!user)return <Shell back title={S(it.name)}><div className="card p-6 mt-4 text-center"><p className="text-slate-600">অর্ডার করতে আগে লগইন করুন।</p><Link href={`/login?next=/order/${id}`} className="btn mt-4">লগইন করুন</Link></div></Shell>;
 if(!profile?.phone)return <Shell back title={S(it.name)}><NeedPhone/></Shell>;
 const rated=!!it.rate&&!it.price;const a=parseFloat(amt||"0");const min=Number(it.minAmount||0),max=Number(it.maxAmount||0);
 const base=rated?Math.round(a*Number(it.rate)*100):Math.round(Number(it.price)*100);const fp=Number(it.feePercent||0);const fee=Math.round(base*fp/100);const total=base+fee;const cat=CATS[it.category]||{g:"other",wa:false};
 async function autoPay(){setErr("");
  if(rated){if(!(a>0))return setErr("পরিমাণ লিখুন।");if(min&&a<min)return setErr(`সর্বনিম্ন ${min} ${S(it.unit)}`);if(max&&a>max)return setErr(`সর্বোচ্চ ${max} ${S(it.unit)}`);}
  if(it.inputLabel&&!acct.trim())return setErr(`${S(it.inputLabel)} লিখুন।`);
  if(!confirm(`পেমেন্ট করতে চান?\n${S(it.name)} → ${taka(total)}`))return;setBusy(true);
  try{await startAutoPayment({kind:"item",itemId:id,amount:rated?a:1,walletAccount:acct.trim()});}
  catch(e:any){setErr(e.message||"পেমেন্ট শুরু হয়নি।");setBusy(false);}}
 async function submit(){setErr("");
  if(rated){if(!(a>0))return setErr("পরিমাণ লিখুন।");if(min&&a<min)return setErr(`সর্বনিম্ন ${min} ${S(it.unit)}`);if(max&&a>max)return setErr(`সর্বোচ্চ ${max} ${S(it.unit)}`);}
  if(it.inputLabel&&!acct.trim())return setErr(`${S(it.inputLabel)} লিখুন।`);if(!pm)return setErr("পেমেন্ট মেথড বেছে নিন।");
  if(tx.trim().length<4)return setErr("ট্রানজেকশন আইডি লিখুন।");
  if(!confirm(`অর্ডার জমা দিতে চান?\n${S(it.name)} → ${taka(total)}`))return;setBusy(true);
  try{const url=file?await uploadProof(file):"";
   setDone(await placeOrder(user.uid,pm.id,tx,{orderType:"item",group:cat.g,category:it.category,itemId:id,itemSnapshot:{name:S(it.name),logoUrl:S(it.imageUrl),category:S(it.category)},
    amount:rated?a:1,unit:S(it.unit),rateSnapshot:{rate:Number(it.rate||it.price),feePercent:fp},basePoisha:base,feePoisha:fee,totalPoisha:total,usdCents:0,whatsappAfter:it.whatsappAfter!=null?!!it.whatsappAfter:!!cat.wa,
    paymentMethodSnapshot:{id:pm.id,name:S(pm.name),accountName:S(pm.accountName),accountNumber:S(pm.accountNumber),accountType:S(pm.accountType),instructions:S(pm.instructions)},
    proofImageUrl:url,customerDetails:{name:profile.name||"",phone:profile.phone,walletAccount:acct.trim(),payoutNumber:""}}));
  }catch(e:any){setErr(orderErr(e));}finally{setBusy(false);}}
 let n=1;
 return <Shell back title={S(it.name)}>
  <div className="card p-4 mt-4 flex gap-3 items-center"><Img src={S(it.imageUrl)} alt={S(it.name)} className="w-16 h-16 rounded-xl"/><div><b className="text-navy">{S(it.name)}</b><p className="text-primary font-bold">{rated?`৳${S(it.rate)} / ${S(it.unit)||"ইউনিট"}`:`৳${S(it.price)}`}</p></div></div>
  {rated&&<Step n={n++} title="পরিমাণ"><div className="flex items-center gap-2"><input className="input" inputMode="decimal" placeholder={`পরিমাণ (${S(it.unit)||"ইউনিট"})`} value={amt} onChange={e=>setAmt(e.target.value.replace(/[^0-9.]/g,""))}/></div>
   {(min||max)&&<p className="text-xs text-slate-400 mt-1">লিমিট: {min} – {max||"সীমাহীন"}</p>}{a>0&&<p className="mt-2 font-bold text-navy">মোট: {taka(total)}{fee>0&&` (সার্ভিস চার্জ ${fp}% সহ)`}</p>}</Step>}
  {it.inputLabel&&<Step n={n++} title={S(it.inputLabel)}><input className="input" placeholder={S(it.inputLabel)} value={acct} onChange={e=>setAcct(e.target.value)}/></Step>}
  {!manual?<Step n={n++} title="অটো পেমেন্ট"><AutoPay amountPoisha={total} busy={busy} onPay={autoPay}/></Step>
  :<><Step n={n++} title="পেমেন্ট মেথড"><MethodPicker methods={methods} pm={pm} setPm={setPm}>{null}</MethodPicker>
   {pm&&<ProviderCard pm={pm} amount={total>0?taka(total):""}><Proof tx={tx} setTx={setTx} file={file} setFile={setFile} prev={prev} setPrev={setPrev} setErr={setErr} allowProof={allowProof}/></ProviderCard>}</Step>
  {err&&<p className="text-red-600 text-sm mt-4 bg-red-50 rounded-xl p-3">{err}</p>}
  </>}
  {err&&!manual&&<p className="text-red-600 text-sm mt-4 bg-red-50 rounded-xl p-3">{err}</p>}
  {manual&&<><button className="btn mt-4" disabled={busy} onClick={submit}>{busy?<><Loader2 className="animate-spin" size={18}/>জমা হচ্ছে…</>:"অর্ডার জমা দিন"}</button>
  <p className="text-xs text-slate-400 text-center mt-3">পেমেন্ট যাচাই না হওয়া পর্যন্ত অর্ডার Pending থাকবে।</p></>}</Shell>;}
