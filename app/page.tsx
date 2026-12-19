"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {ArrowDownToLine,ArrowUpFromLine,CreditCard,Wallet,Megaphone,Globe,Headphones,LayoutGrid,Info} from "lucide-react";
import {Shell,Img,Sec,Loading,Empty,S} from "@/lib/ui";
import {useCol,useSettings} from "@/lib/data";
import {DollarCard,ItemCard} from "@/components/Cards";
import {Safe} from "@/components/Safe";
import {CATS} from "@/lib/cats";
export default function Home(){
 const banners=useCol("banners"),tiles=useCol("tiles"),wallets=useCol("wallets"),items=useCol("items"),offers=useCol("offers"),notices=useCol("notices");
 const s=useSettings();const ref=useRef<HTMLDivElement>(null);const [n,setN]=useState(0);const count=banners?.length||0;
 useEffect(()=>{if(count<2)return;const t=setInterval(()=>{const el=ref.current;if(!el||!el.clientWidth)return;const nx=(Math.round(el.scrollLeft/el.clientWidth)+1)%count;el.scrollTo({left:el.clientWidth*nx,behavior:"smooth"});},4500);return()=>clearInterval(t);},[count]);
 const def:any[]=[["/buy","ডলার কিনুন",ArrowDownToLine],["/sell","ডলার বিক্রি",ArrowUpFromLine],["/cards","কার্ড",CreditCard],["/wallet","ওয়ালেট",Wallet],["/c/ads","Ads Top-up",Megaphone],["/c/intl","International",Globe],["/support","সাপোর্ট",Headphones],["/services","সব সার্ভিস",LayoutGrid]];
 const T:any[]=tiles&&tiles.length?tiles.map((t:any)=>[S(t.href)||"/",S(t.title),null,S(t.iconUrl)]):def.map(d=>[...d,""]);
 let upd="";try{if(s?.ratesUpdatedAt?.seconds)upd=new Date(s.ratesUpdatedAt.seconds*1000).toLocaleString();}catch{}
 const buyW=(wallets||[]).filter((w:any)=>w.buyEnabled),sellW=(wallets||[]).filter((w:any)=>w.sellEnabled);
 const link=(u:string)=>u.startsWith("/")?u:u;
 return <Shell>
  <Safe name="ব্যানার"><div className="mt-4">{banners===null?<Loading/>:count>0&&<><div ref={ref} onScroll={e=>{const el=e.currentTarget;setN(Math.round(el.scrollLeft/(el.clientWidth||1)));}} className="noscroll flex overflow-x-auto snap-x snap-mandatory rounded-2xl shadow-card">
   {banners.map((b:any)=>{const c=<div className="relative w-full shrink-0 snap-center aspect-[16/7]"><Img src={S(b.imageUrl)} alt={S(b.title)} className="w-full h-full"/>{(S(b.title)||S(b.subtitle))&&<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-white"><b>{S(b.title)}</b><p className="text-xs">{S(b.subtitle)}</p></div>}</div>;
    return S(b.targetUrl)?<a key={b.id} href={link(S(b.targetUrl))} className="w-full shrink-0 snap-center block">{c}</a>:<div key={b.id} className="w-full shrink-0 snap-center">{c}</div>;})}</div>
   {count>1&&<div className="flex justify-center gap-1.5 mt-2">{banners.map((b:any,i:number)=><span key={b.id} className={`h-1.5 rounded-full transition-all ${i===n?"w-5 bg-primary":"w-1.5 bg-slate-300"}`}/>)}</div>}</>}</div></Safe>
  <Safe name="মেনু"><div className="grid grid-cols-4 gap-3 mt-5">{T.map((t:any,k:number)=>{const I=t[2];return <Link key={k} href={t[0]} className="flex flex-col items-center text-center gap-1.5">
   <span className="w-14 h-14 rounded-2xl bg-white shadow-card text-primary flex items-center justify-center overflow-hidden">{t[3]?<Img src={t[3]} alt={t[1]} className="w-full h-full"/>:I?<I size={24}/>:null}</span><span className="text-[11px] font-semibold text-navy leading-tight">{t[1]}</span></Link>;})}</div></Safe>
  <Safe name="রেট">{(s?.buyRate||s?.sellRate)&&<div className="card p-4 mt-6"><div className="flex justify-between items-center"><b className="text-navy">ডলার এক্সচেঞ্জ রেট</b>{upd&&<span className="text-[11px] text-slate-400">আপডেট: {upd}</span>}</div>
   <div className="grid grid-cols-2 gap-3 mt-3 text-center"><div className="bg-blue-50 rounded-xl p-3"><p className="text-xs text-slate-500">Buy Rate</p><b className="text-2xl text-primary">৳{S(s.buyRate)}</b><p className="text-[11px] text-slate-500">প্রতি USD{s.minBuy?` • সর্বনিম্ন $${S(s.minBuy)}`:""}</p></div>
   <div className="bg-green-50 rounded-xl p-3"><p className="text-xs text-slate-500">Sell Rate</p><b className="text-2xl text-green-600">৳{S(s.sellRate)}</b><p className="text-[11px] text-slate-500">প্রতি USD{s.minSell?` • সর্বনিম্ন $${S(s.minSell)}`:""}</p></div></div></div>}</Safe>
  <Safe name="ডলার কেনা"><Sec title="ডলার কিনুন" href="/buy">{wallets===null?<Loading/>:buyW.length?<div className="grid gap-3 md:grid-cols-2">{buyW.slice(0,4).map((w:any)=><DollarCard key={w.id} w={w} type="buy"/>)}</div>:<Empty text="এখনো কোনো সার্ভিস যোগ করা হয়নি।"/>}</Sec></Safe>
  <Safe name="ডলার বিক্রি">{sellW.length>0&&<Sec title="ডলার বিক্রি করুন" href="/sell"><div className="grid gap-3 md:grid-cols-2">{sellW.slice(0,4).map((w:any)=><DollarCard key={w.id} w={w} type="sell"/>)}</div></Sec>}</Safe>
  {Object.keys(CATS).map(c=>{const l=(items||[]).filter((x:any)=>x.category===c);return l.length>0&&<Safe key={c} name={c}><Sec title={CATS[c].t} href={`/c/${c}`}><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{l.slice(0,4).map((p:any)=><ItemCard key={p.id} p={p}/>)}</div></Sec></Safe>;})}
  <Safe name="অফার">{offers&&offers.length>0&&<Sec title="বিশেষ অফার"><div className="grid gap-3 md:grid-cols-2">{offers.map((o:any)=><div key={o.id} className="card overflow-hidden">{o.imageUrl&&<Img src={S(o.imageUrl)} alt={S(o.title)} className="w-full aspect-[16/7]"/>}
   <div className="p-4"><b className="text-navy">{S(o.title)}</b><p className="text-sm text-slate-600 mt-1">{S(o.description)}</p>{o.expiresAt?.seconds&&<p className="text-xs text-red-500 mt-1">মেয়াদ: {new Date(o.expiresAt.seconds*1000).toLocaleDateString()}</p>}
   {S(o.href)&&<a href={S(o.href)} className="btn mt-3 !py-2.5">বিস্তারিত দেখুন</a>}</div></div>)}</div></Sec>}</Safe>
  <Safe name="নোটিশ">{notices&&notices.length>0&&<Sec title="গুরুত্বপূর্ণ নোটিশ"><div className="grid gap-3">{notices.map((x:any)=><div key={x.id} className="card p-4 border-l-4 border-l-amber-400 flex gap-3"><Info className="text-amber-500 shrink-0"/><div><b className="text-navy">{S(x.title)}</b><p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{S(x.body)}</p></div></div>)}</div></Sec>}</Safe>
 </Shell>;}
