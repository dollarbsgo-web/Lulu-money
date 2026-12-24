"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {useParams} from "next/navigation";
import {CheckCircle2,Loader2,Wallet as WI} from "lucide-react";
import {useAuth} from "@/lib/auth";import {useDocData,usePayMethods,useBalance} from "@/lib/data";import {auth} from "@/lib/firebase";
import {uploadProof,placeOrder,orderErr} from "@/lib/order";import {CATS} from "@/lib/cats";import {fieldsFor,validate} from "@/lib/fields";
import {Shell,Img,Loading,Empty,Step,NeedPhone,taka,S} from "@/lib/ui";
import {MethodPicker,Proof} from "@/components/Pay";import {useMyCouponList} from "@/components/OfferCard";import {useCol} from "@/lib/data";import ProviderCard from "@/components/ProviderCard";
export default function P(){
 const {id}=useParams() as any;const {user,profile,loading}=useAuth();const it=useDocData("items",id);const methods=usePayMethods("in");const bal=useBalance(user?.uid);
 const offs=useCol("offers");const mine=useMyCouponList(user?.uid);const [cid,setCid]=useState("");
 const idem=useRef(String(Date.now())+Math.random().toString(36).slice(2,8));
 const [amt,setAmt]=useState("");const [pkg,setPkg]=useState("");const [fv,setFv]=useState<any>({});const [way,setWay]=useState<"wallet"|"manual">("wallet");const [pm,setPm]=useState<any>(null);const [tx,setTx]=useState("");const [file,setFile]=useState<File|null>(null);const [prev,setPrev]=useState("");const [prog,setProg]=useState(0);
 const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [done,setDone]=useState("");
 if(loading||it===undefined||methods===null)return <Shell back><Loading/></Shell>;
 const pkgs=it?String(it.packages||"").split("\n").map((l:string)=>l.split("|").map(x=>x.trim())).filter((p:string[])=>p[0]&&Number(p[1])>0):[];
 if(!it||it.active===false||(it.availability&&it.availability!=="available")||!(it.price||it.rate||pkgs.length))return <Shell back title="অর্ডার"><div className="mt-4"><Empty text="এই সার্ভিসটি এখন অর্ডার নেওয়া হচ্ছে না।"/></div></Shell>;
 if(done)return <Shell title="অর্ডার জমা হয়েছে"><div className="card p-6 mt-4 text-center"><CheckCircle2 className="text-green-500 mx-auto" size={56}/><h2 className="font-bold text-xl text-navy mt-3">ধন্যবাদ!</h2>
  <p className="text-sm text-slate-600 mt-2">আপনার অর্ডার জমা হয়েছে (Pending)। যাচাইয়ের পর আপডেট জানানো হবে। অর্ডার আইডি:</p><p className="font-mono font-bold text-lg text-primary mt-2">{done.slice(0,8).toUpperCase()}</p><Link href={`/orders/${done}`} className="btn mt-5">অর্ডার দেখুন</Link></div></Shell>;
 if(!user)return <Shell back title={S(it.name)}><div className="card p-6 mt-4 text-center"><p className="text-slate-600">অর্ডার করতে আগে লগইন করুন।</p><Link href={`/login?next=/order/${id}`} className="btn mt-4">লগইন করুন</Link></div></Shell>;
 if(!profile?.phone)return <Shell back title={S(it.name)}><NeedPhone/></Shell>;
 const rated=!!it.rate&&!it.price&&!pkgs.length;const a=parseFloat(amt||"0");const min=Number(it.minAmount||0),max=Number(it.maxAmount||0);const sp=pkgs.find((p:string[])=>p[0]===pkg);
 const base0=sp?Math.round(Number(sp[1])*100):rated?Math.round(a*Number(it.rate)*100):Math.round(Number(it.price)*100);const fp=Number(it.feePercent||0);
 const elig=(mine||[]).filter((c:any)=>c.status==="collected").map((c:any)=>({c,o:(offs||[]).find((x:any)=>x.id===c.offerId)})).filter((x:any)=>x.o&&x.o.active!==false&&!(x.o.expiresAt?.seconds&&x.o.expiresAt.seconds*1000<Date.now())&&(!x.o.appliesTo||x.o.appliesTo==="all"||x.o.appliesTo===it.category||x.o.appliesTo===id)&&(!x.o.minPurchase||base0>=Number(x.o.minPurchase)*100));
 const sel=elig.find((x:any)=>x.o.id===cid&&way==="wallet");let disc=0;if(sel){const v=Number(sel.o.discountValue||0);disc=sel.o.discountType==="percent"?Math.round(base0*Math.min(v,100)/100):Math.round(v*100);if(sel.o.maxDiscount)disc=Math.min(disc,Math.round(Number(sel.o.maxDiscount)*100));disc=Math.max(0,Math.min(disc,base0));}
 const base=base0-disc;const fee=Math.round(base*fp/100);const total=base+fee;const cat=CATS[it.category]||{g:"other",wa:false};
 const FL=fieldsFor(it);const av=bal?.available||0;const enough=av>=total&&total>0;
 function check(){if(pkgs.length&&!sp)return "প্যাকেজ বেছে নিন।";
  if(rated){if(!(a>0))return "পরিমাণ লিখুন।";if(min&&a<min)return `সর্বনিম্ন ${min} ${S(it.unit)}`;if(max&&a>max)return `সর্বোচ্চ ${max} ${S(it.unit)}`;}
  return validate(FL,fv);}
 async function pay(){setErr("");const c=check();if(c)return setErr(c);
  if(way==="wallet"){if(!enough)return setErr("ওয়ালেট ব্যালেন্স যথেষ্ট নয়। ডিপোজিট করুন বা অন্য পেমেন্ট বেছে নিন।");
   if(!confirm(`${S(it.name)}\nওয়ালেট থেকে ${taka(total)} কাটা হবে। নিশ্চিত?`))return;setBusy(true);
   try{const t=await auth.currentUser?.getIdToken();const r=await fetch("/api/purchase",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({itemId:id,amount:rated?a:undefined,pkg:sp?sp[0]:undefined,fields:fv,couponId:sel?sel.o.id:undefined,idem:idem.current})});const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||"ব্যর্থ হয়েছে");setDone(j.id);}catch(e:any){setErr(e.message);}finally{setBusy(false);}return;}
  if(!pm)return setErr("পেমেন্ট মেথড বেছে নিন।");if(tx.trim().length<4)return setErr("ট্রানজেকশন আইডি লিখুন।");
  if(!confirm(`অর্ডার জমা দিতে চান?\n${S(it.name)} → ${taka(total)}`))return;setBusy(true);
  try{const url=file?await uploadProof(file,setProg):"";
   setDone(await placeOrder(user.uid,pm.id,tx,{orderType:"item",group:cat.g,category:it.category,itemId:id,itemSnapshot:{name:S(it.name),logoUrl:S(it.imageUrl),category:S(it.category)},
    amount:rated?a:1,unit:S(it.unit),package:sp?{name:sp[0],price:Number(sp[1]),duration:sp[2]||""}:null,rateSnapshot:{rate:Number(it.rate||it.price||0),feePercent:fp},basePoisha:base,feePoisha:fee,totalPoisha:total,usdCents:0,whatsappAfter:it.whatsappAfter!=null?!!it.whatsappAfter:!!cat.wa,
    paymentMethodSnapshot:{id:pm.id,name:S(pm.name),accountName:S(pm.accountName),accountNumber:S(pm.accountNumber),accountType:S(pm.accountType),instructions:S(pm.instructions)},
    orderDetails:fv,proofImageUrl:url,customerDetails:{name:profile.name||"",phone:profile.phone,walletAccount:S(fv.adAccountId||fv.deliveryEmail||fv.acct),payoutNumber:""}}));
  }catch(e:any){setErr(orderErr(e));}finally{setBusy(false);}}
 let n=1;const sf=(k:string,v:string)=>setFv({...fv,[k]:v});
 return <Shell back title={S(it.name)}>
  <div className="card p-4 mt-4 flex gap-3 items-center"><Img src={S(it.imageUrl)} alt={S(it.name)} className="w-16 h-16 rounded-xl"/><div><b className="text-navy">{S(it.name)}</b>{S(it.demo)&&<span className="ml-2 pill bg-amber-100 text-amber-700">DEMO</span>}<p className="text-primary font-bold">{pkgs.length?"প্যাকেজ বেছে নিন":rated?`৳${S(it.rate)} / ${S(it.unit)||"ইউনিট"}`:`৳${S(it.price)}`}</p></div></div>
  {pkgs.length>0&&<Step n={n++} title="প্যাকেজ"><div className="grid gap-2">{pkgs.map((p:string[])=><button key={p[0]} type="button" onClick={()=>setPkg(p[0])} className={`rounded-xl border-2 p-3 flex justify-between items-center text-left ${pkg===p[0]?"border-primary bg-teal-50":"border-slate-200"}`}><span><b className="text-navy block">{p[0]}</b>{p[2]&&<span className="text-xs text-slate-500">{p[2]}</span>}</span><b className="text-primary">৳{p[1]}</b></button>)}</div></Step>}
  {rated&&<Step n={n++} title="পরিমাণ"><input className="input" inputMode="decimal" placeholder={`পরিমাণ (${S(it.unit)||"ইউনিট"})`} value={amt} onChange={e=>setAmt(e.target.value.replace(/[^0-9.]/g,""))}/>
   {(min||max)&&<p className="text-xs text-slate-400 mt-1">লিমিট: {min} – {max||"সীমাহীন"}</p>}{a>0&&<p className="mt-2 font-bold text-navy">মোট: {taka(total)}{fee>0&&` (সার্ভিস চার্জ ${fp}% সহ)`}</p>}</Step>}
  <Step n={n++} title="আপনার তথ্য"><div className="grid gap-3">{FL.map(f=>f.type==="textarea"?<textarea key={f.key} rows={3} className="input" placeholder={f.label+(f.req?" *":"")} value={fv[f.key]||""} onChange={e=>sf(f.key,e.target.value)}/>:<input key={f.key} className="input" type={f.type==="email"?"email":"text"} inputMode={f.type==="tel"?"tel":undefined} placeholder={f.label+(f.req?" *":"")} value={fv[f.key]||""} onChange={e=>sf(f.key,e.target.value)}/>)}</div>
   <p className="text-[11px] text-slate-400 mt-2">পাসওয়ার্ড, পিন, OTP বা রিকভারি কোড এখানে কখনো দেবেন না।</p></Step>
  <Step n={n++} title="পেমেন্ট">
   <div className="grid grid-cols-2 gap-3"><button type="button" onClick={()=>setWay("wallet")} className={`rounded-xl border-2 p-3 text-left ${way==="wallet"?"border-primary bg-teal-50":"border-slate-200"}`}><WI size={20} className="text-primary"/><b className="block text-navy text-sm mt-1">ওয়ালেট ব্যালেন্স</b><span className="text-xs text-slate-500">আছে {taka(av)}</span></button><button type="button" onClick={()=>setWay("manual")} className={`rounded-xl border-2 p-3 text-left ${way==="manual"?"border-primary bg-teal-50":"border-slate-200"}`}><b className="block text-navy text-sm">বিকাশ/নগদ/ব্যাংক</b><span className="text-xs text-slate-500">ম্যানুয়াল পেমেন্ট</span></button></div>
   {way==="wallet"&&elig.length>0&&<div className="mt-3"><label className="text-xs text-slate-500">আপনার কুপন</label><select className="input mt-1" value={cid} onChange={e=>setCid(e.target.value)}><option value="">কুপন ছাড়া</option>{elig.map((x:any)=><option key={x.o.id} value={x.o.id}>{S(x.o.title)}</option>)}</select></div>}
   {way==="manual"&&elig.length>0&&<p className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2 mt-3">কুপন শুধু ওয়ালেট ব্যালেন্সে পেমেন্টে ব্যবহার করা যায়।</p>}
   {way==="wallet"?<div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">{disc>0&&<p className="mb-1 text-green-700">আসল দাম {taka(base0)} − ছাড় {taka(disc)}</p>}মোট <b className="text-navy">{taka(total)}</b> {enough?"— ওয়ালেট থেকে কাটা হবে।":<span className="text-red-600">— ব্যালেন্স কম। <Link href="/deposit" className="underline font-semibold">ডিপোজিট করুন</Link></span>}</div>
   :<div className="mt-3"><MethodPicker methods={methods} pm={pm} setPm={setPm}>{null}</MethodPicker>{pm&&<ProviderCard pm={pm} amount={total>0?taka(total):""}><Proof tx={tx} setTx={setTx} file={file} setFile={setFile} prev={prev} setPrev={setPrev} setErr={setErr} progress={prog}/></ProviderCard>}</div>}</Step>
  {err&&<p className="text-red-600 text-sm mt-4 bg-red-50 rounded-xl p-3">{err}</p>}
  <button className="btn mt-4" disabled={busy} onClick={pay}>{busy?<><Loader2 className="animate-spin" size={18}/>জমা হচ্ছে…</>:way==="wallet"?`ওয়ালেট থেকে ${total>0?taka(total):""} পেমেন্ট করুন`:"অর্ডার জমা দিন"}</button>
  <p className="text-xs text-slate-400 text-center mt-3">অর্ডার যাচাই না হওয়া পর্যন্ত Pending থাকবে। বাতিল হলে ওয়ালেটের টাকা ফেরত আসবে।</p></Shell>;}
