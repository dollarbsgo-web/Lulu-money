import {NextResponse} from "next/server";
export const runtime="nodejs";
const hits=new Map<string,number[]>();
export async function POST(req:Request){
 const ip=(req.headers.get("x-forwarded-for")||"x").split(",")[0];const now=Date.now();
 const a=(hits.get(ip)||[]).filter(t=>now-t<60000);
 if(a.length>=8)return NextResponse.json({error:"অনেকবার চেষ্টা হয়েছে, এক মিনিট পরে আবার করুন।"},{status:429});
 a.push(now);hits.set(ip,a);
 const key=process.env.IMGBB_API_KEY;
 if(!key)return NextResponse.json({error:"আপলোড সার্ভিস সেট করা হয়নি।"},{status:500});
 try{
  const f=(await req.formData()).get("file") as File|null;
  if(!f||!["image/jpeg","image/png","image/webp"].includes(f.type))return NextResponse.json({error:"শুধু JPG, PNG বা WebP ছবি দিন।"},{status:400});
  if(f.size>5*1024*1024)return NextResponse.json({error:"ছবি ৫MB এর কম হতে হবে।"},{status:400});
  const body=new URLSearchParams();body.set("image",Buffer.from(await f.arrayBuffer()).toString("base64"));
  const r=await fetch(`https://api.imgbb.com/1/upload?key=${key}`,{method:"POST",body});
  const j=await r.json();
  if(!r.ok||!j?.data?.url)return NextResponse.json({error:"ছবি আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।"},{status:502});
  return NextResponse.json({url:j.data.display_url||j.data.url});
 }catch{return NextResponse.json({error:"আপলোডে সমস্যা হয়েছে।"},{status:500});}}
