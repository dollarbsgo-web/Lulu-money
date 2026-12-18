"use client";
import {useState} from "react";
import {BellRing} from "lucide-react";
import {Shell,Loading,NeedPhone} from "@/lib/ui";
import {useAuth} from "@/lib/auth";
import {enablePush} from "@/lib/push";
export default function P(){const {user,profile,loading}=useAuth();const [e,setE]=useState("");const [b,setB]=useState(false);
 if(loading)return <Shell><Loading/></Shell>;
 if(!user){if(typeof window!=="undefined")location.href="/login";return <Shell><Loading/></Shell>;}
 const go=()=>{location.href="/";};
 const on=async()=>{setE("");setB(true);try{await enablePush(user.uid);go();}catch(x:any){setE(x.message);}finally{setB(false);}};
 return <Shell><div className="mt-6"><div className="card p-6 text-center"><h1 className="text-xl font-bold text-navy">স্বাগতম{profile?.name?`, ${profile.name}`:""}!</h1><p className="text-sm text-slate-500 mt-1">আপনার অ্যাকাউন্ট তৈরি হয়েছে।</p></div>
  {!profile?.phone&&<NeedPhone/>}
  <div className="card p-6 mt-4 text-center"><span className="w-16 h-16 mx-auto rounded-full bg-sky-50 text-primary flex items-center justify-center"><BellRing size={30}/></span>
   <h2 className="font-bold text-lg text-navy mt-3">নোটিফিকেশন চালু করুন</h2><p className="text-sm text-slate-500 mt-1">অর্ডারের আপডেট ও নতুন অফার সবার আগে পান। যেকোনো সময় বন্ধ করা যাবে।</p>
   {e&&<p className="text-red-600 text-sm mt-3">{e}</p>}
   <button className="btn mt-4" disabled={b} onClick={on}>নোটিফিকেশন চালু করুন</button><button className="btn2 mt-3" onClick={go}>এখন না</button></div></div></Shell>;}
