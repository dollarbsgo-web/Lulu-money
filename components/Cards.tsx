"use client";
import Link from "next/link";
import {Img} from "@/lib/ui";
export const AVAIL:any={available:"চালু আছে",unavailable:"সাময়িক বন্ধ",soon:"শীঘ্রই আসছে",out:"স্টক নেই",contact:"যোগাযোগ করুন"};
export function WalletCard({w}:{w:any}){return <Link href={`/wallets/${w.id}`} className="card p-3 flex gap-3 items-center">
 <Img src={w.logoUrl} alt={w.name} className="w-14 h-14 rounded-xl"/>
 <div className="flex-1 min-w-0"><b className="text-navy block truncate">{w.name}</b>{w.description&&<p className="text-xs text-slate-500 truncate">{w.description}</p>}
 <div className="flex gap-2 mt-1.5 flex-wrap">{w.buyEnabled&&<span className="pill bg-blue-50 text-primary">কিনুন ৳{w.buyRate}</span>}{w.sellEnabled&&<span className="pill bg-green-50 text-green-700">বিক্রি ৳{w.sellRate}</span>}</div></div></Link>;}
export function ProductCard({p,base}:{p:any;base:string}){return <Link href={`${base}/${p.id}`} className="card overflow-hidden block">
 <Img src={p.imageUrl} alt={p.name} className="w-full aspect-[4/3]"/>
 <div className="p-3"><b className="text-navy block truncate">{p.name}</b><div className="flex justify-between items-center mt-1"><span className="text-primary font-bold text-sm">{p.priceLabel||(p.price?`৳${p.price}`:"মূল্য জানতে যোগাযোগ")}</span><span className="text-xs text-primary font-semibold">বিস্তারিত</span></div></div></Link>;}
