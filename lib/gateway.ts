// Profess0rPay অ্যাডাপ্টার — সব গেটওয়ে-সংক্রান্ত কোড এখানে আলাদা রাখা হয়েছে।
// ⚠️ গেটওয়ের অফিসিয়াল API ডকুমেন্ট আমি দেখতে পারিনি; নিচের ফিল্ডের নাম (পেমেন্ট আইডি, স্ট্যাটাস ইত্যাদি) অনুমানসাপেক্ষ
// এবং একাধিক সম্ভাব্য নাম পড়ার চেষ্টা করে। লাইভ ডকুমেন্টের সঙ্গে মিলিয়ে `pick*` ফাংশনগুলো নিশ্চিত করুন (docs/GATEWAY.md)।
import {createHmac,timingSafeEqual} from "crypto";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
export const gwBase=()=>(process.env.PROFESSORPAY_BASE_URL||"https://pay.coinshoaib.com").replace(/\/$/,"");
export const gwReady=()=>!!process.env.PROFESSORPAY_API_KEY;
const hdr=()=>({"Content-Type":"application/json",Authorization:"Bearer "+process.env.PROFESSORPAY_API_KEY});
export async function gwCall(path:string,body:any){
 const r=await fetch(gwBase()+path,{method:"POST",headers:hdr(),body:JSON.stringify(body),cache:"no-store"});
 const j:any=await r.json().catch(()=>({}));return {ok:r.ok,status:r.status,j};}
const d=(j:any)=>j?.data&&typeof j.data==="object"?j.data:j;
export const pickUrl=(j:any)=>String(d(j).payment_url||d(j).paymentUrl||d(j).checkout_url||d(j).url||d(j).link||"");
export const pickTxId=(j:any)=>String(d(j).transaction_id||d(j).transactionId||d(j).payment_id||d(j).paymentId||d(j).id||d(j).invoice_id||"");
export const pickRef=(j:any)=>String(d(j).order_id||d(j).orderId||d(j).reference||d(j).metadata?.order_id||"");
export const pickStatus=(j:any)=>String(d(j).status||d(j).payment_status||"").toLowerCase();
export const pickAmount=(j:any)=>Number(d(j).amount??d(j).total??NaN);
export const pickCurrency=(j:any)=>String(d(j).currency||"BDT").toUpperCase();
export const isPaid=(s:string)=>["success","succeeded","paid","completed","complete","verified"].includes(s);
export const isFailed=(s:string)=>["failed","cancelled","canceled","expired","refunded"].includes(s);
// HMAC যাচাই: কাঁচা বডির ওপর SHA-256, সময়-নিরাপদ তুলনা। হেডারের নাম ENV দিয়ে বদলানো যায়।
export function sigOk(raw:string,req:Request):boolean{
 const sec=process.env.PROFESSORPAY_WEBHOOK_SECRET||"";if(!sec)return false;
 const names=[process.env.PROFESSORPAY_SIGNATURE_HEADER||"x-signature","x-webhook-signature","x-professorpay-signature","x-signature-256"];
 let got="";for(const n of names){const v=req.headers.get(n);if(v){got=v;break;}}
 got=got.replace(/^sha256=/i,"").trim().toLowerCase();if(!got)return false;
 const exp=createHmac("sha256",sec).update(raw).digest("hex");
 try{const a=Buffer.from(got,"hex"),b=Buffer.from(exp,"hex");return a.length===b.length&&timingSafeEqual(a,b);}catch{return false;}}
// ভেরিফাই + অ্যামাউন্ট/কারেন্সি মিলিয়ে ঠিক একবার ওয়ালেটে জমা (idempotent)
export async function settle(a:any,oid:string,txRef:string):Promise<{state:"paid"|"pending"|"failed"|"mismatch"|"dup"|"error";msg?:string;uid?:string;amt?:number}>{
 const oref=a.db.doc(`orders/${oid}`);const os=await oref.get();if(!os.exists||!os.data().gateway)return {state:"error",msg:"order not found"};const o=os.data();
 if(o.status==="completed")return {state:"dup",uid:o.userId};
 const v=await gwCall("/api/verify-payment",{transaction_id:txRef||o.gatewayTx||"",payment_id:txRef||o.gatewayTx||"",order_id:oid});
 if(!v.ok)return {state:"error",msg:"verify failed "+v.status};
 const st=pickStatus(v.j);if(isFailed(st)){await oref.set({gatewayStatus:st,status:st==="refunded"?"cancelled":"rejected",updatedAt:FieldValue.serverTimestamp(),rejectReason:"গেটওয়ে স্ট্যাটাস: "+st},{merge:true});return {state:"failed"};}
 if(!isPaid(st))return {state:"pending"};
 const amt=pickAmount(v.j);if(!(amt>=0)||Math.round(amt*100)!==o.amountPoisha||pickCurrency(v.j)!=="BDT"){await oref.set({gatewayStatus:"mismatch",updatedAt:FieldValue.serverTimestamp()},{merge:true});return {state:"mismatch"};}
 const tid=pickTxId(v.j)||txRef;if(!tid)return {state:"error",msg:"no transaction id"};
 try{const res=await a.db.runTransaction(async(t:any)=>{
  const [os2,gs]=await Promise.all([t.get(oref),t.get(a.db.doc(`gatewayTx/${tid}`))]);const o2=os2.data();
  if(o2.status==="completed"||(gs.exists&&gs.data().orderId!==oid))return {dup:true};
  const bref=a.db.doc(`balances/${o2.userId}`);const bs=await t.get(bref);const bal=bs.data()||{};const av=bal.available||0;const m=o2.amountPoisha;
  t.set(a.db.doc(`gatewayTx/${tid}`),{orderId:oid,userId:o2.userId,amountPoisha:m,at:FieldValue.serverTimestamp()});
  t.set(bref,{available:av+m,totalDeposit:(bal.totalDeposit||0)+m,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  t.set(a.db.collection("walletTx").doc(),{userId:o2.userId,userName:o2.customerDetails?.name||"",type:"deposit",amountPoisha:m,prevPoisha:av,newPoisha:av+m,note:`অটো ডিপোজিট #${oid.slice(0,8).toUpperCase()}`,orderId:oid,gatewayTx:tid,createdAt:FieldValue.serverTimestamp()});
  t.update(oref,{status:"completed",gatewayTx:tid,gatewayStatus:"paid",completedAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp(),statusHistory:FieldValue.arrayUnion({status:"completed",at:Timestamp.now(),note:"Profess0rPay — যাচাই সম্পন্ন"})});
  t.set(a.db.doc("transactions/ord_"+oid),{txId:tid,orderId:oid,userId:o2.userId,userName:o2.customerDetails?.name||"",amountPoisha:m,method:"Profess0rPay",type:"Wallet Deposit",status:"completed",createdAt:FieldValue.serverTimestamp()},{merge:true});
  t.set(a.db.collection("notifications").doc(),{audience:o2.userId,title:"ডিপোজিট সফল ✅",body:`৳${m/100} আপনার ওয়ালেটে যোগ হয়েছে`,url:"/wallet",createdAt:FieldValue.serverTimestamp()});
  return {dup:false,uid:o2.userId,amt:m};});
  return res.dup?{state:"dup",uid:o.userId}:{state:"paid",uid:(res as any).uid,amt:(res as any).amt};
 }catch(e:any){return {state:"error",msg:String(e?.message||e).slice(0,100)};}}
