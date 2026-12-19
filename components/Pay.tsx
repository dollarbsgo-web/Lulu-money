"use client";
import {Img,Empty,S,Step} from "@/lib/ui";
export function MethodPicker({methods,pm,setPm,children}:any){
 return <>{methods.length?<div className="grid grid-cols-2 gap-3">{methods.map((m:any)=><button key={m.id} type="button" onClick={()=>setPm(m)} className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 ${pm?.id===m.id?"border-primary bg-sky-50":"border-slate-200"}`}><Img src={S(m.logoUrl)||`/pay/${m.id}.png`} alt={S(m.name)} className="w-12 h-12 rounded-lg object-contain"/><span className="text-sm font-semibold">{S(m.name)}</span></button>)}</div>:<Empty text="কোনো পেমেন্ট মেথড চালু নেই।"/>}{pm&&children}</>;}
export const PayInfo=({pm,total}:{pm:any;total?:string})=><div className="bg-sky-50 rounded-xl p-3 mt-3 text-sm"><p>{S(pm.accountType)||"পেমেন্ট"} করুন এই নম্বরে:</p><b className="text-lg text-navy break-all">{S(pm.accountNumber)}</b>{pm.accountName&&<p className="text-slate-600">{S(pm.accountName)}</p>}{pm.instructions&&<p className="mt-2 whitespace-pre-line text-slate-600">{S(pm.instructions)}</p>}{total&&<p className="mt-2 font-semibold text-navy">মোট: {total}</p>}</div>;
export function Proof({tx,setTx,file,setFile,prev,setPrev,setErr,label}:any){
 const pick=(f?:File)=>{setErr("");if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type))return setErr("শুধু JPG, PNG বা WebP ছবি দিন।");
  if(f.size>5*1024*1024)return setErr("ছবি ৫MB এর কম হতে হবে।");setFile(f);setPrev(URL.createObjectURL(f));};
 return <><input className="input" placeholder={label||"ট্রানজেকশন আইডি"} value={tx} onChange={e=>setTx(e.target.value)}/>
  <label className="mt-3 block border-2 border-dashed border-slate-300 rounded-xl p-4 text-center text-sm text-slate-500 cursor-pointer">{prev?<img src={prev} alt="প্রিভিউ" className="max-h-56 mx-auto rounded-lg"/>:"পেমেন্টের স্ক্রিনশট বেছে নিন (JPG/PNG/WebP, সর্বোচ্চ ৫MB)"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>pick(e.target.files?.[0])}/></label></>;}
export {Step};
