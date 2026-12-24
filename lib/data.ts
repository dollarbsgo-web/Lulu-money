"use client";
import {useEffect,useState} from "react";
import {collection,doc,getDoc,onSnapshot,query,where} from "firebase/firestore";
import {db} from "./firebase";
import {DEF,DEF_PM,FB,APP} from "./cats";
export function useCol(name:string):any[]|null{
 const [d,setD]=useState<any[]|null>(null);
 useEffect(()=>onSnapshot(query(collection(db,name),where("active","==",true)),
  s=>setD(s.docs.map(x=>({id:x.id,...x.data()})).filter((x:any)=>{const n=Date.now();return !(x.startAt?.seconds&&x.startAt.seconds*1000>n)&&!(x.endAt?.seconds&&x.endAt.seconds*1000<n)&&!(x.expiresAt?.seconds&&x.expiresAt.seconds*1000<n);}).sort((a:any,b:any)=>(a.sortOrder??0)-(b.sortOrder??0))),()=>setD([])),[name]);
 return d;}
export function useDocData(col:string,id:string):any{
 const [d,setD]=useState<any>(undefined);
 useEffect(()=>{if(!id)return;getDoc(doc(db,col,id)).then(s=>setD(s.exists()?{id:s.id,...s.data()}:null)).catch(()=>setD(null));},[col,id]);
 return d;}
export function useSettings():any{
 const [s,setS]=useState<any>({...DEF,facebook:FB,appUrl:APP});
 useEffect(()=>onSnapshot(doc(db,"siteSettings","main"),x=>setS({...DEF,...(x.data()||{}),facebook:FB,appUrl:APP}),()=>{}),[]);
 return s;}
export const isBank=(m:any)=>!!m&&(m.type==="bank"||/bank/i.test(String(m.id||"")+String(m.name||"")));
// নম্বর/ব্যাংক তথ্য খালি থাকলে ইউজারকে মেথড দেখানো হয় না
export const methodReady=(m:any,dir:string)=>dir==="out"?true:isBank(m)?!!(m.accountNumber&&m.accountName&&(m.bankName||m.name)):!!String(m.accountNumber||"").trim();
export function usePayMethods(dir:"in"|"out"="in"):any[]|null{const d=useCol("paymentMethods");if(d===null)return null;const l=d.length?d:DEF_PM;return l.filter((m:any)=>(!m.direction||m.direction==="both"||m.direction===dir)&&methodReady(m,dir));}
export function useFlag(k:string):boolean{const s=useSettings();return !!s[k];}
export function useBalance(uid?:string):any{
 const [b,setB]=useState<any>(null);
 useEffect(()=>{if(!uid){setB(null);return;}return onSnapshot(doc(db,"balances",uid),x=>setB(x.data()||{}),()=>setB({}));},[uid]);
 return b;}
export function useNotifs(uid?:string):any[]|null{
 const [n,setN]=useState<any[]|null>(null);
 useEffect(()=>onSnapshot(query(collection(db,"notifications"),where("audience","in",uid?["all",uid]:["all"])),
  s=>setN(s.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,b:any)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0))),()=>setN([])),[uid]);
 return n;}
export function useMyOrders(uid?:string):any[]|null{
 const [o,setO]=useState<any[]|null>(null);
 useEffect(()=>{if(!uid){setO(null);return;}return onSnapshot(query(collection(db,"orders"),where("userId","==",uid)),s=>setO(s.docs.map(d=>({id:d.id,...d.data()})).sort((a:any,b:any)=>(b.createdAt?.seconds||9e9)-(a.createdAt?.seconds||9e9))),()=>setO([]));},[uid]);
 return o;}
