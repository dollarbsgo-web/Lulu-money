"use client";
import Link from "next/link";
import {ArrowDownToLine,ArrowUpFromLine} from "lucide-react";
import {Shell} from "@/lib/ui";import {CATS} from "@/lib/cats";
export default function P(){const L:any[]=[["/buy","ডলার কিনুন","Binance, Bybit, OKX ইত্যাদি",ArrowDownToLine],["/sell","ডলার বিক্রি","Payoneer, PayPal ইত্যাদি",ArrowUpFromLine],...Object.keys(CATS).map(k=>[`/c/${k}`,CATS[k].t,CATS[k].d,CATS[k].I])];
 return <Shell back title="সব সার্ভিস"><div className="grid gap-3 mt-4 md:grid-cols-2">{L.map(([h,t,d,I])=><Link key={h} href={h} className="card p-4 flex items-center gap-3"><span className="w-12 h-12 rounded-2xl bg-teal-50 text-primary flex items-center justify-center"><I size={22}/></span><div><b className="text-navy block">{t}</b><span className="text-xs text-slate-500">{d}</span></div></Link>)}</div></Shell>;}
