import {NextResponse} from "next/server";
import {verifyUser,pushToAdmins,pushToUsers,ORDER_LABEL} from "@/lib/server";
export const runtime="nodejs";
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const {a,uid}=v;const {orderId}=await req.json().catch(()=>({}));if(!orderId||typeof orderId!=="string")return NextResponse.json({error:"bad"},{status:400});
 const ref=a.db.doc(`orders/${orderId}`);const s=await ref.get();if(!s.exists)return NextResponse.json({error:"নেই"},{status:404});const o=s.data();
 if(o.userId!==uid)return NextResponse.json({error:"অনুমতি নেই"},{status:403});
 if(o.adminNotified||Date.now()-(o.createdAt?.toMillis?.()||0)>10*60000)return NextResponse.json({ok:true,skipped:true});
 await ref.set({adminNotified:true},{merge:true});
 const amt=o.usdCents?`$${(o.usdCents/100).toFixed(2)}`:`৳${((o.totalPoisha||0)/100).toLocaleString("en-IN")}`;
 const n=await pushToAdmins(a,{title:ORDER_LABEL(o),body:`${o.customerDetails?.name||"ইউজার"} • ${amt} • #${orderId.slice(0,8).toUpperCase()}`,url:`/admin/orders?open=${orderId}`});
 await pushToUsers(a,[uid],{title:"অনুরোধ জমা হয়েছে ✅",body:`${ORDER_LABEL(o)} #${orderId.slice(0,8).toUpperCase()} পেয়েছি। যাচাই শেষে জানাব।`,url:`/orders/${orderId}`});
 return NextResponse.json({ok:true,pushed:n});}
