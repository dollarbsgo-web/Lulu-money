"use client";
import {useState} from "react";
import {Eye,EyeOff} from "lucide-react";
export function Field({icon:I,pass,dark,...p}:any){const [show,setShow]=useState(false);
 return <label className="relative block mt-3"><I className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
  <input {...p} type={pass?(show?"text":"password"):p.type} className={dark?"a-in !pl-11 !pr-11":"input pl-11 pr-11"}/>
  {pass&&<button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label="পাসওয়ার্ড দেখান">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button>}</label>;}
