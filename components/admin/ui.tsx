"use client";
import {createContext,useContext,useState,useRef,ReactNode} from "react";
import {X,Loader2,CheckCircle2,AlertCircle} from "lucide-react";
import {SLABEL,S} from "@/lib/admin/util";
const FB=createContext<any>(null);
export const useFeedback=()=>useContext(FB);
export function FeedbackProvider({children}:{children:ReactNode}){
 const [toast,setToast]=useState<any>(null);const [dlg,setDlg]=useState<any>(null);const res=useRef<any>(null);
 const t=(m:string,type="ok")=>{setToast({m,type});setTimeout(()=>setToast(null),3500);};
 const confirm=(msg:string,okLabel="নিশ্চিত করুন")=>new Promise<boolean>(r=>{res.current=r;setDlg({msg,okLabel});});
 const close=(v:boolean)=>{setDlg(null);res.current?.(v);};
 return <FB.Provider value={{toast:t,confirm}}>{children}
  {toast&&<div className={`fixed top-4 right-4 z-[80] max-w-xs rounded-xl px-4 py-3 text-sm shadow-xl flex gap-2 items-start ${toast.type==="err"?"bg-red-500 text-white":"bg-emerald-500 text-black"}`}>{toast.type==="err"?<AlertCircle size={18}/>:<CheckCircle2 size={18}/>}<span>{toast.m}</span></div>}
  {dlg&&<div className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-4"><div className="a-card p-5 max-w-sm w-full"><p className="text-slate-100 whitespace-pre-line">{dlg.msg}</p>
   <div className="flex gap-3 mt-5 justify-end"><button className="a-btn2" onClick={()=>close(false)}>Cancel</button><button className="a-btn" onClick={()=>close(true)}>{dlg.okLabel}</button></div></div></div>}</FB.Provider>;}
export function Modal({title,onClose,children,wide}:{title:string;onClose:()=>void;children:ReactNode;wide?:boolean}){
 return <div className="fixed inset-0 z-[70] bg-black/70 flex items-start sm:items-center justify-center p-3 overflow-y-auto" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <div className={`a-card w-full ${wide?"max-w-3xl":"max-w-xl"} my-6`}><div className="flex items-center justify-between p-4 border-b border-[#232630]"><b className="text-slate-100">{title}</b><button onClick={onClose} className="text-slate-400" aria-label="বন্ধ"><X size={20}/></button></div><div className="p-4">{children}</div></div></div>;}
export const Spinner=()=><div className="flex justify-center py-16 text-amber-400"><Loader2 className="animate-spin"/></div>;
export const Fld=({label,hint,children}:{label:string;hint?:string;children:ReactNode})=><label className="block mb-3"><span className="text-xs text-slate-400">{label}</span><div className="mt-1">{children}</div>{hint&&<span className="text-[11px] text-slate-500">{hint}</span>}</label>;
const SC:any={pending:"bg-amber-500/15 text-amber-300",processing:"bg-sky-500/15 text-sky-300",completed:"bg-emerald-500/15 text-emerald-300",rejected:"bg-red-500/15 text-red-300",need_info:"bg-purple-500/15 text-purple-300",reversed:"bg-slate-500/20 text-slate-300"};
export const SBadge=({s}:{s:string})=><span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${SC[s]||"bg-slate-500/20 text-slate-300"}`}>{SLABEL[s]||S(s)}</span>;
export const PageHead=({title,sub,children}:{title:string;sub?:string;children?:ReactNode})=><div className="flex flex-wrap items-end justify-between gap-3 mb-5"><div><h1 className="text-2xl font-bold text-white">{title}</h1>{sub&&<p className="text-sm text-slate-400 mt-0.5">{sub}</p>}</div><div className="flex gap-2 flex-wrap">{children}</div></div>;
export const Tabs=({tabs,v,set}:{tabs:[string,string][];v:string;set:(k:string)=>void})=><div className="flex gap-2 overflow-x-auto mb-4">{tabs.map(([k,l])=><button key={k} onClick={()=>set(k)} className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold ${v===k?"bg-amber-400 text-black":"bg-[#14161c] border border-[#232630] text-slate-300"}`}>{l}</button>)}</div>;
export const Stat=({label,value,sub,dark,Icon}:{label:string;value:any;sub?:string;dark?:boolean;Icon?:any})=><div className={`rounded-2xl p-4 border ${dark?"bg-gradient-to-br from-amber-400 to-orange-500 text-black border-transparent":"a-card"}`}>
 <div className="flex justify-between items-start"><span className={`text-xs ${dark?"text-black/70":"text-slate-400"}`}>{label}</span>{Icon&&<Icon size={18} className={dark?"text-black/70":"text-amber-400"}/>}</div><p className={`text-2xl font-bold mt-2 ${dark?"":"text-white"}`}>{value}</p>{sub&&<p className={`text-[11px] mt-1 ${dark?"text-black/60":"text-slate-500"}`}>{sub}</p>}</div>;
