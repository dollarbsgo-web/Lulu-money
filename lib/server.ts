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
