"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {collection,onSnapshot,query,where} from "firebase/firestore";
import {Gift,Check,Loader2} from "lucide-react";
import {db,auth} from "@/lib/firebase";import {useAuth} from "@/lib/auth";import {Img,S} from "@/lib/ui";import {useToast} from "./Toast";
export function useCollected(uid?:string){const [m,setM]=useState<Set<string>>(new Set());
 useEffect(()=>{if(!uid){setM(new Set());return;}return onSnapshot(query(collection(db,"userCoupons"),where("userId","==",uid)),s=>setM(new Set(s.docs.map(d=>String(d.data().offerId)))),()=>{});},[uid]);return m;}
export default function OfferCard({o,w="w-72"}:{o:any;w?:string}){const {user}=useAuth();const got=useCollected(user?.uid);const {toast}=useToast();const [b,setB]=useState(false);
 const has=got.has(o.id);const exp=o.expiresAt?.seconds&&o.expiresAt.seconds*1000<Date.now();
 const collect=async()=>{if(!user){location.href="/login?next=/offers";return;}setB(true);try{const t=await auth.currentUser?.getIdToken();const r=await fetch("/api/offers/collect",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({offerId:o.id})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"ব্যর্থ");toast("অফার সংগ্রহ হয়েছে 🎉");}catch(e:any){toast(e.message,"err");}finally{setB(false);}};
 return <div className={`card overflow-hidden shrink-0 snap-start ${w}`}>{o.imageUrl?<Img src={S(o.imageUrl)} alt={S(o.title)} className="w-full aspect-[16/7]"/>:<div className="aspect-[16/7] bg-gradient-to-br from-violet to-primary flex items-center justify-center text-white"><Gift size={36}/></div>}
  <div className="p-3"><span className="pill bg-violet/10 text-violet">{o.discountType==="percent"?`${S(o.discountValue)}% ছাড়`:o.discountValue?`৳${S(o.discountValue)} ছাড়`:"অফার"}</span><b className="text-navy block truncate mt-1.5">{S(o.title)}</b><p className="text-xs text-slate-500 line-clamp-2 min-h-[2rem]">{S(o.description)}</p>
   {exp?<p className="mt-2 text-center text-sm text-slate-400 bg-slate-100 rounded-xl py-2">মেয়াদ শেষ</p>:has?<p className="mt-2 text-center text-sm font-semibold text-green-600 bg-green-50 rounded-xl py-2 flex items-center justify-center gap-1"><Check size={16}/>Collected</p>:<button className="btn !py-2 mt-2" disabled={b} onClick={collect}>{b?<Loader2 className="animate-spin" size={16}/>:"Collect"}</button>}</div></div>;}

export function useMyCouponList(uid?:string){const [l,setL]=useState<any[]>([]);
 useEffect(()=>{if(!uid){setL([]);return;}return onSnapshot(query(collection(db,"userCoupons"),where("userId","==",uid)),s=>setL(s.docs.map(d=>({id:d.id,...d.data()}))),()=>{});},[uid]);return l;}
