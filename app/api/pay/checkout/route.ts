import {NextResponse} from "next/server";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
import {verifyUser} from "@/lib/server";
import {ppCheckout,ppConfigured} from "@/lib/professorpay";
export const runtime="nodejs";
const S=(v:any,n=120)=>typeof v==="string"?v.trim().slice(0,n):"";
// Server-authoritative amount: client sends only kind + ids/quantity, price is recomputed from Firestore.
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 if(!ppConfigured())return NextResponse.json({error:"অটো পেমেন্ট গেটওয়ে এখনো সেটআপ হয়নি (PROFESSORPAY_API_KEY)। সাপোর্টে যোগাযোগ করুন।"},{status:503});
 const {a,uid}=v;const b=await req.json().catch(()=>({}));
 const kind=S(b.kind,20);const idem=S(b.idem,40).replace(/[^a-zA-Z0-9]/g,"");
 if(!idem||!["deposit","buy","item"].includes(kind))return NextResponse.json({error:"তথ্য সঠিক নয়"},{status:400});
 const oid="pp"+idem;const oref=a.db.doc(`orders/${oid}`);
 const existing=await oref.get();
 if(existing.exists){const o=existing.data();
  if(o.userId!==uid)return NextResponse.json({error:"অনুমতি নেই"},{status:403});
  if(o.paymentStatus==="paid")return NextResponse.json({error:"এই অর্ডারের পেমেন্ট হয়ে গেছে",orderId:oid,paid:true},{status:409});
  if(o.checkoutUrl)return NextResponse.json({orderId:oid,checkoutUrl:o.checkoutUrl,dup:true});}
 const [us,ss]=await Promise.all([a.db.doc(`users/${uid}`).get(),a.db.doc("siteSettings/main").get()]);
 const u=us.data()||{};if(u.status==="blocked")return NextResponse.json({error:"অ্যাকাউন্ট বন্ধ আছে"},{status:403});
 if(ss.data()?.manualPayment===true)return NextResponse.json({error:"এখন ম্যানুয়াল পেমেন্ট চালু আছে"},{status:409});
 let order:any=null;
 try{
  if(kind==="deposit"){
   const amount=Math.round(Number(b.amount)*100);
   if(!(amount>=1000)||amount>50000000)return NextResponse.json({error:"ডিপোজিট ৳10 থেকে ৳5,00,000 এর মধ্যে দিন"},{status:400});
   order={orderType:"deposit",group:"deposit",itemSnapshot:{name:"ডিপোজিট",logoUrl:""},usdCents:0,
    amountPoisha:amount,feePoisha:0,payablePoisha:amount,totalPoisha:amount,
    customerDetails:{name:u.name||"",phone:u.phone||"",walletAccount:"",payoutNumber:""}};}
  else if(kind==="buy"){
   const wid=S(b.walletId,60),acct=S(b.walletAccount,160),cents=Math.round(Number(b.usd)*100);
   const ws=await a.db.doc(`wallets/${wid}`).get();const w=ws.data();
   if(!w||w.active===false||!w.buyEnabled||(w.availability&&w.availability!=="available"))
    return NextResponse.json({error:"এই সার্ভিসটি এখন চালু নেই"},{status:400});
   if(!(cents>0)||!acct)return NextResponse.json({error:"ডলারের পরিমাণ ও আপনার ওয়ালেট তথ্য দিন"},{status:400});
   const min=Number(w.minAmount||0),max=Number(w.maxAmount||0);
   if(min&&cents<min*100)return NextResponse.json({error:`সর্বনিম্ন $${min}`},{status:400});
   if(max&&cents>max*100)return NextResponse.json({error:`সর্বোচ্চ $${max}`},{status:400});
   const rate=Number(w.buyRate||0),fp=Number(w.feePercent||0);
   const base=Math.round(cents*rate),fee=Math.round(base*fp/100),total=base+fee;
   if(!(total>0))return NextResponse.json({error:"রেট সেট করা নেই"},{status:400});
   order={orderType:"buy",group:"buy",walletId:wid,itemSnapshot:{name:S(w.name),logoUrl:S(w.logoUrl)},usdCents:cents,
    rateSnapshot:{rate,feePercent:fp,quotedAt:new Date().toISOString()},basePoisha:base,feePoisha:fee,
    payablePoisha:total,totalPoisha:total,creditToWallet:false,
    customerDetails:{name:u.name||"",phone:u.phone||"",walletAccount:acct,payoutNumber:""}};}
  else{
   const iid=S(b.itemId,60),acct=S(b.walletAccount,200);
   const is=await a.db.doc(`items/${iid}`).get();const it=is.data();
   if(!it||it.active===false||(it.availability&&it.availability!=="available")||!(it.price||it.rate))
    return NextResponse.json({error:"এই সার্ভিসটি এখন অর্ডার নেওয়া হচ্ছে না"},{status:400});
   const rated=!!it.rate&&!it.price;const qty=rated?Number(b.amount):1;
   const min=Number(it.minAmount||0),max=Number(it.maxAmount||0);
   if(rated&&(!(qty>0)||(min&&qty<min)||(max&&qty>max)))return NextResponse.json({error:"পরিমাণ সঠিক নয়"},{status:400});
   if(it.inputLabel&&!acct)return NextResponse.json({error:`${S(it.inputLabel)} লিখুন`},{status:400});
   const base=rated?Math.round(qty*Number(it.rate)*100):Math.round(Number(it.price)*100);
   const fp=Number(it.feePercent||0),fee=Math.round(base*fp/100),total=base+fee;
   const G:any={card_account:"card",card_purchase:"card",ads:"ads",account:"account",intl:"other",digital:"other"};
   const WA:any={card_account:true,card_purchase:true,account:true};
   order={orderType:"item",group:G[it.category]||"other",category:it.category,itemId:iid,
    itemSnapshot:{name:S(it.name),logoUrl:S(it.imageUrl),category:S(it.category)},amount:qty,unit:S(it.unit),
    rateSnapshot:{rate:Number(it.rate||it.price),feePercent:fp},basePoisha:base,feePoisha:fee,
    payablePoisha:total,totalPoisha:total,usdCents:0,
    whatsappAfter:it.whatsappAfter!=null?!!it.whatsappAfter:!!WA[it.category],
    customerDetails:{name:u.name||"",phone:u.phone||"",walletAccount:acct,payoutNumber:""}};}
 }catch(e:any){return NextResponse.json({error:String(e?.message||"ত্রুটি হয়েছে")},{status:400});}
 const payable=order.payablePoisha;
 await oref.set({...order,userId:uid,gateway:"professorpay",gatewayBrand:"Lulu Money",paymentStatus:"unpaid",
  paymentMethodSnapshot:{id:"professorpay",name:"Lulu Money (Auto Payment)",accountName:"",accountNumber:"",accountType:"",instructions:""},
  proofImageUrl:"",transactionId:"PP-"+oid.slice(2,12).toUpperCase(),status:"pending",
  statusHistory:[{status:"pending",at:Timestamp.now(),note:"Lulu Money পেমেন্টের অপেক্ষায়"}],
  createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()},{merge:true});
 try{
  const origin=new URL(req.url).origin;
  const email=S(u.email,120)||(u.phone?`${u.phone}@digidollar.app`:"customer@lulumoney.vercel.app");
  const c=await ppCheckout({amountPoisha:payable,name:u.name||"Customer",email,orderId:oid,kind,origin});
  await oref.set({checkoutUrl:c.checkoutUrl,gatewayInvoiceId:c.invoiceId,gatewayTransactionId:c.transactionId,
   ...(c.transactionId?{transactionId:c.transactionId}:{}),updatedAt:FieldValue.serverTimestamp()},{merge:true});
  return NextResponse.json({orderId:oid,checkoutUrl:c.checkoutUrl});
 }catch(e:any){
  await oref.set({paymentStatus:"gateway_error",gatewayError:S(e?.message,200),updatedAt:FieldValue.serverTimestamp()},{merge:true}).catch(()=>{});
  return NextResponse.json({error:String(e?.message||"গেটওয়ে ত্রুটি"),orderId:oid},{status:502});}}
