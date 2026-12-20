"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {collection,onSnapshot,query,where} from "firebase/firestore";
import {db} from "@/lib/firebase";import {useBalance} from "@/lib/data";
import {Shell,Loading,Empty,taka,S} from "@/lib/ui";import {useAuth} from "@/lib/auth";
export default function P(){const {user,loading}=useAuth();const b=useBalance(user?.uid);const [tx,setTx]=useState<any[]|null>(null);
 useEffect(()=>{if(!user)return;return onSnapshot(query(collection(db,"walletTx"),where("userId","==",user.uid)),s=>setTx(s.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,c:any)=>(c.createdAt?.seconds||0)-(a.createdAt?.seconds||0)).slice(0,20)),()=>setTx([]));},[user]);
 if(loading)return <Shell back title="ওয়ালেট"><Loading/></Shell>;
 if(!user)return <Shell back title="ওয়ালেট"><div className="card p-6 mt-4 text-center"><p className="text-slate-600">ওয়ালেট দেখতে লগইন করুন।</p><Link href="/login?next=/wallet" className="btn mt-4">লগইন</Link></div></Shell>;
 return <Shell back title="আমার ওয়ালেট"><div className="rounded-3xl bg-gradient-to-br from-navy to-primary text-white p-6 mt-4 shadow-card"><p className="text-sm text-white/80">Available Balance</p><p className="text-4xl font-extrabold mt-1">{taka(b?.available||0)}</p>
  <div className="grid grid-cols-2 gap-3 mt-5 text-sm"><div className="bg-white/15 rounded-xl p-3"><p className="text-white/70">Total Deposit</p><b>{taka(b?.totalDeposit||0)}</b></div><div className="bg-white/15 rounded-xl p-3"><p className="text-white/70">Total Spent</p><b>{taka(b?.totalSpent||0)}</b></div></div></div>
  <p className="text-xs text-slate-500 mt-3">পেন্ডিং পেমেন্ট ব্যালেন্সে যোগ হয় না। অ্যাডমিন অনুমোদন দিলেই ব্যালেন্স আপডেট হয়।</p>
  <h2 className="font-bold text-navy text-lg mt-6 mb-3">সাম্প্রতিক লেনদেন</h2>
  {tx===null?<Loading/>:tx.length?<div className="grid gap-2">{tx.map((x:any)=><div key={x.id} className="card p-3 flex justify-between items-center"><div><b className="text-navy text-sm">{S(x.note)||S(x.type)}</b><p className="text-xs text-slate-500">{x.createdAt?.seconds?new Date(x.createdAt.seconds*1000).toLocaleString():""}</p></div><b className={["deposit","manual_add","refund"].includes(x.type)?"text-green-600":"text-red-500"}>{["deposit","manual_add","refund"].includes(x.type)?"+":"-"}{taka(x.amountPoisha)}</b></div>)}</div>:<Empty text="কোনো লেনদেন নেই।"/>}</Shell>;}
