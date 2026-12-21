"use client";
import Link from "next/link";
import {useParams} from "next/navigation";
import {Shell,Img,Loading,Empty,S,waLink} from "@/lib/ui";
import {useDocData,useSettings} from "@/lib/data";import {AVAIL} from "@/components/Cards";import {CATS} from "@/lib/cats";
export default function P(){const {id}=useParams() as any;const p=useDocData("items",id);const s=useSettings();
 if(p===undefined)return <Shell back><Loading/></Shell>;
 if(!p||p.active===false)return <Shell back><div className="mt-4"><Empty text="পাওয়া যায়নি।"/></div></Shell>;
 const imgs=[p.imageUrl,...(Array.isArray(p.images)?p.images:[])].filter(Boolean);const av=p.availability||"available";
 const canOrder=(p.price||p.rate)&&av==="available";
 return <Shell back title={S(p.name)}><div className="card overflow-hidden mt-4">
  <div className="noscroll flex overflow-x-auto snap-x snap-mandatory">{(imgs.length?imgs:[""]).map((u:string,i:number)=><Img key={i} src={S(u)} alt={S(p.name)} className="w-full shrink-0 snap-center aspect-[4/3]"/>)}</div>
  <div className="p-5"><span className="pill bg-teal-50 text-primary">{S(p.type)||CATS[p.category]?.t||""}</span><h2 className="font-bold text-xl text-navy mt-2">{S(p.name)}</h2>
   <p className="text-primary font-bold text-xl mt-1">{S(p.priceLabel)||(p.price?`৳${S(p.price)}`:p.rate?`৳${S(p.rate)} / ${S(p.unit)||"ইউনিট"}`:"মূল্য জানতে যোগাযোগ করুন")}</p>
   {av!=="available"&&<span className="pill bg-slate-100 text-slate-600 inline-block mt-2">{AVAIL[av]||av}</span>}
   {(p.fullDescription||p.shortDescription)&&<p className="text-sm text-slate-600 mt-4 whitespace-pre-line">{S(p.fullDescription)||S(p.shortDescription)}</p>}
   {Array.isArray(p.features)&&p.features.length>0&&<><h3 className="font-bold text-navy mt-4">সুবিধাসমূহ</h3><ul className="mt-2 text-sm space-y-1.5 list-disc pl-5">{p.features.map((f:any,i:number)=><li key={i}>{S(f)}</li>)}</ul></>}
   {p.terms&&<div className="text-xs text-slate-600 bg-amber-50 rounded-xl p-3 mt-4 whitespace-pre-line"><b>শর্তাবলি:</b> {S(p.terms)}</div>}
   {canOrder?<Link href={`/order/${p.id}`} className="btn mt-5">এখনই কিনুন</Link>:<a href={waLink(s,`আমি "${S(p.name)}" (ID: ${p.id}) সম্পর্কে জানতে চাই।`)} target="_blank" rel="noreferrer" className="btn mt-5">WhatsApp-এ যোগাযোগ করুন</a>}
   <p className="text-[11px] text-slate-400 mt-3 text-center">কার্ড নম্বর, CVV, পিন বা ব্যাংকের পাসওয়ার্ড কখনো কাউকে দেবেন না।</p></div></div></Shell>;}
