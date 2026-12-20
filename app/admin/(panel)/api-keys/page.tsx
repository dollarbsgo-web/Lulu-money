"use client";
import {useEffect,useState} from "react";
import {doc,onSnapshot,setDoc,updateDoc,deleteField,serverTimestamp} from "firebase/firestore";
import {db} from "@/lib/firebase";import {useAdmin} from "@/lib/admin/ctx";import {callApi,logAct,fdt,S} from "@/lib/admin/util";import {PageHead,Fld,useFeedback} from "@/components/admin/ui";
export default function P(){
 const adm=useAdmin();const fb=useFeedback();const [m,setM]=useState<any>({});const [lb,setLb]=useState("");const [k,setK]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>onSnapshot(doc(db,"apiMeta","imgbb"),s=>setM(s.data()||{}),()=>{}),[]);
 if(adm.role!=="owner")return <div className="a-card p-6 text-slate-300">এই পেজ শুধু Super Admin দেখতে পারবে।</div>;
 const keys:any[]=m.keys||[];const mask=(x:string)=>x.slice(0,4)+"••••••••"+x.slice(-4);
 const add=async()=>{if(k.trim().length<16)return fb.toast("সঠিক API key দিন","err");const id=Date.now().toString(36);
  try{await setDoc(doc(db,"secrets","imgbb"),{keys:{[id]:k.trim()},...(keys.length?{}:{activeId:id})},{merge:true});
   await setDoc(doc(db,"apiMeta","imgbb"),{keys:[...keys,{id,label:lb||"Key "+(keys.length+1),masked:mask(k.trim())}],...(keys.length?{}:{activeId:id})},{merge:true});await logAct(adm,"api_key_add",id);setK("");setLb("");fb.toast("Key যোগ হয়েছে");}catch(e:any){fb.toast(e.message,"err");}};
 const act=async(id:string)=>{if(!(await fb.confirm("এই Key টি Active করবেন?")))return;await setDoc(doc(db,"secrets","imgbb"),{activeId:id},{merge:true});await setDoc(doc(db,"apiMeta","imgbb"),{activeId:id},{merge:true});await logAct(adm,"api_key_activate",id);fb.toast("Active হয়েছে (১ মিনিটের মধ্যে কার্যকর)");};
 const del=async(id:string)=>{if(id===m.activeId)return fb.toast("Active key মোছা যাবে না","err");if(!(await fb.confirm("Key মুছবেন?","মুছুন")))return;await updateDoc(doc(db,"secrets","imgbb"),{[`keys.${id}`]:deleteField()});await setDoc(doc(db,"apiMeta","imgbb"),{keys:keys.filter(x=>x.id!==id)},{merge:true});await logAct(adm,"api_key_delete",id);};
 const test=async()=>{setBusy(true);try{const r=await callApi("/api/admin/imgbb-test",{});fb.toast(r.ok?"আপলোড টেস্ট সফল ✓":"ব্যর্থ: "+r.error,r.ok?"ok":"err");}catch(e:any){fb.toast(e.message,"err");}finally{setBusy(false);}};
 return <div><PageHead title="Image Hosting API" sub="পেমেন্ট স্ক্রিনশট আপলোডের imgbb key। Key কখনো ব্রাউজারে ফেরত আসে না।"><button className="a-btn2" disabled={busy} onClick={test}>Active Key টেস্ট</button></PageHead>
  <div className="a-card p-4 mb-4 text-sm text-slate-300">স্ট্যাটাস: {m.lastError?<span className="text-red-400">সর্বশেষ ত্রুটি — {S(m.lastError)} ({fdt(m.lastErrorAt)})</span>:<span className="text-emerald-400">কোনো ত্রুটি নেই</span>}
   <p className="text-xs text-slate-500 mt-2">এই ব্যবস্থা কাজ করতে Vercel-এ FIREBASE_SERVICE_ACCOUNT সেট থাকতে হবে। না থাকলে সাইট Vercel-এর IMGBB_API_KEY ব্যবহার করবে।</p></div>
  <div className="grid gap-3 mb-5">{keys.map(x=><div key={x.id} className="a-card p-3 flex items-center gap-3 flex-wrap"><div className="flex-1"><b className="text-white">{S(x.label)}</b><p className="text-xs text-slate-500 font-mono">{S(x.masked)}</p></div>
   {m.activeId===x.id?<span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs">Active</span>:<><button className="a-btn2 !py-1.5" onClick={()=>act(x.id)}>Active করুন</button><button className="a-btnd !py-1.5" onClick={()=>del(x.id)}>Delete</button></>}</div>)}
   {!keys.length&&<div className="a-card p-6 text-center text-slate-500 text-sm">কোনো Key নেই</div>}</div>
  <div className="a-card p-4"><b className="text-white">নতুন API Key যোগ করুন</b><div className="grid sm:grid-cols-2 gap-x-4 mt-3"><Fld label="Label"><input className="a-in" value={lb} onChange={e=>setLb(e.target.value)}/></Fld><Fld label="imgbb API Key"><input className="a-in" type="password" autoComplete="off" value={k} onChange={e=>setK(e.target.value)}/></Fld></div><button className="a-btn" onClick={add}>Add Key</button></div></div>;}
