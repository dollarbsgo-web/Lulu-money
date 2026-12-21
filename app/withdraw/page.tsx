"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {CheckCircle2,Loader2} from "lucide-react";
import {auth} from "@/lib/firebase";import {useAuth} from "@/lib/auth";import {usePayMethods,useBalance} from "@/lib/data";
import {Shell,Loading,Step,taka,S} from "@/lib/ui";import {MethodPicker} from "@/components/Pay";import NeedLogin from "@/components/NeedLogin";import {useToast} from "@/components/Toast";
export default function P(){
 const {user:au}=useAuth();const bal=useBalance(au?.uid);const methods=usePayMethods("out");const {toast}=useToast();const idem=useRef("");if(!idem.current)idem.current=(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()).replace(/-/g,"");
 const [amt,setAmt]=useState("");const [pm,setPm]=useState<any>(null);const [d,setD]=useState<any>({});const [stage,setStage]=useState(1);const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");
 return <NeedLogin title="উইথড্র" next="/withdraw">{({user}:any)=>{
  if(methods===null||bal===null)return <Shell back title="উইথড্র"><Loading/></Shell>;
  if(done)return <Shell title="উইথড্র অনুরোধ"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/><h2 className="font-bold text-xl text-navy mt-3">অনুরোধ জমা হয়েছে</h2><p className="text-sm text-slate-600 mt-2">টাকা আপনার ব্যালেন্স থেকে সাময়িক আটকে (রিজার্ভ) রাখা হয়েছে। অনুমোদন হলে পাঠানো হবে, বাতিল হলে ফেরত আসবে।</p><Link href={`/orders/${done}`} className="btn mt-5">বিস্তারিত দেখুন</Link></div></Shell>;
  const av=bal?.available||0;const a=Math.round(parseFloat(amt||"0")*100);const fp=Number(pm?.feePercent||0);const fee=Math.round(a*fp/100);const min=Number(pm?.minAmount||0),max=Number(pm?.maxAmount||0);
  const isBank=!!pm&&(pm.type==="bank"||/bank/i.test(S(pm.id)+S(pm.name)));
  const next=()=>{setErr("");if(!(a>0))return setErr("পরিমাণ লিখুন।");if(a>av)return setErr("ব্যালেন্স যথেষ্ট নয়।");if(!pm)return setErr("মাধ্যম বেছে নিন।");if(min&&a<min*100)return setErr(`সর্বনিম্ন ৳${min}`);if(max&&a>max*100)return setErr(`সর্বোচ্চ ৳${max}`);
   if(isBank){if(!d.bank||!d.holder||(d.account||"").length<6)return setErr("ব্যাংকের নাম, হোল্ডার ও অ্যাকাউন্ট নম্বর দিন।");}else if(!/^01[3-9]\d{8}$/.test((d.number||"").trim()))return setErr("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।");setStage(2);};
  const submit=async()=>{setErr("");setBusy(true);try{const t=await auth.currentUser?.getIdToken();const r=await fetch("/api/withdraw",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({amount:a/100,methodId:pm.id,details:d,idem:idem.current})});const j=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(r.status===503?"উইথড্র সার্ভার এখনো সেটআপ হয়নি। সাপোর্টে যোগাযোগ করুন।":(j.error||"ব্যর্থ হয়েছে"));setDone(j.id);toast("অনুরোধ জমা হয়েছে");}catch(e:any){setErr(e.message);}finally{setBusy(false);}};
  const f=(k:string,ph:string,mode?:string)=><input key={k} className="input mt-3 first:mt-0" inputMode={mode as any} placeholder={ph} value={d[k]||""} onChange={e=>setD({...d,[k]:e.target.value})} disabled={stage===2}/>;
  return <Shell back title="উইথড্র">
   <div className="rounded-2xl bg-gradient-to-br from-navy to-primary text-white p-4 mt-4"><p className="text-xs text-white/70">উইথড্র করা যাবে</p><p className="text-3xl font-extrabold">{taka(av)}</p></div>
   <div className="card p-4 mt-3"><label className="text-xs text-slate-500">কত টাকা তুলবেন</label><div className="flex items-center border-b-2 border-primary/30"><span className="text-2xl font-bold text-navy">৳</span><input disabled={stage===2} className="flex-1 text-3xl font-bold py-2 px-2 outline-none bg-transparent" inputMode="decimal" placeholder="0" value={amt} onChange={e=>setAmt(e.target.value.replace(/[^0-9.]/g,""))}/></div>
    {a>0&&pm&&<p className="text-sm mt-2 text-slate-600">ফি {taka(fee)} • আপনি পাবেন <b className="text-navy">{taka(Math.max(0,a-fee))}</b></p>}</div>
   <Step n={2} title="টাকা পাওয়ার মাধ্যম"><MethodPicker methods={methods} pm={pm} setPm={(m:any)=>{if(stage===1){setPm(m);setD({});}}}>{null}</MethodPicker>
    {pm&&<div className="mt-3">{isBank?<>{f("bank","ব্যাংকের নাম")}{f("holder","অ্যাকাউন্ট হোল্ডারের নাম")}{f("branch","ব্রাঞ্চ")}{f("account","অ্যাকাউন্ট নম্বর","numeric")}{f("routing","রাউটিং নম্বর (ঐচ্ছিক)","numeric")}</>:<>{f("number",`${S(pm.name)} নম্বর (01XXXXXXXXX)`,"numeric")}{f("holder","অ্যাকাউন্ট হোল্ডারের নাম (ঐচ্ছিক)")}</>}
     <p className="text-[11px] text-slate-400 mt-2">এই তথ্য শুধু এই অনুরোধের জন্য ব্যবহৃত হয়, প্রোফাইলে সংরক্ষিত হয় না।</p></div>}</Step>
   {err&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{err}</p>}
   {stage===1?<button className="btn mt-4" onClick={next}>রিভিউ করুন</button>:<div className="card p-4 mt-4"><b className="text-navy">রিভিউ</b>{[["পরিমাণ",taka(a)],["ফি",taka(fee)],["আপনি পাবেন",taka(a-fee)],["মাধ্যম",S(pm.name)],["গন্তব্য",isBank?`${S(d.bank)} • ${S(d.account)}`:S(d.number)]].map(([x,y])=><div key={x} className="flex justify-between py-2 border-b border-slate-100 text-sm"><span className="text-slate-500">{x}</span><b className="text-navy text-right break-all">{y}</b></div>)}
    <p className="text-xs text-slate-500 mt-3">জমা দিলে এই টাকা ব্যালেন্স থেকে রিজার্ভ হবে। বাতিল হলে ফেরত আসবে।</p><div className="grid grid-cols-2 gap-3 mt-3"><button className="btn2" onClick={()=>setStage(1)}>সম্পাদনা</button><button className="btn" disabled={busy} onClick={submit}>{busy?<Loader2 className="animate-spin" size={18}/>:"জমা দিন"}</button></div></div>}</Shell>;}}</NeedLogin>;}
