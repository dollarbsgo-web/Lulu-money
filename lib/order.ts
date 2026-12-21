import {collection,doc,writeBatch,serverTimestamp,Timestamp} from "firebase/firestore";
import {db,auth} from "./firebase";
export async function uploadProof(file:File):Promise<string>{
 const fd=new FormData();fd.append("file",file);
 const t=await auth.currentUser?.getIdToken();const r=await fetch("/api/upload",{method:"POST",body:fd,headers:t?{Authorization:"Bearer "+t}:{}});const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.url)throw new Error(j.error||"ছবি আপলোড হয়নি। আবার চেষ্টা করুন।");return j.url;}
export async function placeOrder(uid:string,pmId:string,tx:string,data:any):Promise<string>{
 const ref=doc(collection(db,"orders"));const txKey=`${pmId}_${tx.trim().toUpperCase().replace(/\s+/g,"")}`;
 const b=writeBatch(db);
 b.set(doc(db,"txIds",txKey),{orderId:ref.id,userId:uid,createdAt:serverTimestamp()});
 b.set(ref,{...data,userId:uid,txKey,transactionId:tx.trim(),status:"pending",statusHistory:[{status:"pending",at:Timestamp.now()}],createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
 await b.commit();
 notifyAdmins(ref.id);return ref.id;}
export async function notifyAdmins(id:string){try{const t=await auth.currentUser?.getIdToken();await fetch("/api/order-created",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({orderId:id})});}catch{}}
export const orderErr=(e:any)=>e?.code==="permission-denied"?"অর্ডার জমা হয়নি। এই ট্রানজেকশন আইডি আগে ব্যবহার হয়ে থাকতে পারে, অথবা Firestore Rules এখনো Publish করা হয়নি।":(e?.message||"ত্রুটি হয়েছে।");
