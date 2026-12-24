import {NextResponse} from "next/server";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
import {verifyUser} from "@/lib/server";
export const runtime="nodejs";
// অটো পেমেন্ট গেটওয়ে: ডিপোজিট অর্ডার বানিয়ে গেটওয়েতে পেমেন্ট লিংক তৈরি করে।
// API কী কখনো ব্রাউজারে যায় না — শুধু Vercel Environment Variable (GATEWAY_API_KEY) থেকে পড়া হয়।
// গেটওয়ের ডকুমেন্ট অনুযায়ী পাথ/ফিল্ড মেলাতে নিচের ENV বা `mapRes` পরিবর্তন করুন (docs/GATEWAY.md দেখুন)।
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.status===503?"সার্ভার সেটআপ করা নেই (FIREBASE_SERVICE_ACCOUNT)":v.err},{status:v.status});
 const {a,uid}=v;const b=await req.json().catch(()=>({}));
 const st=(await a.db.doc("siteSettings/main").get()).data()||{};
 if(!st.gatewayPayment)return NextResponse.json({error:"অটো পেমেন্ট এখন চালু নেই"},{status:400});
 const base=(process.env.GATEWAY_BASE_URL||st.gatewayBaseUrl||"").replace(/\/$/,"");const key=process.env.GATEWAY_API_KEY||"";
 if(!base||!key)return NextResponse.json({error:"গেটওয়ে এখনো কানেক্ট করা হয়নি (অ্যাডমিন: Vercel-এ GATEWAY_BASE_URL ও GATEWAY_API_KEY দিন)"},{status:503});
 const amount=Math.round(Number(b.amount)*100);const idem=String(b.idem||"").replace(/[^a-zA-Z0-9]/g,"").slice(0,40);
 if(!(amount>=100)||!idem)return NextResponse.json({error:"পরিমাণ সঠিক নয়"},{status:400});
 const oid="gw"+idem;const u=((await a.db.doc(`users/${uid}`).get()).data())||{};if(u.status==="blocked")return NextResponse.json({error:"অ্যাকাউন্ট বন্ধ"},{status:403});
 const oref=a.db.doc(`orders/${oid}`);const ex=await oref.get();
 if(!ex.exists)await oref.set({userId:uid,orderType:"deposit",group:"deposit",gateway:true,itemSnapshot:{name:"ডিপোজিট (অটো)",logoUrl:""},usdCents:0,amountPoisha:amount,feePoisha:0,totalPoisha:amount,
  paymentMethodSnapshot:{id:"gateway",name:st.gatewayName||"অটো পেমেন্ট",accountName:"",accountNumber:"",accountType:"",instructions:""},transactionId:"GW-"+idem.slice(0,10).toUpperCase(),
  customerDetails:{name:u.name||"",phone:u.phone||"",walletAccount:"",payoutNumber:""},status:"pending",statusHistory:[{status:"pending",at:Timestamp.now(),note:"অটো গেটওয়ে — পেমেন্টের অপেক্ষায়"}],createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
 const origin=new URL(req.url).origin;
 try{const r=await fetch(base+(process.env.GATEWAY_CREATE_PATH||"/api/payment/create"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key,"x-api-key":key},
   body:JSON.stringify({order_id:oid,amount:amount/100,currency:"BDT",customer_name:u.name||"",customer_phone:u.phone||"",success_url:`${origin}/orders/${oid}`,cancel_url:`${origin}/deposit`,webhook_url:`${origin}/api/gateway/webhook`})});
  const j:any=await r.json().catch(()=>({}));const url=j.payment_url||j.paymentUrl||j.checkout_url||j.url||j?.data?.payment_url||j?.data?.url||"";
  if(!r.ok||!url){await a.db.collection("gatewayLogs").add({orderId:oid,status:r.status,body:JSON.stringify(j).slice(0,500),at:FieldValue.serverTimestamp()});return NextResponse.json({error:"গেটওয়ে পেমেন্ট লিংক দেয়নি। অ্যাডমিন গেটওয়ে সেটিং/এন্ডপয়েন্ট মিলিয়ে দেখুন।",id:oid},{status:502});}
  await oref.set({gatewayUrl:url},{merge:true});return NextResponse.json({id:oid,url});
 }catch(e:any){return NextResponse.json({error:"গেটওয়ের সঙ্গে যোগাযোগ করা যায়নি",id:oid},{status:502});}}
