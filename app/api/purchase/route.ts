import {NextResponse} from "next/server";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
import {verifyUser,pushToAdmins,pushToUsers} from "@/lib/server";
export const runtime="nodejs";
const GM:any={card_account:"card",card_purchase:"card",ads:"ads",account:"account",intl:"other",digital:"other"};
const WA:any={card_account:1,card_purchase:1,ads:1,account:0,intl:0,digital:0};
const t=(v:any,n=300)=>typeof v==="string"?v.trim().slice(0,n):"";
// ওয়ালেট ব্যালেন্স থেকে সার্ভিস কেনা: দাম সার্ভারে হিসাব হয়, ব্যালেন্স ঠিক একবার কাটে
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.status===503?"সার্ভার সেটআপ করা নেই (FIREBASE_SERVICE_ACCOUNT)। সাপোর্টে জানান।":v.err},{status:v.status});
 const {a,uid}=v;const b=await req.json().catch(()=>({}));
 const idem=String(b.idem||"").replace(/[^a-zA-Z0-9]/g,"").slice(0,40);const itemId=t(b.itemId,60);if(!idem||!itemId)return NextResponse.json({error:"তথ্য সঠিক নয়"},{status:400});
 const is=await a.db.doc(`items/${itemId}`).get();const it:any=is.data();
 if(!it||it.active===false||(it.availability&&it.availability!=="available"))return NextResponse.json({error:"এই সার্ভিস এখন বন্ধ"},{status:400});
 const rated=!!it.rate&&!it.price;const qty=rated?Number(b.amount):1;
 if(rated){if(!(qty>0))return NextResponse.json({error:"পরিমাণ দিন"},{status:400});if(it.minAmount&&qty<Number(it.minAmount))return NextResponse.json({error:`সর্বনিম্ন ${it.minAmount}`},{status:400});if(it.maxAmount&&qty>Number(it.maxAmount))return NextResponse.json({error:`সর্বোচ্চ ${it.maxAmount}`},{status:400});}
 let pkg:any=null;if(it.packages&&String(b.pkg||"")){pkg=String(it.packages).split("\n").map((l:string)=>l.split("|").map((x:string)=>x.trim())).find((p:string[])=>p[0]===String(b.pkg));if(!pkg)return NextResponse.json({error:"প্যাকেজ পাওয়া যায়নি"},{status:400});}
 const unit=pkg?Number(pkg[1]):rated?Number(it.rate)*qty:Number(it.price);if(!(unit>0))return NextResponse.json({error:"দাম নির্ধারিত নেই"},{status:400});
 const base0=Math.round(unit*100);const fee0=Math.round(base0*Number(it.feePercent||0)/100);let disc=0;let cpn:any=null;const cid=t(b.couponId,80);
 if(cid){const cs=await a.db.doc(`userCoupons/${uid}_${cid}`).get();const od=await a.db.doc(`offers/${cid}`).get();const c:any=cs.data(),of:any=od.data();const now=Date.now();
  if(!c||!of||c.status!=="collected"||of.active===false||(of.expiresAt?.toMillis&&of.expiresAt.toMillis()<now)||(of.startAt?.toMillis&&of.startAt.toMillis()>now))return NextResponse.json({error:"কুপনটি ব্যবহারযোগ্য নয়"},{status:400});
  if(of.appliesTo&&of.appliesTo!=="all"&&of.appliesTo!==String(it.category||"")&&of.appliesTo!==itemId)return NextResponse.json({error:"এই কুপন এই সার্ভিসে প্রযোজ্য নয়"},{status:400});
  if(of.minPurchase&&base0<Math.round(Number(of.minPurchase)*100))return NextResponse.json({error:`ন্যূনতম ৳${of.minPurchase} অর্ডার লাগবে`},{status:400});
  const v=Number(of.discountValue||0);disc=of.discountType==="percent"?Math.round(base0*Math.min(v,100)/100):Math.round(v*100);if(of.maxDiscount)disc=Math.min(disc,Math.round(Number(of.maxDiscount)*100));disc=Math.max(0,Math.min(disc,base0));cpn={id:cid,title:of.title||""};}
 const base=base0-disc;const fee=Math.round(base*Number(it.feePercent||0)/100);const total=base+fee;
 const det:any={};for(const k of Object.keys(b.fields||{}).slice(0,12))det[k.slice(0,30)]=t((b.fields as any)[k],400);
 const oid="pu"+idem;const oref=a.db.doc(`orders/${oid}`),bref=a.db.doc(`balances/${uid}`),uref=a.db.doc(`users/${uid}`);
 try{const r=await a.db.runTransaction(async(tx:any)=>{
  const [os,bs,us]=await Promise.all([tx.get(oref),tx.get(bref),tx.get(uref)]);
  if(os.exists){if(os.data().userId!==uid)throw new Error("conflict");return {dup:true,name:""};}
  if(cpn){const cr=a.db.doc(`userCoupons/${uid}_${cpn.id}`);const cd=await tx.get(cr);if(!cd.exists||cd.data().status!=="collected")throw new Error("কুপন আগেই ব্যবহার হয়েছে");tx.update(cr,{status:"used",orderId:oid,usedAt:FieldValue.serverTimestamp()});}
  const u=us.data()||{};if(u.status==="blocked")throw new Error("অ্যাকাউন্ট বন্ধ আছে");
  const bal=bs.data()||{};const av=bal.available||0;if(av<total)throw new Error("ওয়ালেট ব্যালেন্স যথেষ্ট নয়। আগে ডিপোজিট করুন।");
  tx.set(bref,{available:av-total,totalSpent:(bal.totalSpent||0)+total,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  const cat=String(it.category||"");
  tx.set(oref,{userId:uid,orderType:"item",group:GM[cat]||"other",category:cat,itemId,itemSnapshot:{name:it.name||"",logoUrl:it.imageUrl||"",category:cat},amount:rated?qty:1,unit:it.unit||"",package:pkg?{name:pkg[0],price:Number(pkg[1]),duration:pkg[2]||""}:null,
   rateSnapshot:{rate:Number(it.rate||it.price||0),feePercent:Number(it.feePercent||0)},basePoisha:base,discountPoisha:disc,coupon:cpn,feePoisha:fee,totalPoisha:total,usdCents:0,whatsappAfter:it.whatsappAfter!=null?!!it.whatsappAfter:!!WA[cat],
   paidFromBalance:true,paymentMethodSnapshot:{id:"wallet",name:"ওয়ালেট ব্যালেন্স",accountName:"",accountNumber:"",accountType:"",instructions:""},transactionId:"WALLET-"+idem.slice(0,8).toUpperCase(),
   orderDetails:det,customerDetails:{name:u.name||"",phone:u.phone||"",walletAccount:det.adAccountId||det.deliveryEmail||det.acct||"",payoutNumber:""},
   status:"pending",statusHistory:[{status:"pending",at:Timestamp.now(),note:"ওয়ালেট থেকে পেমেন্ট"}],createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
  tx.set(a.db.collection("walletTx").doc(),{userId:uid,userName:u.name||"",type:"purchase",amountPoisha:total,prevPoisha:av,newPoisha:av-total,note:`${it.name||"সার্ভিস"} #${oid.slice(0,8).toUpperCase()}`,orderId:oid,createdAt:FieldValue.serverTimestamp()});
  return {dup:false,name:u.name||"ইউজার"};});
  if(!r.dup){await pushToAdmins(a,{title:`নতুন অর্ডার: ${it.name||"সার্ভিস"}`,body:`${r.name} • ৳${(total/100).toLocaleString("en-IN")} • #${oid.slice(0,8).toUpperCase()}`,url:`/admin/orders?open=${oid}`});
   await pushToUsers(a,[uid],{title:"অর্ডার জমা হয়েছে ✅",body:`${it.name||"সার্ভিস"} — ৳${(total/100).toLocaleString("en-IN")} ওয়ালেট থেকে কাটা হয়েছে।`,url:`/orders/${oid}`});}
  return NextResponse.json({id:oid,dup:r.dup});
 }catch(e:any){return NextResponse.json({error:String(e?.message||"ব্যর্থ হয়েছে")},{status:400});}}
