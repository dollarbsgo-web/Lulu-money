import {NextResponse} from "next/server";
import {verifyAdmin} from "@/lib/server";
export const runtime="nodejs";
export async function POST(req:Request){
 const v=await verifyAdmin(req);if(v.err)return NextResponse.json({error:v.err},{status:v.status});
 const {a}=v;const b=await req.json().catch(()=>({}));
 const title=String(b.title||"").slice(0,120),body=String(b.body||"").slice(0,400);
 if(!title||!body)return NextResponse.json({error:"টাইটেল ও মেসেজ দিন"},{status:400});
 const uids:string[]|null=Array.isArray(b.uids)?b.uids.map(String):null;
 const snap=await a.db.collection("pushTokens").where("enabled","==",true).get();
 let toks=snap.docs.map((d:any)=>({t:d.id,uid:d.data().uid}));
 if(uids)toks=toks.filter((x:any)=>uids.includes(x.uid));
 // যারা অ্যাকাউন্টে নোটিফিকেশন বন্ধ করেছে তাদের বাদ
 const real=[...new Set(toks.map((x:any)=>x.uid).filter((u:string)=>u&&u!=="guest"))] as string[];
 const off=new Set<string>();
 for(let i=0;i<real.length;i+=100){const ds=await a.db.getAll(...real.slice(i,i+100).map((u:string)=>a.db.doc(`users/${u}`)));ds.forEach((d:any)=>{if(d.exists&&d.data().notificationEnabled===false)off.add(d.id);});}
 toks=toks.filter((x:any)=>!off.has(x.uid));
 let sent=0,failed=0;const bad:string[]=[];
 for(let i=0;i<toks.length;i+=500){const ch=toks.slice(i,i+500);
  const r=await a.msg.sendEachForMulticast({tokens:ch.map((x:any)=>x.t),data:{title,body,url:String(b.url||"/"),icon:String(b.image||"")}});
  sent+=r.successCount;failed+=r.failureCount;
  r.responses.forEach((x:any,j:number)=>{if(!x.success&&String(x.error?.code).includes("registration-token-not-registered"))bad.push(ch[j].t);});}
 await Promise.all(bad.map(t=>a.db.doc(`pushTokens/${t}`).delete().catch(()=>{})));
 return NextResponse.json({sent,failed,total:toks.length});}
