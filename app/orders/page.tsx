"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {collection,onSnapshot,query,where} from "firebase/firestore";
import {db} from "@/lib/firebase";import {GROUPS} from "@/lib/cats";
import {Shell,Img,Loading,Empty,Badge,taka,S} from "@/lib/ui";import {useAuth} from "@/lib/auth";
export default function P(){const {user,loading}=useAuth();const [o,setO]=useState<any[]|null>(null);const [g,setG]=useState("all");
 useEffect(()=>{if(!user)return;return onSnapshot(query(collection(db,"orders"),where("userId","==",user.uid)),s=>setO(s.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,b:any)=>(b.createdAt?.seconds||9e9)-(a.createdAt?.seconds||9e9))),()=>setO([]));},[user]);
 if(loading)return <Shell back title="আমার অর্ডার"><Loading/></Shell>;
 if(!user)return <Shell back title="আমার অর্ডার"><div className="card p-6 mt-4 text-center"><p className="text-slate-600">অর্ডার দেখতে লগইন করুন।</p><Link href="/login?next=/orders" className="btn mt-4">লগইন</Link></div></Shell>;
 const l=(o||[]).filter((x:any)=>g==="all"||(x.group||x.orderType)===g);
 return <Shell back title="আমার অর্ডার"><div className="noscroll flex gap-2 overflow-x-auto mt-4 pb-1">{GROUPS.map(([k,t])=><button key={k} onClick={()=>setG(k)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold ${g===k?"bg-primary text-white":"bg-white text-navy shadow-card"}`}>{t}</button>)}</div>
 {o===null?<Loading/>:l.length?<div className="grid gap-3 mt-3">{l.map((x:any)=><Link key={x.id} href={`/orders/${x.id}`} className="card p-3 flex gap-3 items-center">
  <Img src={S(x.itemSnapshot?.logoUrl)} alt={S(x.itemSnapshot?.name)} className="w-12 h-12 rounded-xl"/>
  <div className="flex-1 min-w-0"><b className="text-navy block truncate">{x.orderType==="buy"?"ডলার কেনা – ":x.orderType==="sell"?"ডলার বিক্রি – ":""}{S(x.itemSnapshot?.name)}</b><p className="text-xs text-slate-500">#{x.id.slice(0,8).toUpperCase()} • {x.createdAt?.seconds?new Date(x.createdAt.seconds*1000).toLocaleDateString():"এইমাত্র"}</p><p className="text-sm font-bold">{taka(x.totalPoisha)}</p></div><Badge s={x.status}/></Link>)}</div>:<div className="mt-3"><Empty text="কোনো অর্ডার নেই।"/></div>}</Shell>;}
