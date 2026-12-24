import {collection,doc,writeBatch,serverTimestamp,Timestamp} from "firebase/firestore";
import {db,auth} from "./firebase";
async function compress(f:File):Promise<File>{try{if(f.size<600*1024)return f;const bm=await createImageBitmap(f);const k=Math.min(1,1600/Math.max(bm.width,bm.height));const c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d")!.drawImage(bm,0,0,c.width,c.height);
 const b:Blob|null=await new Promise(r=>c.toBlob(r,"image/jpeg",0.82));return b&&b.size<f.size?new File([b],"proof.jpg",{type:"image/jpeg"}):f;}catch{return f;}}
export async function uploadProof(file:File,onProgress?:(n:number)=>void):Promise<string>{
 const f=await compress(file);const fd=new FormData();fd.append("file",f);const t=await auth.currentUser?.getIdToken();
 return new Promise((res,rej)=>{const x=new XMLHttpRequest();x.open("POST","/api/upload");if(t)x.setRequestHeader("Authorization","Bearer "+t);
  x.upload.onprogress=e=>{if(e.lengthComputable&&onProgress)onProgress(Math.round(e.loaded/e.total*100));};
  x.onload=()=>{let j:any={};try{j=JSON.parse(x.responseText);}catch{}if(x.status<300&&j.url)res(j.url);else rej(new Error(j.error||"ছবি আপলোড হয়নি। আবার চেষ্টা করুন।"));};
  x.onerror=()=>rej(new Error("ইন্টারনেট সমস্যা — ছবি আপলোড হয়নি।"));x.send(fd);});}
export async function placeOrder(uid:string,pmId:string,tx:string,data:any):Promise<string>{
 const ref=doc(collection(db,"orders"));const txKey=`${pmId}_${tx.trim().toUpperCase().replace(/\s+/g,"")}`;
 const b=writeBatch(db);
 b.set(doc(db,"txIds",txKey),{orderId:ref.id,userId:uid,createdAt:serverTimestamp()});
 b.set(ref,{...data,userId:uid,txKey,transactionId:tx.trim(),status:"pending",statusHistory:[{status:"pending",at:Timestamp.now()}],createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
 await b.commit();
 notifyAdmins(ref.id);return ref.id;}
export async function notifyAdmins(id:string){try{const t=await auth.currentUser?.getIdToken();await fetch("/api/order-created",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({orderId:id})});}catch{}}
export const orderErr=(e:any)=>e?.code==="permission-denied"?"অর্ডার জমা হয়নি। এই ট্রানজেকশন আইডি আগে ব্যবহার হয়ে থাকতে পারে, অথবা Firestore Rules এখনো Publish করা হয়নি।":(e?.message||"ত্রুটি হয়েছে।");
