"use client";
import {useState} from "react";
import Link from "next/link";
import {CheckCircle2,Loader2} from "lucide-react";
import {usePayMethods,useFlag} from "@/lib/data";import {uploadProof,placeOrder,orderErr} from "@/lib/order";
import {Shell,Loading,Step,taka,S} from "@/lib/ui";import {MethodPicker,Proof} from "@/components/Pay";import ProviderCard from "@/components/ProviderCard";import NeedLogin from "@/components/NeedLogin";import AutoPay from "@/components/AutoPay";import {startAutoPayment} from "@/lib/payClient";
export default function P(){
 const methods=usePayMethods("in");const allowProof=useFlag("proofUpload");const manual=useFlag("manualPayment");
 const [amt,setAmt]=useState("");const [pm,setPm]=useState<any>(null);const [stage,setStage]=useState(1);const [tx,setTx]=useState("");const [file,setFile]=useState<File|null>(null);const [prev,setPrev]=useState("");const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");
 return <NeedLogin title="ডিপোজিট" next="/deposit">{({user,profile}:any)=>{
  if(methods===null)return <Shell back title="ডিপোজিট"><Loading/></Shell>;
  if(done)return <Shell title="ডিপোজিট জমা হয়েছে"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/><h2 className="font-bold text-xl text-navy mt-3">অনুরোধ জমা হয়েছে</h2><p className="text-sm text-slate-600 mt-2">যাচাইয়ের পর টাকা আপনার ওয়ালেটে জমা হবে। যাচাইয়ের আগে ব্যালেন্সে যোগ হয় না। আইডি:</p><p className="font-mono font-bold text-primary mt-2">{done.slice(0,8).toUpperCase()}</p><Link href={`/orders/${done}`} className="btn mt-5">বিস্তারিত দেখুন</Link></div></Shell>;
  const a=Math.round(parseFloat(amt||"0")*100);const fp=Number(pm?.feePercent||0);const fee=Math.round(a*fp/100);const pay=a+fee;const min=Number(pm?.minAmount||0),max=Number(pm?.maxAmount||0);
  const autoPay=async()=>{setErr("");if(!(a>=1000))return setErr("সর্বনিম্ন ৳10 ডিপোজিট করুন।");setBusy(true);
   try{await startAutoPayment({kind:"deposit",amount:a/100});}catch(e:any){setErr(e.message||"পেমেন্ট শুরু হয়নি।");setBusy(false);}};
  const next=()=>{setErr("");if(!(a>0))return setErr("পরিমাণ লিখুন।");if(!pm)return setErr("পেমেন্ট মেথড বেছে নিন।");if(min&&a<min*100)return setErr(`সর্বনিম্ন ৳${min}`);if(max&&a>max*100)return setErr(`সর্বোচ্চ ৳${max}`);setStage(2);};
  const submit=async()=>{setErr("");if(tx.trim().length<4)return setErr("ট্রানজেকশন আইডি লিখুন।");setBusy(true);
   try{const url=file?await uploadProof(file):"";setDone(await placeOrder(user.uid,pm.id,tx,{orderType:"deposit",group:"deposit",itemSnapshot:{name:"ডিপোজিট",logoUrl:""},usdCents:0,amountPoisha:a,feePoisha:fee,payablePoisha:pay,totalPoisha:a,
    paymentMethodSnapshot:{id:pm.id,name:S(pm.name),accountName:S(pm.accountName),accountNumber:S(pm.accountNumber),accountType:S(pm.accountType),instructions:S(pm.instructions)},proofImageUrl:url,customerDetails:{name:profile.name||"",phone:profile.phone,walletAccount:"",payoutNumber:""}}));}
   catch(e:any){setErr(orderErr(e));}finally{setBusy(false);}};
  return <Shell back title="ডিপোজিট">
   <div className="card p-4 mt-4"><label className="text-xs text-slate-500">কত টাকা ওয়ালেটে জমা করবেন</label><div className="flex items-center border-b-2 border-primary/30"><span className="text-2xl font-bold text-navy">৳</span><input disabled={stage===2} className="flex-1 text-3xl font-bold py-2 px-2 outline-none bg-transparent" inputMode="decimal" placeholder="0" value={amt} onChange={e=>setAmt(e.target.value.replace(/[^0-9.]/g,""))}/></div>
    {a>0&&pm&&<p className="text-sm mt-2 text-slate-600">ফি {taka(fee)} • মোট পাঠাতে হবে <b className="text-navy">{taka(pay)}</b></p>}</div>
   {!manual&&<><AutoPay amountPoisha={a} busy={busy} onPay={autoPay} label="Lulu Money দিয়ে ডিপোজিট করুন"/>
    {err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}
    <p className="text-xs text-slate-400 text-center mt-3">পেমেন্ট নিশ্চিত হলেই টাকা অটোমেটিক ওয়ালেটে জমা হবে।</p></>}
   {manual&&<><Step n={2} title="পেমেন্ট মেথড (আমাদের রিসিভার অ্যাকাউন্ট)"><MethodPicker methods={methods} pm={pm} setPm={(m:any)=>{if(stage===1)setPm(m);}}>{null}</MethodPicker>{pm&&(min||max)&&<p className="text-xs text-slate-400 mt-2">লিমিট ৳{min}–৳{max||"∞"}{fp>0&&` • ফি ${fp}%`}</p>}</Step>
   {stage===1&&<><p className="text-xs text-slate-500 mt-3">আপনার পাঠানো অ্যাকাউন্ট ও আমাদের রিসিভার অ্যাকাউন্ট আলাদা। পরের ধাপে রিসিভার নম্বর দেখানো হবে।</p>{err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}<button className="btn mt-4" onClick={next}>পরের ধাপ</button></>}
   {stage===2&&<><ProviderCard pm={pm} amount={taka(pay)}><Proof tx={tx} setTx={setTx} file={file} setFile={setFile} prev={prev} setPrev={setPrev} setErr={setErr} allowProof={allowProof}/></ProviderCard>
    {err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}<div className="grid grid-cols-2 gap-3 mt-4"><button className="btn2" onClick={()=>setStage(1)}>সম্পাদনা</button><button className="btn" disabled={busy} onClick={submit}>{busy?<Loader2 className="animate-spin" size={18}/>:"জমা দিন"}</button></div>
    <p className="text-xs text-slate-400 text-center mt-3">যাচাইয়ের পরই ওয়ালেটে টাকা যোগ হবে।</p></>}</>}</Shell>;}}</NeedLogin>;}
