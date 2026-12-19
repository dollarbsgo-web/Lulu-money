"use client";
import {useState} from "react";
import Link from "next/link";
import {Loader2,Phone,Lock} from "lucide-react";
import {AuthShell,S} from "@/lib/ui";import {useAuth,normPhone,validPhone,authError} from "@/lib/auth";
import {Field} from "@/components/Field";import {GoogleBtn} from "@/components/GoogleBtn";
export default function P(){const {login}=useAuth();const [p,setP]=useState("");const [pw,setPw]=useState("");const [e,setE]=useState("");const [b,setB]=useState(false);
 const go=()=>{const n=new URLSearchParams(location.search).get("next");location.href=n&&n.startsWith("/")?n:"/";};
 const submit=async()=>{setE("");const n=normPhone(p);if(!validPhone(n))return setE("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");if(!pw)return setE("পাসওয়ার্ড দিন");
  setB(true);try{await login(n,pw);go();}catch(x){setE(authError(x));}finally{setB(false);}};
 return <AuthShell sub="আপনার অ্যাকাউন্টে লগইন করুন"><h1 className="text-2xl font-bold text-navy">লগইন</h1><p className="text-sm text-slate-500">মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে ঢুকুন</p>
  <Field icon={Phone} inputMode="numeric" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" value={p} onChange={(x:any)=>setP(x.target.value)}/>
  <Field icon={Lock} pass placeholder="পাসওয়ার্ড" value={pw} onChange={(x:any)=>setPw(x.target.value)} onKeyDown={(x:any)=>x.key==="Enter"&&submit()}/>
  <div className="text-right mt-2"><Link href="/forgot" className="text-sm text-primary font-semibold">পাসওয়ার্ড ভুলে গেছেন?</Link></div>
  {e&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{e}</p>}
  <button className="btn mt-4" disabled={b} onClick={submit}>{b?<Loader2 className="animate-spin" size={18}/>:"লগইন"}</button>
  <div className="flex items-center gap-3 my-4 text-xs text-slate-400"><span className="flex-1 h-px bg-slate-200"/>অথবা<span className="flex-1 h-px bg-slate-200"/></div><GoogleBtn onDone={go}/>
  <p className="text-sm text-center mt-5">অ্যাকাউন্ট নেই? <Link href="/signup" className="text-primary font-semibold">নতুন অ্যাকাউন্ট খুলুন</Link></p></AuthShell>;}
