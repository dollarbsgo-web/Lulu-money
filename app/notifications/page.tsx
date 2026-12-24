"use client";
import {useEffect,useState} from "react";
import {BellRing} from "lucide-react";
import {useNotifs} from "@/lib/data";import {Shell,Loading,Empty,S} from "@/lib/ui";import {useAuth} from "@/lib/auth";import {enablePush,disablePush,sendTest,attachToken} from "@/lib/push";
export default function P(){const {user,profile}=useAuth();const n=useNotifs(user?.uid);const [perm,setPerm]=useState("default");const [m,setM]=useState("");const [tm,setTm]=useState("");const [tb,setTb]=useState(false);
 useEffect(()=>{try{setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}catch{}},[]);
 const rd:Set<string>=(()=>{try{return new Set(JSON.parse(localStorage.getItem("nread")||"[]"));}catch{return new Set();}})();
 const [seen]=useState(rd);
 useEffect(()=>{if(!n||!n.length)return;try{const all=new Set<string>([...JSON.parse(localStorage.getItem("nread")||"[]"),...n.map((x:any)=>x.id)]);localStorage.setItem("nread",JSON.stringify([...all].slice(-300)));window.dispatchEvent(new Event("nd-change"));}catch{}},[n]);
 const test=async()=>{setTm("");setTb(true);try{if(user)await attachToken(user.uid);const r:any=await sendTest();setTm(r.ok?`✅ টেস্ট পাঠানো হয়েছে (${r.sent}টি ডিভাইস)। কয়েক সেকেন্ডে ফোনের স্ক্রিনে আসবে।`:`❌ সমস্যা (${r.step}): ${r.error}`);}catch(e:any){setTm("❌ "+e.message);}finally{setTb(false);}};
 const on=async()=>{setM("");try{await enablePush(user?.uid||"guest");setPerm("granted");window.dispatchEvent(new Event("nd-change"));}catch(e:any){setM(e.message);setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}};
 const off=async()=>{if(user)await disablePush(user.uid);};
 return <Shell back title="নোটিফিকেশন">
  <div className="card p-4 mt-4"><div className="flex items-center gap-3"><span className="w-11 h-11 rounded-full bg-teal-50 text-primary flex items-center justify-center"><BellRing size={20}/></span>
   <div className="flex-1"><b className="text-navy">পুশ নোটিফিকেশন</b><p className="text-xs text-slate-500">{perm==="granted"?(profile?.notificationEnabled===false?"এই অ্যাকাউন্টে বন্ধ আছে":"চালু আছে"):perm==="denied"?"ব্লক করা আছে":perm==="unsupported"?"এই ব্রাউজারে সমর্থিত নয়":"বন্ধ আছে"}</p></div>
   {perm==="granted"?(user&&<button onClick={off} className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 text-navy">বন্ধ করুন</button>):perm!=="denied"&&perm!=="unsupported"&&<button onClick={on} className="px-4 py-2 rounded-xl text-sm font-semibold bg-primary text-white">চালু করুন</button>}</div>
   {perm==="denied"&&<p className="text-sm text-amber-700 bg-amber-50 rounded-xl p-3 mt-3">নোটিফিকেশন ব্লক করা আছে। চালু করতে: Chrome মেনু (⋮) → Settings → Site settings → Notifications → এই সাইটটি খুঁজে Allow করুন, তারপর পেজ রিফ্রেশ করুন।</p>}{m&&<p className="text-red-600 text-sm mt-3">{m}</p>}{perm==="granted"&&user&&<><button onClick={test} disabled={tb} className="btn2 mt-3 !py-2.5">{tb?"পাঠানো হচ্ছে…":"🔔 টেস্ট নোটিফিকেশন পাঠান"}</button>{tm&&<p className="text-sm mt-2 whitespace-pre-line">{tm}</p>}</>}</div>
  <div className="mt-4 grid gap-3">{n===null?<Loading/>:n.length?n.map((x:any)=><div key={x.id} className={`card p-4 ${seen.has(x.id)?"":"border-l-4 border-l-primary"}`}><b className="text-navy">{S(x.title)}</b><p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{S(x.body)}</p><p className="text-[11px] text-slate-400 mt-2">{x.createdAt?.seconds?new Date(x.createdAt.seconds*1000).toLocaleString():""}</p></div>):<Empty text="কোনো নোটিফিকেশন নেই।"/>}</div></Shell>;}
