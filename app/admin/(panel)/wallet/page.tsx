"use client";
import {useState} from "react";
import {doc,setDoc,serverTimestamp} from "firebase/firestore";
import {db} from "@/lib/firebase";import {useData} from "@/lib/admin/data";import {useAdmin} from "@/lib/admin/ctx";
import {tk,fdt,S,logAct,WT_LABEL} from "@/lib/admin/util";
import {Stat,PageHead,Spinner,useFeedback} from "@/components/admin/ui";import {UserPick,BalanceForm} from "@/components/admin/Balance";
export default function P(){
 const d=useData();const adm=useAdmin();const fb=useFeedback();const [u,setU]=useState<any>(null);const [mb,setMb]=useState<string>("");
 if(!d.ready)return <Spinner/>;
 const B=Object.values(d.balances as any) as any[];const sum=(k:string)=>B.reduce((a,b)=>a+(b[k]||0),0);
 const saveMin=async()=>{const n=Number(mb);if(isNaN(n)||n<0)return fb.toast("সঠিক সংখ্যা দিন","err");await setDoc(doc(db,"siteSettings","main"),{minWalletBalance:n,updatedAt:serverTimestamp()},{merge:true});await logAct(adm,"min_wallet_balance","",{n});fb.toast("সেভ হয়েছে");};
 return <div><PageHead title="Wallet Management" sub="ইউজারদের অভ্যন্তরীণ ব্যালেন্স"/>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat dark label="Total Wallet Balance" value={tk(sum("available"))}/><Stat label="Total Deposit" value={tk(sum("totalDeposit"))}/><Stat label="Total Spent" value={tk(sum("totalSpent"))}/><Stat label="Admin Adjustments (নেট)" value={tk(sum("totalAdjust"))}/></div>
  <div className="grid lg:grid-cols-2 gap-4 mt-5">
   <div className="a-card p-4"><b className="text-white">ব্যালেন্স যোগ / কমানো</b><div className="mt-3">{!u?<UserPick users={d.users} onPick={setU}/>:<><div className="flex justify-between items-center bg-[#0b0c10] rounded-xl p-3 mb-3"><div><b className="text-white">{S(u.name)}</b><p className="text-xs text-slate-400">{S(u.phone)||S(u.email)}</p></div><button className="text-amber-400 text-sm" onClick={()=>setU(null)}>বদলান</button></div><BalanceForm u={u} bal={d.balances[u.id]?.available||0}/></>}</div></div>
   <div className="a-card p-4"><b className="text-white">Minimum Wallet Balance</b><p className="text-xs text-slate-400 mt-1">নির্ধারিত সীমার নিচে ব্যালেন্স থাকলে ইউজার নির্দিষ্ট সার্ভিস কিনতে পারবে না। (বর্তমান: ৳{S(d.settings.minWalletBalance)||0})</p>
    <p className="text-[11px] text-amber-300/80 mt-2">নোট: ইউজার সাইটে এখনো ওয়ালেট-ব্যালেন্স দিয়ে কেনা চালু নেই, তাই এই মান শুধু সংরক্ষিত থাকবে।</p>
    <div className="flex gap-2 mt-3"><input className="a-in" type="number" placeholder="৳ যেমন 50" value={mb} onChange={e=>setMb(e.target.value)}/><button className="a-btn" onClick={saveMin}>Save</button></div></div></div>
  <div className="a-card p-4 mt-5 overflow-x-auto"><b className="text-white">Wallet Transaction History</b><table className="w-full text-sm mt-3 min-w-[760px]"><thead><tr className="text-left text-slate-500 text-xs"><th className="py-2">ID</th><th>User</th><th>Type</th><th>Amount</th><th>Previous</th><th>New</th><th>Date</th><th>Note</th></tr></thead><tbody>
   {d.walletTx.slice(0,100).map((t:any)=><tr key={t.id} className="border-t border-[#232630]"><td className="py-2 font-mono text-xs text-slate-400">{t.id.slice(0,8)}</td><td>{S(t.userName)}</td><td>{WT_LABEL(t.type)}</td><td className="text-white">{tk(t.amountPoisha)}</td><td>{tk(t.prevPoisha)}</td><td>{tk(t.newPoisha)}</td><td className="text-slate-400">{fdt(t.createdAt)}</td><td className="text-slate-400">{S(t.note)}</td></tr>)}
   {!d.walletTx.length&&<tr><td colSpan={8} className="py-8 text-center text-slate-500">কোনো লেনদেন নেই</td></tr>}</tbody></table></div></div>;}