export function Img2({src,className=""}:{src?:string;className?:string}){const [b,setB]=useState(false);
 return !src||b?<div className={`bg-[#1d2029] text-slate-500 flex items-center justify-center text-xs ${className}`}>No img</div>:<img src={src} alt="" onError={()=>setB(true)} className={`object-cover ${className}`}/>;}
export function LineChart({labels,series,h=200}:{labels:string[];series:{name:string;color:string;data:number[]}[];h?:number}){
 const W=640,H=h,L=34,R=10,T=10,B=24;const max=Math.max(1,...series.flatMap(s=>s.data));const n=Math.max(1,labels.length-1);
 const X=(i:number)=>L+(i*(W-L-R))/n,Y=(v:number)=>T+(H-T-B)*(1-v/max);const step=Math.max(1,Math.ceil(labels.length/7));
 return <div><svg viewBox={`0 0 ${W} ${H}`} className="w-full">{[0,.25,.5,.75,1].map(f=><g key={f}><line x1={L} x2={W-R} y1={Y(max*f)} y2={Y(max*f)} stroke="#232630"/><text x={L-4} y={Y(max*f)+3} fontSize="9" fill="#64748b" textAnchor="end">{Math.round(max*f)>=1000?Math.round(max*f/1000)+"k":Math.round(max*f)}</text></g>)}
  {series.map((s,si)=>{const pts=s.data.map((v,i)=>`${X(i)},${Y(v)}`).join(" ");return <g key={si}>{si===0&&<polygon points={`${X(0)},${Y(0)} ${pts} ${X(s.data.length-1)},${Y(0)}`} fill={s.color} opacity=".14"/>}<polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinejoin="round"/></g>;})}
  {labels.map((l,i)=>i%step===0&&<text key={i} x={X(i)} y={H-6} fontSize="9" fill="#64748b" textAnchor="middle">{l}</text>)}</svg>
  {series.length>1&&<div className="flex gap-4 text-xs text-slate-400 justify-center">{series.map(s=><span key={s.name}><i className="inline-block w-2.5 h-2.5 rounded-full mr-1" style={{background:s.color}}/>{s.name}</span>)}</div>}</div>;}
export function BarChart({labels,data,color="#fbbf24",h=200}:{labels:string[];data:number[];color?:string;h?:number}){
 const W=640,H=h,L=34,B=24,T=10;const max=Math.max(1,...data);const bw=(W-L-10)/Math.max(1,data.length);
 return <svg viewBox={`0 0 ${W} ${H}`} className="w-full">{[0,.5,1].map(f=><line key={f} x1={L} x2={W-10} y1={T+(H-T-B)*(1-f)} y2={T+(H-T-B)*(1-f)} stroke="#232630"/>)}
  {data.map((v,i)=>{const bh=(H-T-B)*v/max;return <g key={i}><rect x={L+i*bw+bw*.18} y={H-B-bh} width={bw*.64} height={bh} rx="4" fill={color}/><text x={L+i*bw+bw/2} y={H-8} fontSize="9" fill="#64748b" textAnchor="middle">{labels[i]}</text></g>;})}</svg>;}
export function Donut({parts}:{parts:{label:string;value:number;color:string}[]}){
 const tot=parts.reduce((a,b)=>a+b.value,0)||1;let acc=0;const r=52,c=2*Math.PI*r;
 return <div className="flex items-center gap-5 flex-wrap justify-center"><svg viewBox="0 0 140 140" width="150"><g transform="rotate(-90 70 70)"><circle cx="70" cy="70" r={r} fill="none" stroke="#232630" strokeWidth="18"/>
  {parts.map((p,i)=>{const len=c*p.value/tot;const el=<circle key={i} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="18" strokeDasharray={`${len} ${c-len}`} strokeDashoffset={-acc}/>;acc+=len;return el;})}</g>
  <text x="70" y="74" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700">{parts.reduce((a,b)=>a+b.value,0)}</text></svg>
  <div className="text-sm space-y-1.5">{parts.map(p=><div key={p.label} className="flex items-center gap-2 text-slate-300"><i className="w-2.5 h-2.5 rounded-full" style={{background:p.color}}/>{p.label}<b className="text-white ml-1">{p.value}</b></div>)}</div></div>;}
