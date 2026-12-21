import {initializeApp,getApps,cert} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import {getAuth} from "firebase-admin/auth";
import {getMessaging} from "firebase-admin/messaging";
// FIREBASE_SERVICE_ACCOUNT না থাকলে null — তখন শুধু সাধারণ ফিচার চলবে
export function getAdminSdk(){
 const raw0=process.env.FIREBASE_SERVICE_ACCOUNT;if(!raw0)return null;
 try{
  let raw=raw0.trim();
  if(!raw.startsWith("{"))raw=Buffer.from(raw,"base64").toString("utf8"); // base64-encoded JSON also accepted
  const j=JSON.parse(raw);
  const sa={projectId:j.projectId||j.project_id,clientEmail:j.clientEmail||j.client_email,
   privateKey:String(j.privateKey||j.private_key||"").replace(/\\n/g,"\n")};
  if(!sa.projectId||!sa.clientEmail||!sa.privateKey)throw new Error("service account fields missing");
  if(!getApps().length)initializeApp({credential:cert(sa)});
  return {db:getFirestore(),auth:getAuth(),msg:getMessaging()};
 }catch(e:any){console.error("FIREBASE_SERVICE_ACCOUNT parse/init failed:",e?.message||e);return null;}}
export async function verifyAdmin(req:Request){
 const a=getAdminSdk();if(!a)return {err:"সার্ভার সেটআপ করা নেই (FIREBASE_SERVICE_ACCOUNT)",status:503} as any;
 const tok=(req.headers.get("authorization")||"").replace("Bearer ","");
 try{const uid=(await a.auth.verifyIdToken(tok)).uid;const d=await a.db.doc(`admins/${uid}`).get();
  if(!d.exists)return {err:"অনুমতি নেই",status:403} as any;return {a,uid,admin:d.data()} as any;}catch{return {err:"লগইন প্রয়োজন",status:401} as any;}}
export async function verifyUser(req:Request){
 const a=getAdminSdk();if(!a)return {err:"সার্ভার সেটআপ করা নেই (FIREBASE_SERVICE_ACCOUNT)",status:503} as any;
 const tok=(req.headers.get("authorization")||"").replace("Bearer ","");
 try{const uid=(await a.auth.verifyIdToken(tok)).uid;return {a,uid} as any;}catch{return {err:"লগইন প্রয়োজন",status:401} as any;}}
// অ্যাডমিনদের ডিভাইসে পুশ (শুধু যারা প্যানেলে নোটিফিকেশন চালু করেছে)
export async function pushToAdmins(a:any,p:{title:string;body:string;url:string}){
 try{const ad=await a.db.collection("admins").get();const ids=new Set(ad.docs.filter((d:any)=>d.data().active!==false).map((d:any)=>d.id));
  const snap=await a.db.collection("pushTokens").where("enabled","==",true).get();
  const toks=snap.docs.filter((d:any)=>ids.has(d.data().uid)).map((d:any)=>d.id);if(!toks.length)return 0;
  const r=await a.msg.sendEachForMulticast({tokens:toks.slice(0,500),data:{title:p.title,body:p.body,url:p.url,icon:""}});
  const bad:string[]=[];r.responses.forEach((x:any,i:number)=>{if(!x.success&&String(x.error?.code).includes("registration-token-not-registered"))bad.push(toks[i]);});
  await Promise.all(bad.map(t=>a.db.doc(`pushTokens/${t}`).delete().catch(()=>{})));return r.successCount;}catch{return 0;}}
export const ORDER_LABEL=(o:any)=>({buy:"ডলার কেনার অর্ডার",sell:"ডলার বিক্রির অনুরোধ",deposit:"ডিপোজিট অনুরোধ",withdraw:"উইথড্র অনুরোধ"} as any)[o.group||o.orderType]||"নতুন অর্ডার";
