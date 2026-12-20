import {NextResponse} from "next/server";
import {verifyAdmin} from "@/lib/server";
export const runtime="nodejs";
export async function POST(req:Request){
 const v=await verifyAdmin(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const d=(await v.a.db.doc("secrets/imgbb").get()).data();const k=d?.keys?.[d?.activeId];
 if(!k)return NextResponse.json({error:"কোনো Active key নেই"},{status:400});
 const px="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
 const body=new URLSearchParams();body.set("image",px);
 try{const r=await fetch(`https://api.imgbb.com/1/upload?key=${k}`,{method:"POST",body});const j=await r.json();
  if(!r.ok||!j?.data?.url){const m=String(j?.error?.message||r.status);await v.a.db.doc("apiMeta/imgbb").set({lastError:m,lastErrorAt:new Date()},{merge:true});return NextResponse.json({ok:false,error:m});}
  await v.a.db.doc("apiMeta/imgbb").set({lastError:"",lastOkAt:new Date()},{merge:true});return NextResponse.json({ok:true});
 }catch(e:any){return NextResponse.json({ok:false,error:String(e?.message||e)});}}
