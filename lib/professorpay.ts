import crypto from "crypto";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
import {pushToAdmins,ORDER_LABEL} from "./server";
// Profess0rPay (Lulu Money) — server-side only. Secrets come from env, never code/client.
export const ppBase=()=>(process.env.PROFESSORPAY_BASE_URL||"https://pay.coinshoaib.com").replace(/\/+$/,"");
export const ppConfigured=()=>!!process.env.PROFESSORPAY_API_KEY;
const headers=()=>({"Content-Type":"application/json",Authorization:"Bearer "+process.env.PROFESSORPAY_API_KEY});
async function ppFetch(path:string,body:any){
 const r=await fetch(ppBase()+path,{method:"POST",headers:headers(),body:JSON.stringify(body),cache:"no-store"});
 const j=await r.json().catch(()=>({}));return {ok:r.ok,status:r.status,j};}
export async function ppCheckout(p:{amountPoisha:number;name:string;email:string;orderId:string;kind:string;origin:string}){
 const {ok,status,j}=await ppFetch("/api/checkout-v2",{amount:p.amountPoisha/100,currency:"BDT",
  customer_name:p.name||"Customer",customer_email:p.email,
  metadata:{order_id:p.orderId,kind:p.kind,brand:"Lulu Money"},
  success_url:`${p.origin}/pay/return?order=${p.orderId}&result=success`,
  cancel_url:`${p.origin}/pay/return?order=${p.orderId}&result=cancel`,
  webhook_url:`${p.origin}/api/pay/webhook`});
 const d=j?.data||j||{};
 const url=d.checkout_url||d.checkoutUrl||d.url||"";
 if(!ok||!url){console.error("Profess0rPay checkout failed",status,JSON.stringify(j).slice(0,500));
  const em=d.message||d.error||j?.message||j?.error;
  throw new Error((typeof em==="string"?em:em?JSON.stringify(em).slice(0,300):"")||`পেমেন্ট গেটওয়ে চালু হয়নি (${status})। একটু পরে আবার চেষ্টা করুন।`);}
 return {checkoutUrl:String(url),invoiceId:String(d.invoice_id||d.invoiceId||""),transactionId:String(d.transaction_id||d.transactionId||"")};}
const PAID=["paid","completed","complete","success","successful","verified","approved"];
export const isPaidStatus=(s:any)=>PAID.includes(String(s||"").trim().toLowerCase());
export async function ppVerify(invoiceId:string,transactionId:string){
 const {ok,j}=await ppFetch("/api/verify-payment",{invoice_id:invoiceId,transaction_id:transactionId});
 const d=j?.data||j||{};
 const status=d.status||d.payment_status||d.state||"";
 const amt=d.amount??d.paid_amount??d.total;
 return {ok,paid:isPaidStatus(status)||d.verified===true||d.paid===true,status:String(status||""),
  amountPoisha:amt==null?null:Math.round(Number(amt)*100),
  invoiceId:String(d.invoice_id||d.invoiceId||invoiceId||""),transactionId:String(d.transaction_id||d.transactionId||transactionId||"")};}
// HMAC webhook check: signature over "<timestamp>.<rawBody>" (also accepts rawBody-only), hex or base64.
export function ppWebhookValid(req:Request,raw:string){
 const secret=process.env.PROFESSORPAY_WEBHOOK_SECRET;if(!secret)return false;
 const ts=req.headers.get("x-pp-timestamp")||"";
 const sig=(req.headers.get("x-pp-signature")||"").replace(/^sha256=/i,"").trim();
 if(!sig)return false;
 const cands=[ts?`${ts}.${raw}`:raw,raw];
 for(const msg of cands)for(const enc of ["hex","base64"] as const){
  const exp=crypto.createHmac("sha256",secret).update(msg).digest(enc);
  try{if(sig.length===exp.length&&crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(exp)))return true;}catch{}}
 return false;}
