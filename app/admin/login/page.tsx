"use client";
import {useEffect,useState} from "react";
import {Phone,Lock,Loader2,ShieldCheck} from "lucide-react";
import {setPersistence,browserLocalPersistence,browserSessionPersistence,signInWithEmailAndPassword,signOut} from "firebase/auth";
import {doc,getDoc,addDoc,collection,serverTimestamp} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";import {normPhone,validPhone} from "@/lib/auth";import {useSettings} from "@/lib/data";import {Field} from "@/components/Field";
export default function P(){
 const s=useSettings();const [p,setP]=useState("");const [pw,setPw]=useState("");const [rem,setRem]=useState(true);const [e,setE]=useState("");const [b,setB]=useState(false);const [fg,setFg]=useState(false);
 useEffect(()=>{if(new URLSearchParams(location.search).get("denied"))setE("লগইন ব্যর্থ। নম্বর/পাসওয়ার্ড ভুল অথবা এই অ্যাকাউন্টের অ্যাডমিন অনুমতি নেই।");},[]);
 const go=async()=>{setE("");const n=normPhone(p);if(!validPhone(n)||!pw)return setE("মোবাইল নম্বর ও পাসওয়ার্ড দিন");
  const lk=Number(localStorage.getItem("alock")||0);if(lk>Date.now())return setE("অনেকবার ভুল হয়েছে। কিছুক্ষণ পরে চেষ্টা করুন।");
  setB(true);try{await setPersistence(auth,rem?browserLocalPersistence:browserSessionPersistence);const c=await signInWithEmailAndPassword(auth,`${n}@digidollar.app`,pw);
   const a=await getDoc(doc(db,"admins",c.user.uid));if(!a.exists()||a.data().active===false){await signOut(auth);throw new Error("x");}
   localStorage.removeItem("afail");addDoc(collection(db,"adminLogs"),{adminId:c.user.uid,adminName:a.data().name||"",action:"login",target:"",detail:"",createdAt:serverTimestamp()}).catch(()=>{});location.href="/admin/dashboard";}
  catch{const f=Number(localStorage.getItem("afail")||0)+1;localStorage.setItem("afail",String(f));if(f>=5){localStorage.setItem("alock",String(Date.now()+5*60000));localStorage.setItem("afail","0");}setE("লগইন ব্যর্থ। নম্বর/পাসওয়ার্ড ভুল অথবা অ্যাডমিন অনুমতি নেই।");}finally{setB(false);}};
 const brand=String(s.brandName||"Lulu Money");
 return <div className="login-bg relative min-h-screen overflow-hidden flex items-center justify-center p-5">
  <div className="login-pat absolute inset-0"/><div className="absolute -top-24 -left-20 w-72 h-72 rounded-full bg-white/40 blur-2xl"/><div className="absolute -bottom-28 -right-16 w-80 h-80 rounded-full bg-teal-300/40 blur-2xl"/>
  <div className="relative w-full max-w-sm">
   <div className="rounded-[2rem] bg-white/70 backdrop-blur border border-white/80 shadow-[0_20px_60px_rgba(8,126,139,.25)] p-7">
    <div className="text-center"><span className="inline-flex w-12 h-12 rounded-2xl bg-[#0a5c6b] text-white items-center justify-center"><ShieldCheck/></span>
     <h1 className="text-2xl font-bold text-[#0a4a3f] mt-3">Admin Login</h1><p className="text-sm text-[#2f6f63]">{brand} অ্যাডমিন প্যানেলে স্বাগতম</p></div>
    <div className="mt-5"><label className="text-xs text-[#2f6f63]">Mobile Number</label><Field dark icon={Phone} inputMode="numeric" placeholder="01XXXXXXXXX" value={p} onChange={(x:any)=>setP(x.target.value)}/></div>
    <div className="mt-3"><label className="text-xs text-[#2f6f63]">Password</label><Field dark pass icon={Lock} placeholder="••••••••" value={pw} onChange={(x:any)=>setPw(x.target.value)} onKeyDown={(x:any)=>x.key==="Enter"&&go()}/></div>
    <div className="flex justify-between items-center mt-3 text-xs text-[#2f6f63]"><label className="flex items-center gap-2"><input type="checkbox" checked={rem} onChange={x=>setRem(x.target.checked)}/>Remember me</label><button className="font-semibold text-[#0a5c6b]" onClick={()=>setFg(!fg)}>Forgot your password?</button></div>
    {fg&&<p className="text-xs text-[#2f6f63] mt-2 bg-white/70 rounded-lg p-2">পাসওয়ার্ড রিসেট এখনো স্বয়ংক্রিয় নয়। Super Admin Firebase Console থেকে রিসেট করে দেবেন।</p>}
    {e&&<p className="text-red-600 text-sm mt-3 bg-red-50 rounded-lg p-2.5">{e}</p>}
    <button className="w-full mt-5 rounded-full bg-[#0a5c6b] hover:bg-[#08495a] text-white font-semibold py-3 flex items-center justify-center gap-2 disabled:opacity-60" disabled={b} onClick={go}>{b?<Loader2 className="animate-spin" size={18}/>:"Log in"}</button>
    <p className="text-[11px] text-center text-[#2f6f63] mt-4">শুধু অনুমোদিত অ্যাডমিন অ্যাকাউন্ট প্রবেশ করতে পারে</p></div>
   <div className="text-center mt-5">{s.logoUrl?<img src={String(s.logoUrl)} alt={brand} className="h-10 mx-auto object-contain"/>:<b className="text-xl text-[#0a4a3f] tracking-tight">{brand}</b>}</div></div></div>;}
