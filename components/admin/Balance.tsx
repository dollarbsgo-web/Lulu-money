"use client";
import {useState} from "react";
import {useAdmin} from "@/lib/admin/ctx";
import {tk,S,adjustWallet,WT_OPTS,WT_LABEL} from "@/lib/admin/util";
import {Fld,useFeedback} from "./ui";
export function UserPick({users,onPick}:{users:any[];onPick:(u:any)=>void}){const [q,setQ]=useState("");const l=q.length>1?users.filter(u=>(S(u.name)+S(u.phone)+u.id).toLowerCase().includes(q.toLowerCase())).slice(0,6):[];
 return <div><input className="a-in" placeholder="নাম / ফোন / User ID দিয়ে খুঁজুন" value={q} onChange={e=>setQ(e.target.value)}/>{l.map(u=><button key={u.id} onClick={()=>{onPick(u);setQ("");}} className="block w-full text-left px-3 py-2 mt-1 rounded-lg bg-[#1d2029] text-sm">{S(u.name)||"(নাম নেই)"} • {S(u.phone)||S(u.email)}</button>)}</div>;}
export function BalanceForm({u,bal,onDone}:{u:any;bal:number;onDone?:()=>void}){
 const adm=useAdmin();const fb=useFeedback();const [t,setT]=useState("manual_add");const [a,setA]=useState("");const [r,setR]=useState("");const [b,setB]=useState(false);
 const go=async()=>{if(!(await fb.confirm(`${S(u.name)} এর ওয়ালেটে "${WT_LABEL(t)}" ৳${a}?\nবর্তমান ব্যালেন্স: ${tk(bal)}`)))return;setB(true);
  try{await adjustWallet(adm,u,t,Number(a),r);fb.toast("ব্যালেন্স আপডেট হয়েছে");setA("");setR("");onDone?.();}catch(e:any){fb.toast(e.code==="permission-denied"?"অনুমতি নেই":e.message,"err");}finally{setB(false);}};
 return <div><p className="text-sm text-slate-300 mb-3">বর্তমান ব্যালেন্স: <b className="text-amber-300">{tk(bal)}</b></p>
  <div className="grid sm:grid-cols-2 gap-3"><Fld label="Type"><select className="a-in a-sel" value={t} onChange={e=>setT(e.target.value)}>{WT_OPTS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></Fld><Fld label="Amount (৳)"><input className="a-in" type="number" min="0" value={a} onChange={e=>setA(e.target.value)}/></Fld></div>
  <Fld label="Reason / Note (বাধ্যতামূলক)"><input className="a-in" value={r} onChange={e=>setR(e.target.value)}/></Fld><button className="a-btn" disabled={b} onClick={go}>Confirm</button></div>;}
