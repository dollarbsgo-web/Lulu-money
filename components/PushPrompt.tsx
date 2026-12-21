"use client";
import {useEffect,useRef,useState} from "react";
import {BellRing,Loader2} from "lucide-react";
import {enablePush} from "@/lib/push";
// User: Allow/Cancel, cancel হলে ৩ সেকেন্ড পর আবার। Admin: Cancel নেই, Allow বাধ্যতামূলক।
export default function PushPrompt({uid,admin=false}:{uid?:string;admin?:boolean}){
 const [open,setOpen]=useState(false);const [perm,setPerm]=useState("default");const [e,setE]=useState("");const [b,setB]=useState(false);const timer=useRef<any>(null);
 const check=async()=>{
  if(typeof Notification==="undefined"){setPerm("unsupported");setOpen(true);return;}
  const p=Notification.permission;setPerm(p);
  if(p==="granted"&&localStorage.getItem("fcm")){
   try{await enablePush(uid||"guest",admin?"admin":"user");setOpen(false);}catch(x:any){setE(x.message||"");setOpen(true);}
  }else setOpen(true); // সঙ্গে সঙ্গে popup; token না থাকলেও দেখাবে
 };
 useEffect(()=>{check();const f=()=>{if(document.visibilityState==="visible")check();};document.addEventListener("visibilitychange",f);return()=>{document.removeEventListener("visibilitychange",f);clearTimeout(timer.current);};},[uid,admin]);
 if(!open)return null;
 const allow=async()=>{setE("");setB(true);try{await enablePush(uid||"guest",admin?"admin":"user");setPerm("granted");setOpen(false);window.dispatchEvent(new Event("nd-change"));}catch(x:any){setE(x.message||"আবার চেষ্টা করুন।");setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}finally{setB(false);}};
 const cancel=()=>{setOpen(false);clearTimeout(timer.current);timer.current=setTimeout(()=>setOpen(true),3000);};
 return <div className="fixed inset-0 z-[100] bg-black/60 flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true">
  <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
   <span className="w-16 h-16 mx-auto rounded-full bg-teal-50 text-primary flex items-center justify-center"><BellRing size={30}/></span>
   <h2 className="font-bold text-xl text-navy mt-3">নোটিফিকেশন চালু করুন</h2>
   <p className="text-sm text-slate-500 mt-2">{admin?"অ্যাডমিনের জন্য নোটিফিকেশন বাধ্যতামূলক। ইউজার পেমেন্ট বা অর্ডার করলেই আপনার ফোনে সঙ্গে সঙ্গে জানতে Allow দিন।":"অর্ডার, পেমেন্ট ও অফারের আপডেট সরাসরি ফোনে পেতে নোটিফিকেশন Allow করুন।"}</p>
   {perm==="denied"&&<p className="text-sm text-red-600 bg-red-50 rounded-xl p-3 mt-3 text-left">ব্রাউজারে নোটিফিকেশন ব্লক করা আছে। Address bar-এর lock/site settings → Notifications → Allow করে এই পেজে ফিরে আবার চেষ্টা করুন।</p>}
   {perm==="unsupported"&&<p className="text-sm text-red-600 bg-red-50 rounded-xl p-3 mt-3">এই ব্রাউজারে push notification সমর্থিত নয়। Chrome ব্রাউজারে খুলুন।</p>}
   {e&&perm!=="denied"&&<p className="text-red-600 text-xs mt-3">{e}</p>}
   <button className="btn mt-4 w-full" disabled={b||perm==="unsupported"} onClick={allow}>{b?<Loader2 className="animate-spin" size={18}/>:"Allow Notifications"}</button>
   {!admin&&<button className="btn2 mt-3 w-full" onClick={cancel}>Cancel</button>}
  </div></div>;
}
