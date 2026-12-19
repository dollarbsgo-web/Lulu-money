"use client";
import {useState} from "react";
import Link from "next/link";
import {Loader2,Phone,Lock,User} from "lucide-react";
import {AuthShell} from "@/lib/ui";import {useAuth,normPhone,validPhone,authError} from "@/lib/auth";
import {Field} from "@/components/Field";import {GoogleBtn} from "@/components/GoogleBtn";
export default function P(){const {signup}=useAuth();const [n,setN]=useState("");const [p,setP]=useState("");const [pw,setPw]=useState("");const [e,setE]=useState("");const [b,setB]=useState(false);
 const go=()=>{location.href="/";};
 const submit=async()=>{setE("");const ph=normPhone(p);if(n.trim().length<2)return setE("আপনার নাম লিখুন");if(!validPhone(ph))return setE("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");if(pw.length<6)return setE("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন");
  setB(true);try{await signup(n,ph,pw);go();}catch(x){setE(authError(x));}finally{setB(false);}};
 return <AuthShell sub="নতুন অ্যাকাউন্ট খুলুন, মাত্র ৩টি তথ্য"><h1 className="text-2xl font-bold text-navy">অ্যাকাউন্ট তৈরি</h1><p className="text-sm text-slate-500">নাম, মোবাইল নম্বর ও পাসওয়ার্ড দিন</p>
  <Field icon={User} placeholder="আপনার পুরো নাম" value={n} onChange={(x:any)=>setN(x.target.value)}/>
  <Field icon={Phone} inputMode="numeric" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" value={p} onChange={(x:any)=>setP(x.target.value)}/>
  <Field icon={Lock} pass placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" value={pw} onChange={(x:any)=>setPw(x.target.value)} onKeyDown={(x:any)=>x.key==="Enter"&&submit()}/>
  {e&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-xl p-3">{e}</p>}
  <button className="btn mt-4" disabled={b} onClick={submit}>{b?<Loader2 className="animate-spin" size={18}/>:"অ্যাকাউন্ট খুলুন"}</button>
  <div className="flex items-center gap-3 my-4 text-xs text-slate-400"><span className="flex-1 h-px bg-slate-200"/>অথবা<span className="flex-1 h-px bg-slate-200"/></div><GoogleBtn onDone={go}/>
  <p className="text-sm text-center mt-5">আগে থেকেই অ্যাকাউন্ট আছে? <Link href="/login" className="text-primary font-semibold">লগইন</Link></p></AuthShell>;}
