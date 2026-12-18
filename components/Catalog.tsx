"use client";
import {useParams} from "next/navigation";
import {Shell,Img,Loading,Empty} from "@/lib/ui";
import {useCol,useDocData,useSettings} from "@/lib/data";
import {ProductCard,AVAIL} from "./Cards";
export function CatalogList({col,title}:{col:string;title:string}){const d=useCol(col);
 return <Shell back title={title}>{d===null?<Loading/>:d.length?<div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">{d.map((p:any)=><ProductCard key={p.id} p={p} base={"/"+col}/>)}</div>:<div className="mt-4"><Empty text="এখনো কিছু যোগ করা হয়নি।"/></div>}</Shell>;}
export function CatalogDetail({col,btn}:{col:string;btn:string}){
 const {id}=useParams() as any;const p=useDocData(col,id);const s=useSettings();
 if(p===undefined)return <Shell back><Loading/></Shell>;
 if(!p||p.active===false)return <Shell back><div className="mt-4"><Empty text="পাওয়া যায়নি।"/></div></Shell>;
 const msg=`আমি "${p.name}" (ID: ${p.id}) সম্পর্কে জানতে চাই।`;
 const wa=s?.whatsapp?(String(s.whatsapp).startsWith("http")?s.whatsapp:`https://wa.me/${String(s.whatsapp).replace(/\D/g,"")}?text=${encodeURIComponent(msg)}`):"";
 const link=p.contactUrl||wa||s?.telegram||(s?.phone?`tel:${s.phone}`:"");
 const imgs=[p.imageUrl,...(p.images||[])].filter(Boolean);
 const ok=!p.availability||p.availability==="available"||p.availability==="contact";
 return <Shell back title={p.name}><div className="card overflow-hidden mt-4">
  <div className="noscroll flex overflow-x-auto snap-x snap-mandatory">{(imgs.length?imgs:[""]).map((u:string,i:number)=><Img key={i} src={u} alt={p.name} className="w-full shrink-0 snap-center aspect-[4/3]"/>)}</div>
  <div className="p-5"><h2 className="font-bold text-xl text-navy">{p.name}</h2><p className="text-primary font-bold text-xl mt-1">{p.priceLabel||(p.price?`৳${p.price}`:"মূল্য জানতে যোগাযোগ করুন")}</p>
   {p.availability&&<span className="pill bg-slate-100 text-slate-600 inline-block mt-2">{AVAIL[p.availability]||p.availability}</span>}
   {(p.fullDescription||p.shortDescription)&&<p className="text-sm text-slate-600 mt-4 whitespace-pre-line">{p.fullDescription||p.shortDescription}</p>}
   {p.features?.length>0&&<ul className="mt-4 text-sm space-y-1.5 list-disc pl-5">{p.features.map((f:string,i:number)=><li key={i}>{f}</li>)}</ul>}
   {p.terms&&<p className="text-xs text-slate-500 bg-amber-50 rounded-xl p-3 mt-4 whitespace-pre-line">{p.terms}</p>}
   {p.deliveryNote&&<p className="text-xs text-slate-500 mt-3">ডেলিভারি: {p.deliveryNote}</p>}
   <p className="text-[11px] text-slate-400 mt-4">কার্ড নম্বর, CVV, পিন বা ব্যাংকের পাসওয়ার্ড কখনো কাউকে দেবেন না।</p>
   {ok&&link?<a href={link} target="_blank" rel="noreferrer" className="btn mt-4">{btn}</a>:<p className="text-center text-sm text-slate-500 mt-4">এখন অর্ডার নেওয়া হচ্ছে না।</p>}</div></div></Shell>;}
