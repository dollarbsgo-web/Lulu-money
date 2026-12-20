import {NextResponse} from "next/server";
import {getAdminSdk} from "@/lib/server";
export const runtime="nodejs";
const hits=new Map<string,number[]>();let cache:{k:string;t:number}|null=null;
async function activeKey(a:any){
 if(a){if(cache&&Date.now()-cache.t<60000)return cache.k;
  try{const d=(await a.db.doc("secrets/imgbb").get()).data();const k=d?.keys?.[d?.activeId];if(k){cache={k,t:Date.now()};return k as string;}}catch{}}
 return process.env.IMGBB_API_KEY||"";}
export async function POST(req:Request){
 const ip=(req.headers.get("x-forwarded-for")||"x").split(",")[0];const now=Date.now();
 const h=(hits.get(ip)||[]).filter(t=>now-t<60000);
 if(h.length>=8)return NextResponse.json({error:"অনেকবার চেষ্টা হয়েছে, এক মিনিট পরে আবার করুন।"},{status:429});
 h.push(now);hits.set(ip,h);
 const a=getAdminSdk();
 if(a){const tok=(req.headers.get("authorization")||"").replace("Bearer ","");try{await a.auth.verifyIdToken(tok);}catch{return NextResponse.json({error:"আপলোড করতে লগইন করুন।"},{status:401});}}
 const key=await activeKey(a);
 if(!key)return NextResponse.json({error:"আপলোড সার্ভিস সেট করা হয়নি।"},{status:500});
 const fail=async(m:string,s:number)=>{try{await a?.db.doc("apiMeta/imgbb").set({lastError:m,lastErrorAt:new Date()},{merge:true});}catch{}return NextResponse.json({error:"ছবি আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।"},{status:s});};
 try{
  const f=(await req.formData()).get("file") as File|null;
  if(!f||!["image/jpeg","image/png","image/webp"].includes(f.type))return NextResponse.json({error:"শুধু JPG, PNG বা WebP ছবি দিন।"},{status:400});
  if(f.size>5*1024*1024)return NextResponse.json({error:"ছবি ৫MB এর কম হতে হবে।"},{status:400});
  const body=new URLSearchParams();body.set("image",Buffer.from(await f.arrayBuffer()).toString("base64"));
  const r=await fetch(`https://api.imgbb.com/1/upload?key=${key}`,{method:"POST",body});const j=await r.json();
  if(!r.ok||!j?.data?.url)return fail(String(j?.error?.message||r.status),502);
  return NextResponse.json({url:j.data.display_url||j.data.url});
 }catch(e:any){return fail(String(e?.message||e),500);}}
