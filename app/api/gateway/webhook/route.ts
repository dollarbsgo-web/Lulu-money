import {NextResponse} from "next/server";
import {getAdminSdk,pushToUsers,pushToAdmins} from "@/lib/server";
import {sigOk,settle,pickRef,pickTxId,gwReady} from "@/lib/gateway";
export const runtime="nodejs";
// ওয়েবহুক শুধু "খবর" — HMAC মিললেও টাকা জমার আগে /api/verify-payment দিয়ে আবার যাচাই হয়।
export async function POST(req:Request){
 const a=getAdminSdk();if(!a||!gwReady()||!process.env.PROFESSORPAY_WEBHOOK_SECRET)return NextResponse.json({error:"not configured"},{status:503});
 const raw=await req.text();if(raw.length>20000)return NextResponse.json({error:"too large"},{status:413});
 if(!sigOk(raw,req))return NextResponse.json({error:"invalid signature"},{status:401});
 let b:any={};try{b=JSON.parse(raw);}catch{return NextResponse.json({error:"bad json"},{status:400});}
 const oid=pickRef(b);if(!/^gw[a-zA-Z0-9]{6,60}$/.test(oid))return NextResponse.json({ok:true,ignored:true});
 const r=await settle(a,oid,pickTxId(b));
 if(r.state==="paid"&&r.uid){await pushToUsers(a,[r.uid],{title:"ডিপোজিট সফল ✅",body:`৳${(r.amt||0)/100} আপনার ওয়ালেটে যোগ হয়েছে`,url:"/wallet"});await pushToAdmins(a,{title:"অটো ডিপোজিট",body:`৳${(r.amt||0)/100} • #${oid.slice(0,8).toUpperCase()}`,url:`/admin/orders?open=${oid}`});}
 if(r.state==="error")return NextResponse.json({error:"retry"},{status:500});
 return NextResponse.json({ok:true,state:r.state});}
