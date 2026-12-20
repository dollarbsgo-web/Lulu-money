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
 return <div className="adm flex items-center justify-center p-5"><div className="w-full max-w-sm">
  <div className="text-center mb-6">{s.logoUrl?<img src={s.logoUrl} alt="" className="h-16 mx-auto object-contain"/>:<span className="w-14 h-14 rounded-2xl bg-amber-400 text-black text-2xl font-extrabold inline-flex items-center justify-center">{String(s.brandName||"D").slice(0,1)}</span>}
   <h1 className="text-2xl font-bold text-white mt-3">{String(s.brandName||"DigiDollar")}</h1><p className="text-slate-400 text-sm flex items-center justify-center gap-1 mt-1"><ShieldCheck size={15}/>Admin Login</p></div>
  <div className="a-card p-6">
   <Field dark icon={Phone} inputMode="numeric" placeholder="Mobile Number" value={p} onChange={(x:any)=>setP(x.target.value)}/>
   <Field dark icon={Lock} pass placeholder="Password" value={pw} onChange={(x:any)=>setPw(x.target.value)} onKeyDown={(x:any)=>x.key==="Enter"&&go()}/>
   <div className="flex justify-between items-center mt-3 text-sm"><label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={rem} onChange={x=>setRem(x.target.checked)}/>Remember Me</label><button className="text-amber-400" onClick={()=>setFg(!fg)}>Forgot Password?</button></div>
   {fg&&<p className="text-xs text-slate-400 mt-2">পাসওয়ার্ড রিসেট এখনো চালু নেই। Super Admin Firebase Console থেকে রিসেট করে দেবেন।</p>}
   {e&&<p className="text-red-400 text-sm mt-3">{e}</p>}
   <button className="a-btn w-full mt-4 !py-3" disabled={b} onClick={go}>{b?<Loader2 className="animate-spin" size={18}/>:"Login"}</button></div></div></div>;}
