"use client";
import {useState} from "react";
import {Download} from "lucide-react";
import {useData} from "@/lib/admin/data";import {tk,fdt,tsd,S,csv} from "@/lib/admin/util";
import {PageHead,Spinner,SBadge} from "@/components/admin/ui";
export default function P(){
 const d=useData();const [f,setF]=useState({q:"",type:"",method:"",from:"",to:""});
 if(!d.ready)return <Spinner/>;
 const all:any[]=d.transactions;const types=[...new Set(all.map(x=>x.type))],methods=[...new Set(all.map(x=>x.method))];
 const L=all.filter(x=>{const t=tsd(x.createdAt);const q=f.q.toLowerCase();
  return(!q||(S(x.txId)+S(x.orderId)+S(x.userId)+S(x.userName)).toLowerCase().includes(q))&&(!f.type||x.type===f.type)&&(!f.method||x.method===f.method)&&(!f.from||(t&&+t>=+new Date(f.from)))&&(!f.to||(t&&+t<=+new Date(f.to)+864e5));});
 return <div><PageHead title="Transactions" sub="সব আর্থিক রেকর্ড (মুছে ফেলা যায় না)"><button className="a-btn2" onClick={()=>csv("transactions.csv",[["Transaction ID","Order ID","User ID","User","Amount","Method","Type","Date","Status"],...L.map(x=>[x.txId||x.id,x.orderId,x.userId,x.userName,(x.amountPoisha||0)/100,x.method,x.type,fdt(x.createdAt),x.status])])}><Download size={15}/>CSV</button></PageHead>
  <div className="a-card p-3 grid grid-cols-2 lg:grid-cols-5 gap-2 mb-4"><input className="a-in" placeholder="Tx ID / User / Order" value={f.q} onChange={e=>setF({...f,q:e.target.value})}/>
   <select className="a-in a-sel" value={f.type} onChange={e=>setF({...f,type:e.target.value})}><option value="">সব Type</option>{types.map(t=><option key={t}>{t}</option>)}</select>
   <select className="a-in a-sel" value={f.method} onChange={e=>setF({...f,method:e.target.value})}><option value="">সব Method</option>{methods.map(t=><option key={t}>{t}</option>)}</select>
   <input className="a-in" type="date" value={f.from} onChange={e=>setF({...f,from:e.target.value})}/><input className="a-in" type="date" value={f.to} onChange={e=>setF({...f,to:e.target.value})}/></div>
  <div className="a-card overflow-x-auto"><table className="w-full text-sm min-w-[860px]"><thead><tr className="text-left text-slate-500 text-xs"><th className="p-3">Transaction ID</th><th>Order</th><th>User</th><th>Amount</th><th>Method</th><th>Type</th><th>Date</th><th>Status</th></tr></thead><tbody>
   {L.slice(0,200).map(x=><tr key={x.id} className="border-t border-[#232630]"><td className="p-3 font-mono text-xs">{S(x.txId)||x.id.slice(0,10)}</td><td className="font-mono text-xs text-amber-300">{x.orderId?"#"+x.orderId.slice(0,8).toUpperCase():"—"}</td><td>{S(x.userName)}</td><td className="text-white">{tk(x.amountPoisha)}</td><td>{S(x.method)}</td><td>{S(x.type)}</td><td className="text-slate-400">{fdt(x.createdAt)}</td><td><SBadge s={x.status}/></td></tr>)}
   {!L.length&&<tr><td colSpan={8} className="p-8 text-center text-slate-500">কিছু পাওয়া যায়নি</td></tr>}</tbody></table></div></div>;}
