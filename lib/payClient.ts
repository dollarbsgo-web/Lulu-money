"use client";
import {auth} from "./firebase";
// Starts Lulu Money auto checkout; server recomputes the amount. Redirects to gateway on success.
export async function startAutoPayment(payload:any):Promise<never>{
 const t=await auth.currentUser?.getIdToken();
 const idem=(globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random()).replace(/[^a-zA-Z0-9]/g,"").slice(0,32);
 const r=await fetch("/api/pay/checkout",{method:"POST",
  headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},
  body:JSON.stringify({...payload,idem})});
 const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.checkoutUrl)throw new Error(j.error||"পেমেন্ট শুরু হয়নি। আবার চেষ্টা করুন।");
 window.location.href=j.checkoutUrl;
 return new Promise<never>(()=>{});}
export async function verifyAutoPayment(orderId:string){
 const t=await auth.currentUser?.getIdToken();
 const r=await fetch("/api/pay/verify",{method:"POST",
  headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},
  body:JSON.stringify({orderId})});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error||"যাচাই হয়নি");
 return j;}
