import {NextResponse} from "next/server";
import {getAdminSdk} from "@/lib/server";
import {ppWebhookValid,ppVerify,isPaidStatus,settlePaidOrder} from "@/lib/professorpay";
export const runtime="nodejs";
// Profess0rPay webhook. HMAC required; payment is re-verified server-to-server before any credit.
export async function POST(req:Request){
 const raw=await req.text();
 if(!process.env.PROFESSORPAY_WEBHOOK_SECRET)
  return NextResponse.json({error:"webhook secret not configured"},{status:503});
 if(!ppWebhookValid(req,raw))return NextResponse.json({error:"invalid signature"},{status:401});
 const a=getAdminSdk();if(!a)return NextResponse.json({error:"server not configured"},{status:503});
 let j:any={};try{j=JSON.parse(raw);}catch{return NextResponse.json({error:"bad json"},{status:400});}
 const d=j?.data||j||{};const meta=d.metadata||j.metadata||{};
 const invoiceId=String(d.pp_id||d.invoice_id||d.invoiceId||"");
 const transactionId=String(d.transaction_id||d.transactionId||"");
 let orderId=String(meta.order_id||meta.orderId||d.order_id||"");
 if(!orderId&&(invoiceId||transactionId)){
  const q=invoiceId?await a.db.collection("orders").where("gatewayInvoiceId","==",invoiceId).limit(1).get()
   :await a.db.collection("orders").where("gatewayTransactionId","==",transactionId).limit(1).get();
  if(!q.empty)orderId=q.docs[0].id;}
 if(!orderId)return NextResponse.json({ok:true,ignored:"no order"});
 const status=d.status||d.payment_status||j.event||"";
 if(!isPaidStatus(status)&&!/paid|success|complete/i.test(String(j.event||"")))
  return NextResponse.json({ok:true,ignored:"not paid",status:String(status)});
 try{
  const v=await ppVerify(invoiceId,transactionId);
  if(!v.paid)return NextResponse.json({ok:true,ignored:"verify says not paid",status:v.status});
  const r=await settlePaidOrder(a,orderId,v.amountPoisha,{invoiceId:v.invoiceId||invoiceId,transactionId:v.transactionId||transactionId});
  return NextResponse.json({ok:true,orderId,dup:r.dup});
 }catch(e:any){return NextResponse.json({error:String(e?.message||"settle failed")},{status:400});}}
