"use client";
import {useEffect,useState} from "react";
import {collection,onSnapshot,query,orderBy,limit} from "firebase/firestore";
import {db} from "@/lib/firebase";import {fdt,S} from "@/lib/admin/util";import {PageHead,Spinner} from "@/components/admin/ui";
export default function P(){const [r,setR]=useState<any[]|null>(null);const [q,setQ]=useState("");
 useEffect(()=>onSnapshot(query(collection(db,"adminLogs"),orderBy("createdAt","desc"),limit(300)),s=>setR(s.docs.map(d=>({id:d.id,...d.data()}))),()=>setR([])),[]);
 const L=(r||[]).filter(x=>!q||(S(x.action)+S(x.adminName)+S(x.target)+S(x.detail)).toLowerCase().includes(q.toLowerCase()));
 return <div><PageHead title="Security & Activity Logs" sub="কে কখন কী করেছে (পরিবর্তন করা বা মোছা যায় না)"><input className="a-in !w-64" placeholder="খুঁজুন…" value={q} onChange={e=>setQ(e.target.value)}/></PageHead>
  {r===null?<Spinner/>:<div className="a-card overflow-x-auto"><table className="w-full text-sm min-w-[760px]"><thead><tr className="text-left text-slate-500 text-xs"><th className="p-3">Time</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead><tbody>
   {L.map(x=><tr key={x.id} className="border-t border-[#232630]"><td className="p-3 text-slate-400 whitespace-nowrap">{fdt(x.createdAt)}</td><td>{S(x.adminName)}</td><td className="text-amber-300">{S(x.action)}</td><td className="font-mono text-xs">{S(x.target).slice(0,14)}</td><td className="text-slate-400 text-xs break-all">{S(x.detail)}</td></tr>)}
   {!L.length&&<tr><td colSpan={5} className="p-8 text-center text-slate-500">কোনো লগ নেই</td></tr>}</tbody></table></div>}</div>;}
