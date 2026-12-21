"use client";
import {createContext,useContext,useState,useCallback,ReactNode} from "react";
import {X,CheckCircle2,AlertCircle,BellRing} from "lucide-react";
const Ctx=createContext<any>({toast:()=>{},sticky:()=>{}});
export const useToast=()=>useContext(Ctx);
export function ToastProvider({children}:{children:ReactNode}){
 const [L,setL]=useState<any[]>([]);
 const rm=useCallback((id:number)=>setL(x=>x.filter(t=>t.id!==id)),[]);
 const add=useCallback((m:string,type="ok",ms=3000,title="")=>{const id=Date.now()+Math.random();setL(x=>[...x.slice(-3),{id,m,type,title}]);if(ms)setTimeout(()=>rm(id),ms);},[rm]);
 return <Ctx.Provider value={{toast:(m:string,type="ok")=>add(m,type,3000),sticky:(title:string,m:string)=>add(m,"info",0,title)}}>{children}
  <div className="fixed top-3 inset-x-0 z-[100] flex flex-col items-center gap-2 px-3 pointer-events-none">{L.map(t=><div key={t.id} role="status" className={`pointer-events-auto max-w-sm w-full rounded-xl shadow-xl px-4 py-3 text-sm flex gap-2 items-start ${t.type==="err"?"bg-red-600 text-white":t.type==="info"?"bg-white text-navy border border-slate-200":"bg-navy text-white"}`}>
   {t.type==="err"?<AlertCircle size={18} className="shrink-0 mt-0.5"/>:t.type==="info"?<BellRing size={18} className="shrink-0 mt-0.5 text-primary"/>:<CheckCircle2 size={18} className="shrink-0 mt-0.5 text-aqua"/>}
   <div className="flex-1">{t.title&&<b className="block">{t.title}</b>}{t.m}</div><button onClick={()=>rm(t.id)} aria-label="বন্ধ করুন" className="opacity-70"><X size={16}/></button></div>)}</div></Ctx.Provider>;}
