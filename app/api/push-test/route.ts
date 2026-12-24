import {NextResponse} from "next/server";
import {verifyUser,sendToTokens} from "@/lib/server";
export const runtime="nodejs";
// নিজের ডিভাইসে টেস্ট পুশ পাঠায় এবং ঠিক কোন ধাপে সমস্যা তা বলে দেয়
export async function POST(req:Request){
 const v=await verifyUser(req);
 if(v.err)return NextResponse.json({ok:false,step:v.status===503?"server":"login",error:v.status===503?"সার্ভারে FIREBASE_SERVICE_ACCOUNT সেট করা নেই (Vercel → Settings → Environment Variables)। এটাই পুশ না আসার প্রধান কারণ।":v.err});
 const {a,uid}=v;const b=await req.json().catch(()=>({}));
 const snap=await a.db.collection("pushTokens").where("uid","==",uid).get();
 const on=snap.docs.filter((d:any)=>d.data().enabled!==false).map((d:any)=>d.id);
 if(!on.length)return NextResponse.json({ok:false,step:"token",error:"এই অ্যাকাউন্টের নামে কোনো ডিভাইস টোকেন সংরক্ষিত নেই। 'নোটিফিকেশন চালু করুন' চাপুন।"});
 const r=await sendToTokens(a,on,{title:String(b.title||"টেস্ট নোটিফিকেশন"),body:"এটি এসে থাকলে আপনার ফোনে পুশ ঠিকমতো কাজ করছে ✅",url:String(b.url||"/")});
 if(!r.sent)return NextResponse.json({ok:false,step:"fcm",error:"FCM পাঠাতে পারেনি: "+(r.errors.join(", ")||"অজানা"),tokens:on.length});
 return NextResponse.json({ok:true,sent:r.sent,tokens:on.length});}
