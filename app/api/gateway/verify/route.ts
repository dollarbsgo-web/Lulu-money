import {NextResponse} from "next/server";
import {verifyUser,pushToUsers} from "@/lib/server";
import {settle} from "@/lib/gateway";
export const runtime="nodejs";
// ইউজার পেমেন্ট করে ফিরে এলে (বা পেজ রিফ্রেশে) সার্ভার নিজে গেটওয়েকে জিজ্ঞেস করে অবস্থা জানায়; রিডাইরেক্টে টাকা জমা হয় না।
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const {a,uid}=v;const {orderId}=await req.json().catch(()=>({}));if(typeof orderId!=="string"||!/^gw[a-zA-Z0-9]{6,60}$/.test(orderId))return NextResponse.json({error:"bad"},{status:400});
 const os=await a.db.doc(`orders/${orderId}`).get();if(!os.exists||os.data().userId!==uid)return NextResponse.json({error:"নেই"},{status:404});
 const r=await settle(a,orderId,os.data().gatewayTx||"");
 if(r.state==="paid")await pushToUsers(a,[uid],{title:"ডিপোজিট সফল ✅",body:`৳${(r.amt||0)/100} আপনার ওয়ালেটে যোগ হয়েছে`,url:"/wallet"});
 return NextResponse.json({state:r.state});}
