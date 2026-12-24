import {NextResponse} from "next/server";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
import {getAdminSdk,pushToUsers,pushToAdmins} from "@/lib/server";
export const runtime="nodejs";
// গেটওয়ে পেমেন্ট সফল জানালে এখানে আসে। সিক্রেট না মিললে বাতিল; অর্ডার-পিছু ঠিক একবারই ওয়ালেটে টাকা যোগ হয়।
export async function POST(req:Request){
 const sec=process.env.GATEWAY_WEBHOOK_SECRET||"";const a=getAdminSdk();
 if(!a||!sec)return NextResponse.json({error:"not configured"},{status:503});
 const got=req.headers.get("x-webhook-secret")||req.headers.get("x-signature")||new URL(req.url).searchParams.get("secret")||"";
 if(got!==sec)return NextResponse.json({error:"unauthorized"},{status:401});
 const b:any=await req.json().catch(()=>({}));const oid=String(b.order_id||b.orderId||b.reference||b.invoice_id||"");
 const okSt=["success","succeeded","paid","completed","complete"].includes(String(b.status||b.payment_status||"").toLowerCase());
 if(!oid.startsWith("gw")||!okSt)return NextResponse.json({ok:true,ignored:true});
 const oref=a.db.doc(`orders/${oid}`);
 try{const r=await a.db.runTransaction(async(t:any)=>{
  const os=await t.get(oref);if(!os.exists)throw new Error("order not found");const o=os.data();
  if(o.status==="completed")return {dup:true,uid:o.userId,amt:0};
  const paid=Math.round(Number(b.amount||0)*100);if(paid&&paid<o.amountPoisha)throw new Error("amount mismatch");
  const bref=a.db.doc(`balances/${o.userId}`);const bs=await t.get(bref);const bal=bs.data()||{};const av=bal.available||0;const m=o.amountPoisha;
  t.set(bref,{available:av+m,totalDeposit:(bal.totalDeposit||0)+m,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  t.set(a.db.collection("walletTx").doc(),{userId:o.userId,userName:o.customerDetails?.name||"",type:"deposit",amountPoisha:m,prevPoisha:av,newPoisha:av+m,note:`অটো ডিপোজিট #${oid.slice(0,8).toUpperCase()}`,orderId:oid,createdAt:FieldValue.serverTimestamp()});
  t.update(oref,{status:"completed",gatewayTxn:String(b.transaction_id||b.trx_id||b.txn||"").slice(0,60),completedAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp(),statusHistory:FieldValue.arrayUnion({status:"completed",at:Timestamp.now(),note:"অটো গেটওয়ে"})});
  t.set(a.db.doc("transactions/ord_"+oid),{txId:oid,orderId:oid,userId:o.userId,userName:o.customerDetails?.name||"",amountPoisha:m,method:"Auto Gateway",type:"Wallet Deposit",status:"completed",createdAt:FieldValue.serverTimestamp()},{merge:true});
  t.set(a.db.collection("notifications").doc(),{audience:o.userId,title:"ডিপোজিট সফল ✅",body:`৳${m/100} আপনার ওয়ালেটে যোগ হয়েছে`,url:"/wallet",createdAt:FieldValue.serverTimestamp()});
  return {dup:false,uid:o.userId,amt:m};});
  if(!r.dup){await pushToUsers(a,[r.uid],{title:"ডিপোজিট সফল ✅",body:`৳${r.amt/100} আপনার ওয়ালেটে যোগ হয়েছে`,url:"/wallet"});await pushToAdmins(a,{title:"অটো ডিপোজিট",body:`৳${r.amt/100} • #${oid.slice(0,8).toUpperCase()}`,url:`/admin/orders?open=${oid}`});}
  return NextResponse.json({ok:true});
 }catch(e:any){return NextResponse.json({error:String(e?.message||e)},{status:400});}}
