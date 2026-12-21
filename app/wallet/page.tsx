"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {collection,onSnapshot,query,where} from "firebase/firestore";
import {Plus,Minus} from "lucide-react";
import {db} from "@/lib/firebase";import {useBalance,useMyOrders} from "@/lib/data";
import {Shell,Loading,Empty,taka,S} from "@/lib/ui";import {useAuth} from "@/lib/auth";
const WT:any={deposit:["ডিপোজিট",1],manual_add:["অ্যাডজাস্টমেন্ট (যোগ)",1],refund:["রিফান্ড",1],sell_credit:["সেল ক্রেডিট",1],withdraw_release:["উইথড্র ফেরত",1],withdraw_reserve:["উইথড্র (রিজার্ভ)",-1],withdraw:["উইথড্র সম্পন্ন",0],deduction:["ওয়ালেট ডিডাকশন",-1],manual_remove:["অ্যাডজাস্টমেন্ট (বিয়োগ)",-1],purchase:["ক্রয়",-1]};
export default function P(){const {user,loading}=useAuth();const b=useBalance(user?.uid);const o=useMyOrders(user?.uid);const [tx,setTx]=useState<any[]|null>(null);
 useEffect(()=>{if(!user)return;return onSnapshot(query(collection(db,"walletTx"),where("userId","==",user.uid)),s=>setTx(s.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,c:any)=>(c.createdAt?.seconds||0)-(a.createdAt?.seconds||0)).slice(0,30)),()=>setTx([]));},[user]);
 if(loading)return <Shell back title="ওয়ালেট"><Loading/></Shell>;
 if(!user)return <Shell back title="ওয়ালেট"><div className="card p-6 mt-4 text-center"><p className="text-slate-600">ওয়ালেট দেখতে লগইন করুন।</p><Link href="/login?next=/wallet" className="btn mt-4">লগইন</Link></div></Shell>;
 const pend=(o||[]).filter((x:any)=>x.orderType==="deposit"&&["pending","processing","need_info"].includes(x.status)).reduce((a:number,x:any)=>a+(x.amountPoisha||0),0);const av=b?.available||0,rs=b?.reserved||0;
 return <Shell back title="আমার ওয়ালেট"><div className="rounded-3xl bg-gradient-to-br from-navy via-[#0a5c6b] to-primary text-white p-6 mt-4 shadow-card"><p className="text-sm text-white/80">Available Balance</p><p className="text-4xl font-extrabold mt-1">{taka(av)}</p>
  <div className="grid grid-cols-3 gap-2 mt-4 text-xs"><div className="bg-white/10 rounded-xl p-2.5"><p className="text-white/70">Pending</p><b>{taka(pend)}</b></div><div className="bg-white/10 rounded-xl p-2.5"><p className="text-white/70">Reserved</p><b>{taka(rs)}</b></div><div className="bg-white/10 rounded-xl p-2.5"><p className="text-white/70">Total</p><b>{taka(av+rs)}</b></div></div>
  <div className="grid grid-cols-2 gap-3 mt-4"><Link href="/deposit" className="rounded-xl bg-white text-navy font-semibold py-2.5 flex items-center justify-center gap-1"><Plus size={16}/>Deposit</Link><Link href="/withdraw" className="rounded-xl bg-white/15 font-semibold py-2.5 flex items-center justify-center gap-1"><Minus size={16}/>Withdraw</Link></div></div>
  <p className="text-xs text-slate-500 mt-3">পেন্ডিং ডিপোজিট ব্যালেন্সে যোগ হয় না। অ্যাডমিন যাচাই করলেই ব্যালেন্স বাড়ে।</p>
  <h2 className="font-bold text-navy text-lg mt-6 mb-3">লেজার (লেনদেনের ইতিহাস)</h2>
  {tx===null?<Loading/>:tx.length?<div className="grid gap-2">{tx.map((x:any)=>{const w=WT[x.type]||[x.type,1];return <div key={x.id} className="card p-3 flex justify-between items-center"><div><b className="text-navy text-sm">{w[0]}</b><p className="text-xs text-slate-500">{S(x.note)}</p><p className="text-[11px] text-slate-400">{x.createdAt?.seconds?new Date(x.createdAt.seconds*1000).toLocaleString():""} • #{x.id.slice(0,6).toUpperCase()}</p></div><b className={w[1]>0?"text-green-600":w[1]<0?"text-red-500":"text-slate-500"}>{w[1]>0?"+":w[1]<0?"-":""}{taka(x.amountPoisha)}</b></div>;})}</div>:<Empty text="কোনো লেনদেন নেই।"/>}</Shell>;}
