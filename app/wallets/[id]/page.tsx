"use client";
import Link from "next/link";import {useParams} from "next/navigation";
import {Shell,Img,Loading,Empty} from "@/lib/ui";import {useDocData} from "@/lib/data";import {AVAIL} from "@/components/Cards";
export default function P(){const {id}=useParams() as any;const w=useDocData("wallets",id);
 if(w===undefined)return <Shell back><Loading/></Shell>;
 if(!w||w.active===false)return <Shell back title="ওয়ালেট"><div className="mt-4"><Empty text="ওয়ালেটটি পাওয়া যায়নি।"/></div></Shell>;
 const ok=(w.availability||"available")==="available";
 return <Shell back title={w.name}><div className="card p-5 mt-4 text-center"><Img src={w.logoUrl} alt={w.name} className="w-24 h-24 rounded-2xl mx-auto"/>
  <h2 className="font-bold text-xl text-navy mt-3">{w.name}</h2><span className={`pill mt-2 inline-block ${ok?"bg-green-100 text-green-700":"bg-slate-100 text-slate-600"}`}>{AVAIL[w.availability||"available"]}</span>
  {w.description&&<p className="text-sm text-slate-600 mt-3">{w.description}</p>}
  <div className="grid grid-cols-2 gap-3 mt-4 text-sm">{w.buyEnabled&&<div className="bg-blue-50 rounded-xl p-3"><p className="text-slate-500">কেনার রেট</p><b className="text-primary text-lg">৳{w.buyRate}</b></div>}{w.sellEnabled&&<div className="bg-green-50 rounded-xl p-3"><p className="text-slate-500">বিক্রির রেট</p><b className="text-green-700 text-lg">৳{w.sellRate}</b></div>}</div>
  {(w.minAmount||w.maxAmount)&&<p className="text-xs text-slate-500 mt-3">লিমিট: ${w.minAmount||0} – ${w.maxAmount||"সীমাহীন"}</p>}
  {ok&&<div className="grid gap-3 mt-5">{w.buyEnabled&&<Link href={`/buy/${w.id}`} className="btn">ডলার কিনুন</Link>}{w.sellEnabled&&<Link href={`/sell/${w.id}`} className="btn2">ডলার বিক্রি করুন</Link>}</div>}</div></Shell>;}
