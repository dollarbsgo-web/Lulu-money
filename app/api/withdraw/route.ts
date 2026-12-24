import {NextResponse} from "next/server";
import {FieldValue,Timestamp} from "firebase-admin/firestore";
import {verifyUser,pushToAdmins} from "@/lib/server";
export const runtime="nodejs";
const DEF=["bkash","nagad","rocket","upay"];
const str=(v:any,n=80)=>typeof v==="string"?v.trim().slice(0,n):"";
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const {a,uid}=v;const b=await req.json().catch(()=>({}));
 const amountTk=Number(b.amount);const idem=String(b.idem||"").replace(/[^a-zA-Z0-9]/g,"").slice(0,40);const mid=str(b.methodId,40);
 if(!(amountTk>0)||!idem||!mid)return NextResponse.json({error:"তথ্য সঠিক নয়"},{status:400});
 const amount=Math.round(amountTk*100);
 const md=await a.db.doc(`paymentMethods/${mid}`).get();const m=md.exists?md.data():null;
 if(m&&(m.active===false||m.direction==="in"))return NextResponse.json({error:"এই মাধ্যমে উইথড্র বন্ধ"},{status:400});
 if(!m&&!DEF.includes(mid))return NextResponse.json({error:"মেথড পাওয়া যায়নি"},{status:400});
 const isBank=(m?.type==="bank")||/bank/i.test(mid)||/bank/i.test(String(m?.name||""));const d=b.details||{};
 const det:any={};
 if(isBank){det.bank=str(d.bank);det.holder=str(d.holder);det.branch=str(d.branch);det.account=str(d.account,40);det.routing=str(d.routing,20);det.accountType=str(d.accountType,10);
  if(!det.bank||!det.holder||!det.branch||det.account.length<6)return NextResponse.json({error:"ব্যাংকের নাম, হোল্ডার, ব্রাঞ্চ ও অ্যাকাউন্ট নম্বর দিন"},{status:400});
  if(!/^\d{9}$/.test(det.routing))return NextResponse.json({error:"রাউটিং নম্বর ৯ ডিজিটের হতে হবে"},{status:400});
  if(!["Savings","Current"].includes(det.accountType))return NextResponse.json({error:"অ্যাকাউন্টের ধরন (Savings/Current) বেছে নিন"},{status:400});}
 else{det.number=str(d.number,20);det.holder=str(d.holder);if(!/^01[3-9]\d{8}$/.test(det.number))return NextResponse.json({error:"সঠিক মোবাইল নম্বর দিন"},{status:400});}
 const min=Math.round(Number(m?.minAmount||0)*100),max=Math.round(Number(m?.maxAmount||0)*100),fee=Math.round(amount*Number(m?.feePercent||0)/100);
 if(min&&amount<min)return NextResponse.json({error:`সর্বনিম্ন ৳${min/100}`},{status:400});if(max&&amount>max)return NextResponse.json({error:`সর্বোচ্চ ৳${max/100}`},{status:400});
 if(fee>=amount)return NextResponse.json({error:"পরিমাণ খুব কম"},{status:400});
 const oid="wd"+idem;const oref=a.db.doc(`orders/${oid}`),bref=a.db.doc(`balances/${uid}`),uref=a.db.doc(`users/${uid}`);
 try{
  const r=await a.db.runTransaction(async(t:any)=>{
   const [os,bs,us]=await Promise.all([t.get(oref),t.get(bref),t.get(uref)]);
   if(os.exists){if(os.data().userId!==uid)throw new Error("conflict");return {id:oid,dup:true};}
   const bal=bs.data()||{};const av=bal.available||0;if(av<amount)throw new Error("ব্যালেন্স যথেষ্ট নয়");
   const u=us.data()||{};if(u.status==="blocked")throw new Error("অ্যাকাউন্ট বন্ধ আছে");
   t.set(bref,{available:av-amount,reserved:(bal.reserved||0)+amount,updatedAt:FieldValue.serverTimestamp()},{merge:true});
   t.set(oref,{userId:uid,orderType:"withdraw",group:"withdraw",itemSnapshot:{name:"উইথড্র",logoUrl:""},amountPoisha:amount,feePoisha:fee,totalPoisha:amount-fee,usdCents:0,
    paymentMethodSnapshot:{id:mid,name:str(m?.name)||mid,accountName:"",accountNumber:"",accountType:"",instructions:""},withdrawDetails:det,
    customerDetails:{name:u.name||"",phone:u.phone||"",walletAccount:"",payoutNumber:det.number||det.account||""},transactionId:"WD-"+idem.slice(0,10).toUpperCase(),
    status:"pending",statusHistory:[{status:"pending",at:Timestamp.now(),note:"ফান্ড রিজার্ভ করা হয়েছে"}],createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
   t.set(a.db.collection("walletTx").doc(),{userId:uid,userName:u.name||"",type:"withdraw_reserve",amountPoisha:amount,prevPoisha:av,newPoisha:av-amount,note:`উইথড্র অনুরোধ #${oid.slice(0,8).toUpperCase()}`,orderId:oid,createdAt:FieldValue.serverTimestamp()});
   return {id:oid,dup:false,name:u.name||"ইউজার"};});
  if(!r.dup)await pushToAdmins(a,{title:"উইথড্র অনুরোধ",body:`${r.name} • ৳${(amount/100).toLocaleString("en-IN")} • #${oid.slice(0,8).toUpperCase()}`,url:`/admin/orders?open=${oid}`});
  return NextResponse.json({id:r.id,dup:r.dup});
 }catch(e:any){return NextResponse.json({error:String(e?.message||"ব্যর্থ হয়েছে")},{status:400});}}