// Idempotent settlement. Deposit -> credit wallet + completed. Buy/item -> paid + processing (admin fulfils).
export async function settlePaidOrder(a:any,orderId:string,paidAmountPoisha:number|null,ids:{invoiceId?:string;transactionId?:string}={}){
 const oref=a.db.doc(`orders/${orderId}`);
 const r=await a.db.runTransaction(async(t:any)=>{
  const os=await t.get(oref);if(!os.exists)throw new Error("order-not-found");
  const o=os.data();
  if(o.paymentStatus==="paid"||o.status==="completed")return {dup:true,o};
  if(o.status==="rejected")throw new Error("order-rejected");
  const expected=o.payablePoisha||o.totalPoisha||0;
  if(paidAmountPoisha!=null&&expected&&Math.abs(paidAmountPoisha-expected)>1)throw new Error("amount-mismatch");
  const isDep=o.orderType==="deposit";
  const next=isDep?"completed":"processing";
  const up:any={paymentStatus:"paid",status:next,paidAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp(),
   gateway:"professorpay",gatewayBrand:"Lulu Money",
   statusHistory:[...(o.statusHistory||[]),{status:next,at:Timestamp.now(),note:"Lulu Money অটো পেমেন্ট নিশ্চিত",by:"gateway"}]};
  if(ids.invoiceId)up.gatewayInvoiceId=ids.invoiceId;
  if(ids.transactionId){up.gatewayTransactionId=ids.transactionId;up.transactionId=ids.transactionId;}
  if(isDep){
   const bref=a.db.doc(`balances/${o.userId}`);const bs=await t.get(bref);const bal=bs.data()||{};
   const av=bal.available||0,m=o.amountPoisha||0;
   t.set(bref,{available:av+m,totalDeposit:(bal.totalDeposit||0)+m,updatedAt:FieldValue.serverTimestamp()},{merge:true});
   t.set(a.db.collection("walletTx").doc(),{userId:o.userId,userName:o.customerDetails?.name||"",type:"deposit",
    amountPoisha:m,prevPoisha:av,newPoisha:av+m,note:`ডিপোজিট #${orderId.slice(0,8).toUpperCase()} (Lulu Money)`,
    orderId,createdAt:FieldValue.serverTimestamp()});
   up.completedAt=FieldValue.serverTimestamp();}
  t.update(oref,up);
  t.set(a.db.doc(`transactions/ord_${orderId}`),{txId:ids.transactionId||o.transactionId||"",orderId,userId:o.userId,
   userName:o.customerDetails?.name||"",amountPoisha:expected,method:"Lulu Money (Auto)",
   type:isDep?"Wallet Deposit":"Payment",status:"completed",createdAt:FieldValue.serverTimestamp()},{merge:true});
  t.set(a.db.collection("notifications").doc(),{audience:o.userId,
   title:isDep?"ডিপোজিট সম্পন্ন হয়েছে":"পেমেন্ট নিশ্চিত হয়েছে",
   body:isDep?`৳${((o.amountPoisha||0)/100).toLocaleString("en-IN")} আপনার ওয়ালেটে জমা হয়েছে।`:"আপনার পেমেন্ট পেয়েছি, অর্ডার প্রসেসিং চলছে।",
   url:`/orders/${orderId}`,orderId,createdAt:FieldValue.serverTimestamp()});
  return {dup:false,o:{...o,...up}};});
 if(!r.dup)await pushToAdmins(a,{title:ORDER_LABEL(r.o)+" — পেমেন্ট নিশ্চিত",
  body:`${r.o.customerDetails?.name||"ইউজার"} • ৳${(((r.o.payablePoisha||r.o.totalPoisha)||0)/100).toLocaleString("en-IN")} • #${orderId.slice(0,8).toUpperCase()}`,
  url:`/admin/orders?open=${orderId}`}).catch(()=>0);
 return r;}
