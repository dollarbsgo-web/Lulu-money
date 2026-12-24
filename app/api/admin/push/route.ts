import {NextResponse} from "next/server";
import {verifyAdmin,pushToUsers} from "@/lib/server";
export const runtime="nodejs";
export async function POST(req:Request){
 const v=await verifyAdmin(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const {a}=v;const b=await req.json().catch(()=>({}));
 const title=String(b.title||"").slice(0,120),body=String(b.body||"").slice(0,400);
 if(!title||!body)return NextResponse.json({error:"টাইটেল ও মেসেজ দিন"},{status:400});
 const uids:string[]|null=Array.isArray(b.uids)?b.uids.map(String):null;
 const r=await pushToUsers(a,uids,{title,body,url:String(b.url||"/"),icon:String(b.image||"")});
 return NextResponse.json({sent:r.sent,failed:r.failed,total:r.total,errors:r.errors});}
