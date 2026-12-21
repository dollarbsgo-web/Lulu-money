import {NextResponse} from "next/server";
import {verifyUser} from "@/lib/server";
import {ppVerify,settlePaidOrder} from "@/lib/professorpay";
export const runtime="nodejs";
// Called from /pay/return after gateway redirect. Never trusts the redirect: asks gateway directly.
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const {a,uid}=v;const {orderId}=await req.json().catch(()=>({}));
 if(!orderId||typeof orderId!=="string")return NextResponse.json({error:"bad"},{status:400});
 const s=await a.db.doc(`orders/${orderId}`).get();
 if(!s.exists)return NextResponse.json({error:"অর্ডার পাওয়া যায়নি"},{status:404});
 const o=s.data();if(o.userId!==uid)return NextResponse.json({error:"অনুমতি নেই"},{status:403});
 if(o.paymentStatus==="paid"||o.status==="completed")
  return NextResponse.json({ok:true,paid:true,status:o.status,orderId});
 try{
  const r=await ppVerify(o.gatewayInvoiceId||"",o.gatewayTransactionId||"");
  if(!r.paid)return NextResponse.json({ok:true,paid:false,status:o.status,gatewayStatus:r.status,orderId});
  const done=await settlePaidOrder(a,orderId,r.amountPoisha,{invoiceId:r.invoiceId,transactionId:r.transactionId});
  return NextResponse.json({ok:true,paid:true,status:done.o.status,orderId,dup:done.dup});
 }catch(e:any){return NextResponse.json({error:String(e?.message||"যাচাই ব্যর্থ")},{status:400});}}
