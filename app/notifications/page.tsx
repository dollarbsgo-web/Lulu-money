"use client";
import {useEffect,useState} from "react";
import {BellRing} from "lucide-react";
import {useNotifs} from "@/lib/data";import {Shell,Loading,Empty,S} from "@/lib/ui";import {useAuth} from "@/lib/auth";import NotifToggle from "@/components/NotifToggle";
export default function P(){const {user,profile}=useAuth();const n=useNotifs(user?.uid);const [perm,setPerm]=useState("default");const [m,setM]=useState("");
 useEffect(()=>{try{setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}catch{}},[]);
 const rd:Set<string>=(()=>{try{return new Set(JSON.parse(localStorage.getItem("nread")||"[]"));}catch{return new Set();}})();
 const [seen]=useState(rd);
 useEffect(()=>{if(!n||!n.length)return;try{const all=new Set<string>([...JSON.parse(localStorage.getItem("nread")||"[]"),...n.map((x:any)=>x.id)]);localStorage.setItem("nread",JSON.stringify([...all].slice(-300)));window.dispatchEvent(new Event("nd-change"));}catch{}},[n]);
 const on=async()=>{setM("");try{await enablePush(user?.uid||"guest");setPerm("granted");window.dispatchEvent(new Event("nd-change"));}catch(e:any){setM(e.message);setPerm(typeof Notification==="undefined"?"unsupported":Notification.permission);}};
 const off=async()=>{if(user)await disablePush(user.uid);};
 return <Shell back title="নোটিফিকেশন">
  <NotifToggle/>
  <div className="mt-4 grid gap-3">{n===null?<Loading/>:n.length?n.map((x:any)=><div key={x.id} className={`card p-4 ${seen.has(x.id)?"":"border-l-4 border-l-primary"}`}><b className="text-navy">{S(x.title)}</b><p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{S(x.body)}</p><p className="text-[11px] text-slate-400 mt-2">{x.createdAt?.seconds?new Date(x.createdAt.seconds*1000).toLocaleString():""}</p></div>):<Empty text="কোনো নোটিফিকেশন নেই।"/>}</div></Shell>;}
