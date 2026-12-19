"use client";
import {useState} from "react";
import {Lock} from "lucide-react";
import {Shell} from "@/lib/ui";import {useAuth,authError} from "@/lib/auth";import {Field} from "@/components/Field";
export default function P(){const {user,changePassword}=useAuth();const [c,setC]=useState("");const [n,setN]=useState("");const [r,setR]=useState("");const [e,setE]=useState("");const [ok,setOk]=useState(false);const [b,setB]=useState(false);
 const has=user?.providerData?.some((p:any)=>p.providerId==="password");
 const go=async()=>{setE("");setOk(false);if(n.length<6)return setE("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন");if(n!==r)return setE("নতুন পাসওয়ার্ড দুটি মিলছে না");setB(true);try{await changePassword(c,n);setOk(true);setC("");setN("");setR("");}catch(x){setE(authError(x));}finally{setB(false);}};
 return <Shell back title="পাসওয়ার্ড পরিবর্তন">{!user?<p className="mt-4">লগইন করুন।</p>:!has?<div className="card p-5 mt-4 text-sm text-slate-600">আপনি Google দিয়ে লগইন করেছেন, তাই এখানে পাসওয়ার্ড নেই।</div>:
  <div className="card p-5 mt-4"><Field icon={Lock} pass placeholder="বর্তমান পাসওয়ার্ড" value={c} onChange={(x:any)=>setC(x.target.value)}/><Field icon={Lock} pass placeholder="নতুন পাসওয়ার্ড" value={n} onChange={(x:any)=>setN(x.target.value)}/><Field icon={Lock} pass placeholder="নতুন পাসওয়ার্ড আবার লিখুন" value={r} onChange={(x:any)=>setR(x.target.value)}/>
  {e&&<p className="text-red-600 text-sm mt-3">{e}</p>}{ok&&<p className="text-green-600 text-sm mt-3">পাসওয়ার্ড পরিবর্তন হয়েছে।</p>}<button className="btn mt-4" disabled={b} onClick={go}>পাসওয়ার্ড পরিবর্তন করুন</button></div>}</Shell>;}
