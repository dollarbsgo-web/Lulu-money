"use client";
import {useState} from "react";
import Link from "next/link";
import {Loader2} from "lucide-react";
import {Shell} from "@/lib/ui";
import {useAuth,normPhone,validPhone,authError} from "@/lib/auth";
export const GoogleBtn=({onDone}:{onDone:()=>void})=>{const {google}=useAuth();const [e,setE]=useState("");
 return <><button className="btn2 mt-3" onClick={async()=>{setE("");try{await google();onDone();}catch(x){setE(authError(x));}}}><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>Google দিয়ে চালিয়ে যান</button>{e&&<p className="text-red-600 text-sm mt-2">{e}</p>}</>;};
export default function P(){const {login,user,loading}=useAuth();const [p,setP]=useState("");const [pw,setPw]=useState("");const [e,setE]=useState("");const [b,setB]=useState(false);
 const go=()=>{const n=new URLSearchParams(location.search).get("next");location.href=n&&n.startsWith("/")?n:"/";};
 const submit=async()=>{setE("");const n=normPhone(p);if(!validPhone(n))return setE("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");if(!pw)return setE("পাসওয়ার্ড দিন");
  setB(true);try{await login(n,pw);go();}catch(x){setE(authError(x));}finally{setB(false);}};
 return <Shell><div className="card p-6 mt-6"><h1 className="text-2xl font-bold text-navy">লগইন</h1><p className="text-sm text-slate-500 mb-5">মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে ঢুকুন।</p>
  <input className="input" inputMode="numeric" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" value={p} onChange={x=>setP(x.target.value)}/>
  <input className="input mt-3" type="password" placeholder="পাসওয়ার্ড" value={pw} onChange={x=>setPw(x.target.value)} onKeyDown={x=>x.key==="Enter"&&submit()}/>
  {e&&<p className="text-red-600 text-sm mt-3">{e}</p>}
  <button className="btn mt-4" disabled={b} onClick={submit}>{b?<Loader2 className="animate-spin" size={18}/>:"লগইন"}</button>
  <div className="flex items-center gap-3 my-4 text-xs text-slate-400"><span className="flex-1 h-px bg-slate-200"/>অথবা<span className="flex-1 h-px bg-slate-200"/></div>
  <GoogleBtn onDone={go}/>
  <p className="text-sm text-center mt-5">অ্যাকাউন্ট নেই? <Link href="/signup" className="text-primary font-semibold">নতুন অ্যাকাউন্ট খুলুন</Link></p></div></Shell>;}
