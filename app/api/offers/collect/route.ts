import {NextResponse} from "next/server";
import {FieldValue} from "firebase-admin/firestore";
import {verifyUser} from "@/lib/server";
export const runtime="nodejs";
// অফার Collect: প্রতি ইউজার প্রতি অফারে একবারই (ডুপ্লিকেট হয় না)
export async function POST(req:Request){
 const v=await verifyUser(req);if(v.err)return NextResponse.json({error:v.status===503?"সার্ভার সেটআপ করা নেই":v.err},{status:v.status});
 const {a,uid}=v;const {offerId}=await req.json().catch(()=>({}));if(!offerId||typeof offerId!=="string")return NextResponse.json({error:"bad"},{status:400});
 const od=await a.db.doc(`offers/${offerId}`).get();const o:any=od.data();const now=Date.now();
 if(!o||o.active===false||(o.expiresAt?.toMillis&&o.expiresAt.toMillis()<now)||(o.startAt?.toMillis&&o.startAt.toMillis()>now))return NextResponse.json({error:"অফারটি এখন চালু নেই"},{status:400});
 const ref=a.db.doc(`userCoupons/${uid}_${offerId}`);const ex=await ref.get();if(ex.exists)return NextResponse.json({ok:true,dup:true});
 if(o.usageLimit){const c=await a.db.collection("userCoupons").where("offerId","==",offerId).count().get();if(c.data().count>=Number(o.usageLimit))return NextResponse.json({error:"অফারের সীমা শেষ"},{status:400});}
 await ref.set({userId:uid,offerId,title:o.title||"",status:"collected",createdAt:FieldValue.serverTimestamp()});return NextResponse.json({ok:true});}
