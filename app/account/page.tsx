"use client";
import {useState} from "react";
import Link from "next/link";
import {doc,setDoc} from "firebase/firestore";
import {Bell,ClipboardList,LogOut} from "lucide-react";
import {db} from "@/lib/firebase";
import {Shell,Loading,NeedPhone} from "@/lib/ui";
import {useAuth} from "@/lib/auth";
import {enablePush,disablePush} from "@/lib/push";
export default function P(){const {user,profile,loading,logout}=useAuth();const [name,setName]=useState<string|null>(null);const [m,setM]=useState("");
 if(loading)return <Shell><Loading/></Shell>;
 if(!user){if(typeof window!=="undefined")location.href="/login";return <Shell><Loading/></Shell>;}
 const saveName=async()=>{if(!name||name.trim().length<2)return;await setDoc(doc(db,"users",user.uid),{name:name.trim()},{merge:true});setName(null);};
 const toggle=async()=>{setM("");try{if(profile?.notificationEnabled)await disablePush(user.uid);else await enablePush(user.uid);}catch(x:any){setM(x.message);}};
 return <Shell back title="আমার অ্যাকাউন্ট">
  <div className="card p-5 mt-4"><p className="text-xs text-slate-500">নাম</p>{name===null?<div className="flex justify-between items-center"><b className="text-navy text-lg">{profile?.name||"—"}</b><button className="text-primary text-sm font-semibold" onClick={()=>setName(profile?.name||"")}>পরিবর্তন</button></div>
   :<div className="flex gap-2"><input className="input" value={name} onChange={e=>setName(e.target.value)}/><button className="px-4 rounded-xl bg-primary text-white" onClick={saveName}>সেভ</button></div>}
   <p className="text-xs text-slate-500 mt-4">মোবাইল নম্বর</p><b className="text-navy text-lg">{profile?.phone||"—"}</b></div>
  {!profile?.phone&&<NeedPhone/>}
  <Link href="/orders" className="card p-4 mt-4 flex items-center gap-3"><ClipboardList className="text-primary"/><b className="text-navy flex-1">আমার অর্ডার</b></Link>
  <div className="card p-4 mt-4"><div className="flex items-center gap-3"><Bell className="text-primary"/><div className="flex-1"><b className="text-navy">নোটিফিকেশন</b><p className="text-xs text-slate-500">{profile?.notificationEnabled?"চালু আছে":"বন্ধ আছে"}</p></div>
   <button onClick={toggle} className={`px-4 py-2 rounded-xl text-sm font-semibold ${profile?.notificationEnabled?"bg-slate-100 text-navy":"bg-primary text-white"}`}>{profile?.notificationEnabled?"বন্ধ করুন":"চালু করুন"}</button></div>{m&&<p className="text-red-600 text-sm mt-3">{m}</p>}</div>
  <button className="btn2 mt-4 text-red-600" onClick={async()=>{await logout();location.href="/";}}><LogOut size={18}/>লগআউট</button></Shell>;}
