"use client";
import {Img,Empty,S,Step} from "@/lib/ui";
export function MethodPicker({methods,pm,setPm,children}:any){
 return <>{methods.length?<div className="grid grid-cols-2 gap-3">{methods.map((m:any)=><button key={m.id} type="button" onClick={()=>setPm(m)} className={`rounded-xl border-2 p-3 flex flex-col items-center gap-2 ${pm?.id===m.id?"border-primary bg-teal-50":"border-slate-200"}`}><Img src={S(m.logoUrl)||`/pay/${S(m.id)}.png`} alt={S(m.name)} className="w-12 h-12 rounded-lg object-contain"/><span className="text-sm font-semibold">{S(m.name)}</span></button>)}</div>:<Empty text="কোনো পেমেন্ট মেথড চালু নেই।"/>}{pm&&children}</>;}
export function Proof({tx,setTx,file,setFile,prev,setPrev,setErr,label,progress}:any){
 const pick=(f?:File)=>{setErr("");if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type))return setErr("শুধু JPG, PNG বা WebP ছবি দিন।");
  if(f.size>8*1024*1024)return setErr("ছবি ৮MB এর কম হতে হবে।");setFile(f);setPrev(URL.createObjectURL(f));};
 return <><input className="w-full rounded-xl bg-white text-navy border-2 border-white/60 px-4 py-3 outline-none placeholder:text-slate-400" placeholder={label||"ট্রানজেকশন আইডি দিন"} value={tx} onChange={e=>setTx(e.target.value)}/>
  <label className={`mt-3 block border-2 border-dashed rounded-xl p-3 text-center text-xs cursor-pointer ${file?"border-white/70":"border-yellow-300"}`}>{prev?<img src={prev} alt="প্রিভিউ" className="max-h-48 mx-auto rounded-lg"/>:<span><b className="text-yellow-300">* পেমেন্টের স্ক্রিনশট দিন (বাধ্যতামূলক)</b><br/>ট্যাপ করে ছবি বাছুন • JPG/PNG/WebP</span>}
   <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>pick(e.target.files?.[0])}/></label>
  {prev&&<div className="flex gap-2 mt-2"><label className="flex-1 text-center rounded-lg bg-white/20 py-1.5 text-xs font-bold cursor-pointer">বদলান<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>pick(e.target.files?.[0])}/></label><button type="button" className="flex-1 rounded-lg bg-black/25 py-1.5 text-xs font-bold" onClick={()=>{setFile(null);setPrev("");}}>মুছুন</button></div>}
  {progress>0&&progress<100&&<div className="mt-2 h-2 rounded-full bg-white/25 overflow-hidden"><div className="h-full bg-yellow-300" style={{width:progress+"%"}}/></div>}</>;}
export {Step};
