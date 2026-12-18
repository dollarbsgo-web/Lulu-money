"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {ArrowDownToLine,ArrowUpFromLine,Wallet,CreditCard,Megaphone,Info} from "lucide-react";
import {Shell,Img,Sec,Loading,Empty} from "@/lib/ui";
import {useCol,useSettings} from "@/lib/data";
import {WalletCard,ProductCard} from "@/components/Cards";
export default function Home(){
 const banners=useCol("banners"),tiles=useCol("tiles"),wallets=useCol("wallets"),cards=useCol("cards"),services=useCol("services"),notices=useCol("notices");
 const s=useSettings();const ref=useRef<HTMLDivElement>(null);const [i,setI]=useState(0);
 useEffect(()=>{if(!banners||banners.length<2)return;const t=setInterval(()=>setI(x=>(x+1)%banners.length),4500);return()=>clearInterval(t);},[banners]);
 useEffect(()=>{const el=ref.current;if(el)el.scrollTo({left:el.clientWidth*i,behavior:"smooth"});},[i]);
 const def=[["/wallets","ডলার কিনুন",ArrowDownToLine],["/wallets","ডলার বিক্রি",ArrowUpFromLine],["/wallets","ওয়ালেট",Wallet],["/cards","ভার্চুয়াল কার্ড",CreditCard],["/services","অন্যান্য সার্ভিস",Megaphone]];
 const T=tiles&&tiles.length?tiles.map((t:any)=>[t.href||"/",t.title,null,t.iconUrl]):def.map(d=>[...d,null]);
 const upd=s?.ratesUpdatedAt?.seconds?new Date(s.ratesUpdatedAt.seconds*1000).toLocaleString("bn-BD"):"";
 return <Shell>
  <div className="mt-4">{banners===null?<Loading/>:banners.length>0&&<div ref={ref} className="noscroll flex overflow-x-auto snap-x snap-mandatory rounded-2xl shadow-card" onScroll={e=>{const el=e.currentTarget;setI(Math.round(el.scrollLeft/el.clientWidth));}}>
   {banners.map((b:any)=>{const c=<div className="relative w-full shrink-0 snap-center aspect-[16/7]"><Img src={b.imageUrl} alt={b.title} className="w-full h-full"/>{(b.title||b.subtitle)&&<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-white"><b>{b.title}</b><p className="text-xs">{b.subtitle}</p></div>}</div>;
    return b.targetUrl?<a key={b.id} href={b.targetUrl} className="w-full shrink-0 snap-center block">{c}</a>:<div key={b.id} className="w-full shrink-0 snap-center">{c}</div>;})}</div>}</div>
  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-5">{T.map((t:any,k:number)=>{const I=t[2];return <Link key={k} href={t[0]} className="card p-3 flex flex-col items-center text-center gap-2">
   <span className="w-12 h-12 rounded-full bg-sky-50 text-primary flex items-center justify-center overflow-hidden">{t[3]?<Img src={t[3]} alt={t[1]} className="w-full h-full"/>:I&&<I size={22}/>}</span><span className="text-xs font-semibold text-navy">{t[1]}</span></Link>;})}</div>
  {(s?.buyRate||s?.sellRate)&&<div className="card p-4 mt-5 flex justify-around text-center"><div><p className="text-xs text-slate-500">ডলার কিনুন</p><b className="text-xl text-primary">৳{s.buyRate}</b></div><div className="w-px bg-slate-200"/><div><p className="text-xs text-slate-500">ডলার বিক্রি</p><b className="text-xl text-green-600">৳{s.sellRate}</b></div>{upd&&<p className="absolute"/>}</div>}
  {upd&&<p className="text-[11px] text-slate-400 text-center mt-1">রেট সর্বশেষ হালনাগাদ: {upd}। রেট বাজার অনুযায়ী পরিবর্তন হতে পারে।</p>}
  <Sec title="জনপ্রিয় ওয়ালেট" href="/wallets">{wallets===null?<Loading/>:wallets.length?<div className="grid gap-3 md:grid-cols-2">{wallets.slice(0,6).map((w:any)=><WalletCard key={w.id} w={w}/>)}</div>:<Empty text="এখনো কোনো ওয়ালেট যোগ করা হয়নি।"/>}</Sec>
  {cards&&cards.length>0&&<Sec title="ভার্চুয়াল / ডিজিটাল কার্ড" href="/cards"><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{cards.slice(0,4).map((p:any)=><ProductCard key={p.id} p={p} base="/cards"/>)}</div></Sec>}
  {services&&services.length>0&&<Sec title="অন্যান্য সার্ভিস" href="/services"><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{services.slice(0,4).map((p:any)=><ProductCard key={p.id} p={p} base="/services"/>)}</div></Sec>}
  {notices&&notices.length>0&&<Sec title="গুরুত্বপূর্ণ নোটিশ"><div className="grid gap-3">{notices.map((n:any)=><div key={n.id} className="card p-4 border-l-4 border-l-amber-400 flex gap-3"><Info className="text-amber-500 shrink-0"/><div><b className="text-navy">{n.title}</b><p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{n.body}</p></div></div>)}</div></Sec>}
 </Shell>;}
