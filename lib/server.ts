import {initializeApp,getApps,cert} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import {getAuth} from "firebase-admin/auth";
import {getMessaging} from "firebase-admin/messaging";
// FIREBASE_SERVICE_ACCOUNT না থাকলে null — তখন শুধু সাধারণ ফিচার চলবে
export function getAdminSdk(){
 const raw=process.env.FIREBASE_SERVICE_ACCOUNT;if(!raw)return null;
 try{if(!getApps().length)initializeApp({credential:cert(JSON.parse(raw))});return {db:getFirestore(),auth:getAuth(),msg:getMessaging()};}catch{return null;}}
export async function verifyAdmin(req:Request){
 const a=getAdminSdk();if(!a)return {err:"সার্ভার সেটআপ করা নেই (FIREBASE_SERVICE_ACCOUNT)",status:503} as any;
 const tok=(req.headers.get("authorization")||"").replace("Bearer ","");
 try{const uid=(await a.auth.verifyIdToken(tok)).uid;const d=await a.db.doc(`admins/${uid}`).get();
  if(!d.exists)return {err:"অনুমতি নেই",status:403} as any;return {a,uid,admin:d.data()} as any;}catch{return {err:"লগইন প্রয়োজন",status:401} as any;}}
export async function verifyUser(req:Request){
 const a=getAdminSdk();if(!a)return {err:"সার্ভার সেটআপ করা নেই (FIREBASE_SERVICE_ACCOUNT)",status:503} as any;
 const tok=(req.headers.get("authorization")||"").replace("Bearer ","");
 try{const uid=(await a.auth.verifyIdToken(tok)).uid;return {a,uid} as any;}catch{return {err:"লগইন প্রয়োজন",status:401} as any;}}
// FCM পাঠানো: ডেটা-ওনলি মেসেজ + উচ্চ অগ্রাধিকার, যাতে ফোন লক থাকলেও পৌঁছায়। মৃত টোকেন মুছে ফেলা হয়।
export async function sendToTokens(a:any,toks:string[],p:{title:string;body:string;url?:string;icon?:string}){
 toks=[...new Set(toks)].filter(Boolean);if(!toks.length)return {sent:0,failed:0,total:0,errors:[] as string[]};
 let sent=0,failed=0;const bad:string[]=[];const errors:string[]=[];
 for(let i=0;i<toks.length;i+=500){const ch=toks.slice(i,i+500);
  try{const r=await a.msg.sendEachForMulticast({tokens:ch,data:{title:p.title,body:p.body,url:p.url||"/",icon:p.icon||""},android:{priority:"high",ttl:3600*1000},webpush:{headers:{Urgency:"high",TTL:"3600"}}});
   sent+=r.successCount;failed+=r.failureCount;
   r.responses.forEach((x:any,j:number)=>{if(!x.success){const c=String(x.error?.code||"");errors.push(c);if(c.includes("registration-token-not-registered")||c.includes("invalid-registration-token")||c.includes("invalid-argument"))bad.push(ch[j]);}});
  }catch(e:any){failed+=ch.length;errors.push(String(e?.code||e?.message||e).slice(0,120));}}
 await Promise.all(bad.map(t=>a.db.doc(`pushTokens/${t}`).delete().catch(()=>{})));
 return {sent,failed,total:toks.length,errors:[...new Set(errors)]};}
// নির্দিষ্ট ইউজারদের (বা সবার) কাছে পুশ — যারা প্রোফাইলে নোটিফিকেশন বন্ধ করেছে তাদের বাদ
export async function pushToUsers(a:any,uids:string[]|null,p:{title:string;body:string;url?:string;icon?:string}){
 try{const snap=await a.db.collection("pushTokens").where("enabled","==",true).get();
  let rows=snap.docs.map((d:any)=>({t:d.id,uid:d.data().uid}));if(uids)rows=rows.filter((x:any)=>uids.includes(x.uid));
  const real=[...new Set(rows.map((x:any)=>x.uid).filter((u:string)=>u&&u!=="guest"))] as string[];const off=new Set<string>();
  for(let i=0;i<real.length;i+=100){const ds=await a.db.getAll(...real.slice(i,i+100).map((u:string)=>a.db.doc(`users/${u}`)));ds.forEach((d:any)=>{if(d.exists&&d.data().notificationEnabled===false)off.add(d.id);});}
  rows=rows.filter((x:any)=>!off.has(x.uid));return await sendToTokens(a,rows.map((x:any)=>x.t),p);}
 catch(e:any){return {sent:0,failed:0,total:0,errors:[String(e?.message||e).slice(0,120)]};}}
// অ্যাডমিনদের ডিভাইসে পুশ (অ্যাডমিন ডকে active!==false হলে)
export async function pushToAdmins(a:any,p:{title:string;body:string;url:string}){
 try{const ad=await a.db.collection("admins").get();const ids=ad.docs.filter((d:any)=>d.data().active!==false).map((d:any)=>d.id);
  if(!ids.length)return 0;return (await pushToUsers(a,ids,p)).sent;}catch{return 0;}}
export const ORDER_LABEL=(o:any)=>({buy:"ডলার কেনার অর্ডার",sell:"ডলার বিক্রির অনুরোধ",deposit:"ডিপোজিট অনুরোধ",withdraw:"উইথড্র অনুরোধ"} as any)[o.group||o.orderType]||"নতুন অর্ডার";
