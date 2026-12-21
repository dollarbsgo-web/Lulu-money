"use client";
import {Img,Empty,S,Step} from "@/lib/ui";
export function MethodPicker({methods,pm,setPm,children}:any){
 return <>{methods.length?<div className="grid grid-cols-2 gap-3">{methods.map((m:any)=><button key={m.id} type="button" onClick={()=>setPm(m)} className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 ${pm?.id===m.id?"border-primary bg-teal-50":"border-slate-200"}`}><Img src={S(m.logoUrl)||`/pay/${S(m.id)}.png`} alt={S(m.name)} className="w-12 h-12 rounded-lg object-contain"/><span className="text-sm font-semibold">{S(m.name)}</span></button>)}</div>:<Empty text="কোনো পেমেন্ট মেথড চালু নেই।"/>}{pm&&children}</>;}
export function Proof({tx,setTx,file,setFile,prev,setPrev,setErr,label,allowProof}:any){
 const pick=(f?:File)=>{setErr("");if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type))return setErr("শুধু JPG, PNG বা WebP ছবি দিন।");
  if(f.size>5*1024*1024)return setErr("ছবি ৫MB এর কম হতে হবে।");setFile(f);setPrev(URL.createObjectURL(f));};
 return <><input className="w-full rounded-xl bg-white text-navy border-2 border-white/60 px-4 py-3 outline-none placeholder:text-slate-400" placeholder={label||"ট্রানজেকশন আইডি দিন"} value={tx} onChange={e=>setTx(e.target.value)}/>
  {allowProof&&<label className="mt-3 block border-2 border-dashed border-white/50 rounded-xl p-3 text-center text-xs cursor-pointer">{prev?<img src={prev} alt="প্রিভিউ" className="max-h-48 mx-auto rounded-lg"/>:"ঐচ্ছিক: পেমেন্টের স্ক্রিনশট দিতে পারেন (JPG/PNG/WebP, ৫MB)"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>pick(e.target.files?.[0])}/></label>}</>;}
export {Step};
