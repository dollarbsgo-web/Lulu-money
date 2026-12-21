"use client";
import {useEffect,useState} from "react";
import {BellRing} from "lucide-react";
import {useAuth} from "@/lib/auth";
import {enablePush,disablePush} from "@/lib/push";
export default function NotifToggle(){const {user,profile}=useAuth();const [perm,setPerm]=useState("default");const [m,setM]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{try{setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}catch{}},[]);
 const on=perm==="granted"&&profile?.notificationEnabled!==false;
 const toggle=async()=>{setBusy(true);setM("");try{if(on&&user){await disablePush(user.uid);}else{await enablePush(user?.uid||"guest");setPerm("granted");}window.dispatchEvent(new Event("nd-change"));}catch(e:any){setM(e.message);setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}finally{setBusy(false);}};
 return <div className="card p-4 mt-4"><div className="flex items-center gap-3"><span className="w-11 h-11 rounded-full bg-teal-50 text-primary flex items-center justify-center"><BellRing size={20}/></span>
  <div className="flex-1"><b className="text-navy">পুশ নোটিফিকেশন</b><p className="text-xs text-slate-500">{perm==="denied"?"ব্রাউজারে ব্লক করা আছে":perm==="unsupported"?"এই ব্রাউজারে সমর্থিত নয়":on?"চালু আছে — ফোনে নোটিফিকেশন আসবে":"বন্ধ আছে"}</p></div>
  <button disabled={busy||perm==="unsupported"} onClick={toggle} aria-label="নোটিফিকেশন চালু/বন্ধ" className={`w-14 h-8 rounded-full p-1 transition ${on?"bg-primary":"bg-slate-300"}`}><span className={`block w-6 h-6 rounded-full bg-white shadow transition ${on?"translate-x-6":""}`}/></button></div>
  {perm==="denied"&&<p className="text-sm text-amber-700 bg-amber-50 rounded-xl p-3 mt-3">ব্লক করা আছে। Chrome মেনু (⋮) → Settings → Site settings → Notifications → এই সাইট Allow করে refresh করুন।</p>}
  {m&&<p className="text-red-600 text-sm mt-3">{m}</p>}</div>;}
