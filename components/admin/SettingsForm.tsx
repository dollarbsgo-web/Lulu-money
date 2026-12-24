"use client";
import {useEffect,useState} from "react";
import {doc,setDoc,serverTimestamp} from "firebase/firestore";
import {Loader2} from "lucide-react";
import {db} from "@/lib/firebase";import {useData} from "@/lib/admin/data";import {useAdmin} from "@/lib/admin/ctx";import {logAct,S} from "@/lib/admin/util";
import {Fld,Img2,useFeedback} from "./ui";
export type SF={k:string;l:string;t:"text"|"url"|"textarea"|"number"|"pairs"|"bool";hint?:string;ph?:string;def?:boolean};
export default function SettingsForm({fields,title}:{fields:SF[];title:string}){
 const d=useData();const adm=useAdmin();const fb=useFeedback();const [v,setV]=useState<any>(null);const [b,setB]=useState(false);const [e,setE]=useState("");
 useEffect(()=>{if(v===null&&d.ready){const o:any={};fields.forEach(f=>{const x=d.settings[f.k];o[f.k]=f.t==="bool"?(x===undefined&&f.def!==undefined?f.def:!!x):f.t==="pairs"?(Array.isArray(x)?x.map((p:any)=>`${p.name||""}|${p.url||""}`).join("\n"):""):(x??"");});setV(o);}},[d.ready,d.settings]);
 if(!v)return null;
 const save=async()=>{setE("");const o:any={};
  for(const f of fields){const x=v[f.k];
   if(f.t==="url"){const u=String(x).trim();if(u&&!/^https:\/\//i.test(u))return setE(`${f.l}: https:// দিয়ে শুরু হওয়া লিংক দিন`);o[f.k]=u;}
   else if(f.t==="bool"){o[f.k]=!!x;}else if(f.t==="number"){o[f.k]=x===""?null:Number(x);}
   else if(f.t==="pairs"){const arr=[];for(const line of String(x).split("\n").map(s=>s.trim()).filter(Boolean)){const [n,...r]=line.split("|");const u=r.join("|").trim();if(!/^https:\/\//i.test(u))return setE(`"${line}" — ফরম্যাট: নাম|https://লিংক`);arr.push({name:n.trim(),url:u});}o[f.k]=arr;}
   else o[f.k]=String(x).trim();}
  setB(true);try{await setDoc(doc(db,"siteSettings","main"),{...o,updatedAt:serverTimestamp()},{merge:true});await logAct(adm,"settings_update",title,Object.keys(o));fb.toast("সেভ হয়েছে");}
  catch(er:any){setE(er.code==="permission-denied"?"অনুমতি নেই":er.message);}finally{setB(false);}};
 return <div className="a-card p-4 mb-4"><b className="text-navy">{title}</b><div className="grid sm:grid-cols-2 gap-x-4 mt-3">{fields.map(f=><div key={f.k} className={f.t==="textarea"||f.t==="pairs"?"sm:col-span-2":""}><Fld label={f.l} hint={f.hint}>
  {f.t==="bool"?<button type="button" onClick={()=>setV({...v,[f.k]:!v[f.k]})} className={`px-4 py-2 rounded-xl text-sm font-semibold ${v[f.k]?"bg-emerald-100 text-emerald-700":"bg-slate-200 text-slate-600"}`}>{v[f.k]?"চালু (ON)":"বন্ধ (OFF)"}</button>:f.t==="textarea"||f.t==="pairs"?<textarea rows={3} className="a-in" placeholder={f.ph} value={v[f.k]} onChange={x=>setV({...v,[f.k]:x.target.value})}/>:<input className="a-in" type={f.t==="number"?"number":"text"} placeholder={f.ph} value={v[f.k]} onChange={x=>setV({...v,[f.k]:x.target.value})}/>}
  {f.t==="url"&&v[f.k]&&<Img2 src={S(v[f.k])} className="w-20 h-20 rounded-xl mt-2"/>}</Fld></div>)}</div>
  {e&&<p className="text-red-600 text-sm mb-2">{e}</p>}<button className="a-btn" disabled={b} onClick={save}>{b?<Loader2 className="animate-spin" size={16}/>:"Save"}</button></div>;}
