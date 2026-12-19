"use client";
import Link from "next/link";
import {Img,S} from "@/lib/ui";
export const AVAIL:any={available:"চালু আছে",unavailable:"সাময়িক বন্ধ",soon:"শীঘ্রই আসছে",out:"স্টক নেই",contact:"যোগাযোগ করুন"};
export function DollarCard({w,type}:{w:any;type:"buy"|"sell"}){const ok=(w.availability||"available")==="available";const r=w[type+"Rate"];
 return <div className="card p-3"><div className="flex gap-3 items-center"><Img src={S(w.logoUrl)} alt={S(w.name)} className="w-14 h-14 rounded-xl shrink-0"/>
  <div className="flex-1 min-w-0"><b className="text-navy block truncate">{S(w.name)}</b><p className="text-primary font-bold">৳{S(r)} <span className="text-xs text-slate-500 font-normal">/ প্রতি ডলার</span></p>
  <p className="text-xs text-slate-500">{w.minAmount?`সর্বনিম্ন $${S(w.minAmount)}`:""}{w.maxAmount?` • সর্বোচ্চ $${S(w.maxAmount)}`:""}</p></div></div>
  {ok?<Link href={`/${type}/${w.id}`} className="btn mt-3 !py-2.5">{type==="buy"?"এখনই কিনুন":"এখনই বিক্রি করুন"}</Link>:<p className="mt-3 text-center text-sm text-slate-500 bg-slate-100 rounded-xl py-2.5">{AVAIL[w.availability]||"বন্ধ"}</p>}</div>;}
export function ItemCard({p}:{p:any}){return <Link href={`/i/${p.id}`} className="card overflow-hidden block">
 <Img src={S(p.imageUrl)} alt={S(p.name)} className="w-full aspect-[4/3]"/>
 <div className="p-3"><b className="text-navy block truncate">{S(p.name)}</b><div className="flex justify-between items-center mt-1"><span className="text-primary font-bold text-sm">{S(p.priceLabel)||(p.price?`৳${S(p.price)}`:p.rate?`৳${S(p.rate)} / ${S(p.unit)||"ইউনিট"}`:"মূল্য জানতে যোগাযোগ")}</span><span className="text-xs text-primary font-semibold">বিস্তারিত</span></div></div></Link>;}
