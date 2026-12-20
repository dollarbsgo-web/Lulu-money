"use client";
import {useEffect,useMemo,useState,ReactNode} from "react";
import {collection,doc,onSnapshot,setDoc,deleteDoc,writeBatch,serverTimestamp,Timestamp} from "firebase/firestore";
import {Plus,Pencil,ArrowUp,ArrowDown,Archive,RotateCcw,Trash2,Loader2} from "lucide-react";
import {db} from "@/lib/firebase";
import {useAdmin} from "@/lib/admin/ctx";
import {logAct,S} from "@/lib/admin/util";
import {Modal,Fld,Img2,Spinner,useFeedback} from "./ui";
export type F={k:string;l:string;t:"text"|"number"|"textarea"|"url"|"bool"|"select"|"lines"|"date";opts?:[string,string][];req?:boolean;ph?:string;hint?:string};
const toLocal=(t:any)=>{if(!t?.seconds)return "";const d=new Date(t.seconds*1000);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16);};
export default function Crud({col,title,fields,sub,filter,fixed={},defaults={},seed,archive=true,extra,embedded,addLabel="নতুন যোগ করুন",quickLabel="দ্রুত শুরু (ড্রাফট যোগ)"}:{col:string;title?:string;fields:F[];sub?:(r:any)=>ReactNode;filter?:(r:any)=>boolean;fixed?:any;defaults?:any;seed?:{id?:string;data:any}[];archive?:boolean;extra?:(r:any)=>ReactNode;embedded?:boolean;addLabel?:string;quickLabel?:string}){
 const adm=useAdmin();const fb=useFeedback();const [rows,setRows]=useState<any[]|null>(null);const [edit,setEdit]=useState<any>(null);const [v,setV]=useState<any>({});const [busy,setBusy]=useState(false);const [err,setErr]=useState("");const [showArch,setShowArch]=useState(false);
 useEffect(()=>onSnapshot(collection(db,col),s=>setRows(s.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,b:any)=>(a.sortOrder??0)-(b.sortOrder??0))),()=>setRows([])),[col]);
 const list=useMemo(()=>(rows||[]).filter(r=>(!filter||filter(r))&&(showArch?!!r.archived:!r.archived)),[rows,filter,showArch]);
 const open=(r?:any)=>{const o:any={};fields.forEach(f=>{const x=r?r[f.k]:(defaults[f.k]??(f.t==="bool"?false:""));
  o[f.k]=f.t==="lines"?(Array.isArray(x)?x.join("\n"):""):f.t==="date"?toLocal(x):f.t==="bool"?!!x:(x??"");});
  setV(o);setErr("");setEdit(r||{});};
 const maxOrder=Math.max(0,...(rows||[]).map(r=>r.sortOrder||0));
 const save=async()=>{setErr("");const d:any={};
  for(const f of fields){const x=v[f.k];
   if(f.req&&(x===""||x==null)&&f.t!=="bool")return setErr(`${f.l} দিন`);
   if(f.t==="number"){if(x===""){d[f.k]=null;continue;}const n=Number(x);if(isNaN(n)||n<0)return setErr(`${f.l} সঠিক সংখ্যা দিন`);d[f.k]=n;}
   else if(f.t==="url"){const u=String(x).trim();if(u&&!/^https:\/\//i.test(u))return setErr(`${f.l}: https:// দিয়ে শুরু হওয়া লিংক দিন`);d[f.k]=u;}
   else if(f.t==="lines")d[f.k]=String(x).split("\n").map(s=>s.trim()).filter(Boolean);
   else if(f.t==="date")d[f.k]=x?Timestamp.fromDate(new Date(x)):null;
   else if(f.t==="bool")d[f.k]=!!x;else d[f.k]=typeof x==="string"?x.trim():x;}
  setBusy(true);try{const isNew=!edit.id;const ref=isNew?doc(collection(db,col)):doc(db,col,edit.id);
   const data={...d,...fixed,updatedAt:serverTimestamp(),...(isNew?{createdAt:serverTimestamp(),sortOrder:maxOrder+1,archived:false,...(fields.some(f=>f.k==="active")?{}:{active:true})}:{})};
   await setDoc(ref,data,{merge:true});await logAct(adm,isNew?"create_"+col:"update_"+col,ref.id,{name:d.name||d.title||""});fb.toast("সেভ হয়েছে");setEdit(null);}
  catch(e:any){setErr(e?.code==="permission-denied"?"অনুমতি নেই — Firestore Rules Publish করা আছে কিনা এবং আপনি অ্যাডমিন কিনা দেখুন":e.message);}finally{setBusy(false);}};
 const toggle=async(r:any)=>{try{await setDoc(doc(db,col,r.id),{active:!r.active,updatedAt:serverTimestamp()},{merge:true});await logAct(adm,"toggle_"+col,r.id,{active:!r.active});}catch{fb.toast("সেভ হয়নি","err");}};
 const move=async(r:any,dir:number)=>{const i=list.findIndex(x=>x.id===r.id),o=list[i+dir];if(!o)return;const b=writeBatch(db);const a1=r.sortOrder??i,a2=o.sortOrder??i+dir;
  b.update(doc(db,col,r.id),{sortOrder:a2===a1?a2+dir:a2});b.update(doc(db,col,o.id),{sortOrder:a1});await b.commit().catch(()=>fb.toast("ক্রম বদলানো যায়নি","err"));};
 const arch=async(r:any,on:boolean)=>{if(!(await fb.confirm(on?`"${S(r.name||r.title)}" আর্কাইভ করবেন? ইউজার সাইটে আর দেখাবে না, পুরনো অর্ডার ঠিক থাকবে।`:"আবার চালু করবেন?")))return;
  await setDoc(doc(db,col,r.id),{archived:on,active:on?false:true,updatedAt:serverTimestamp()},{merge:true});await logAct(adm,(on?"archive_":"restore_")+col,r.id);};
 const del=async(r:any)=>{if(!(await fb.confirm(`"${S(r.name||r.title)}" স্থায়ীভাবে মুছবেন?`,"মুছুন")))return;await deleteDoc(doc(db,col,r.id));await logAct(adm,"delete_"+col,r.id);};
 const doSeed=async()=>{if(!seed)return;if(!(await fb.confirm(`${seed.length}টি ড্রাফট যোগ করবেন? (লোগো/রেট/মূল্য দিয়ে Active না করা পর্যন্ত ইউজার সাইটে দেখাবে না)`)))return;
  const b=writeBatch(db);seed.forEach((s,i)=>{const ref=s.id?doc(db,col,s.id):doc(collection(db,col));b.set(ref,{...s.data,...fixed,sortOrder:maxOrder+i+1,archived:false,createdAt:serverTimestamp(),updatedAt:serverTimestamp()},{merge:true});});
  await b.commit();await logAct(adm,"seed_"+col,"",{n:seed.length});fb.toast("যোগ হয়েছে");};
 const img=(r:any)=>S(r.imageUrl||r.logoUrl);
 return <div>
  {!embedded&&<div className="flex flex-wrap gap-2 justify-between mb-4"><b className="text-white text-lg">{title}</b></div>}
  <div className="flex flex-wrap gap-2 mb-4"><button className="a-btn" onClick={()=>open()}><Plus size={16}/>{addLabel}</button>
   {seed&&(rows||[]).filter(r=>!filter||filter(r)).length===0&&<button className="a-btn2" onClick={doSeed}>{quickLabel}</button>}
   {archive&&<button className="a-btn2" onClick={()=>setShowArch(!showArch)}>{showArch?"সক্রিয় তালিকা":"আর্কাইভ দেখুন"}</button>}</div>
  {rows===null?<Spinner/>:list.length?<div className="grid gap-3 md:grid-cols-2">{list.map(r=><div key={r.id} className="a-card p-3">
   <div className="flex gap-3"><Img2 src={img(r)} className="w-16 h-16 rounded-xl shrink-0"/><div className="flex-1 min-w-0"><b className="text-white block truncate">{S(r.name||r.title)||"(নাম নেই)"}</b><div className="text-xs text-slate-400 mt-0.5">{sub?.(r)}</div>
    <div className="flex gap-2 mt-1.5 flex-wrap">{r.archived?<span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-500/20 text-slate-300">Archived</span>:<span className={`text-[11px] px-2 py-0.5 rounded-full ${r.active?"bg-emerald-500/15 text-emerald-300":"bg-amber-500/15 text-amber-300"}`}>{r.active?"Active":"Inactive"}</span>}<span className="text-[11px] text-slate-500">#{r.sortOrder??0}</span></div></div></div>
   <div className="flex flex-wrap gap-2 mt-3">{!r.archived&&<button className="a-btn2 !py-1.5" onClick={()=>open(r)}><Pencil size={14}/>Edit</button>}
    {!r.archived&&<button className="a-btn2 !py-1.5" onClick={()=>toggle(r)}>{r.active?"Hide":"Show"}</button>}
    {!r.archived&&<><button className="a-btn2 !py-1.5" onClick={()=>move(r,-1)} aria-label="উপরে"><ArrowUp size={14}/></button><button className="a-btn2 !py-1.5" onClick={()=>move(r,1)} aria-label="নিচে"><ArrowDown size={14}/></button></>}
    {archive?(r.archived?<button className="a-btn2 !py-1.5" onClick={()=>arch(r,false)}><RotateCcw size={14}/>Restore</button>:<button className="a-btnd !py-1.5" onClick={()=>arch(r,true)}><Archive size={14}/>Archive</button>):<button className="a-btnd !py-1.5" onClick={()=>del(r)}><Trash2 size={14}/>Delete</button>}
    {extra?.(r)}</div></div>)}</div>:<div className="a-card p-8 text-center text-slate-400 text-sm">কিছু নেই।</div>}
  {edit&&<Modal title={edit.id?"Edit":addLabel} onClose={()=>setEdit(null)} wide>
   <div className="grid sm:grid-cols-2 gap-x-4">{fields.map(f=><div key={f.k} className={["textarea","lines","url"].includes(f.t)?"sm:col-span-2":""}><Fld label={f.l+(f.req?" *":"")} hint={f.hint}>
    {f.t==="textarea"||f.t==="lines"?<textarea rows={f.t==="lines"?4:3} className="a-in" placeholder={f.ph} value={v[f.k]} onChange={e=>setV({...v,[f.k]:e.target.value})}/>
    :f.t==="bool"?<button type="button" onClick={()=>setV({...v,[f.k]:!v[f.k]})} className={`px-4 py-2 rounded-xl text-sm font-semibold ${v[f.k]?"bg-emerald-500/20 text-emerald-300":"bg-[#1d2029] text-slate-400"}`}>{v[f.k]?"হ্যাঁ (ON)":"না (OFF)"}</button>
    :f.t==="select"?<select className="a-in a-sel" value={v[f.k]} onChange={e=>setV({...v,[f.k]:e.target.value})}>{f.opts!.map(([a,b])=><option key={a} value={a}>{b}</option>)}</select>
    :<input className="a-in" type={f.t==="number"?"number":f.t==="date"?"datetime-local":"text"} step="any" placeholder={f.ph} value={v[f.k]} onChange={e=>setV({...v,[f.k]:e.target.value})}/>}
    {f.t==="url"&&v[f.k]&&<Img2 src={v[f.k]} className="w-24 h-24 rounded-xl mt-2"/>}</Fld></div>)}</div>
   {err&&<p className="text-red-400 text-sm mb-3">{err}</p>}<div className="flex gap-3 justify-end"><button className="a-btn2" onClick={()=>setEdit(null)}>Cancel</button><button className="a-btn" disabled={busy} onClick={save}>{busy?<Loader2 className="animate-spin" size={16}/>:"Save"}</button></div></Modal>}
 </div>;}
