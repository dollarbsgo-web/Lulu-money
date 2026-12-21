"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {ArrowDownToLine,ArrowUpFromLine,CreditCard,Receipt,Percent,Headphones,Eye,EyeOff,Plus,Minus,Info,LayoutGrid} from "lucide-react";
import {Shell,Img,Sec,Loading,Empty,S,taka,Badge} from "@/lib/ui";
import {useCol,useSettings,useBalance,useMyOrders} from "@/lib/data";import {useAuth} from "@/lib/auth";
import {DollarCard,ItemCard} from "@/components/Cards";import {Safe} from "@/components/Safe";import {CATS} from "@/lib/cats";
function WalletCard(){
 const {user,loading}=useAuth();const b=useBalance(user?.uid);const o=useMyOrders(user?.uid);const [hide,setHide]=useState(false);
 useEffect(()=>{try{setHide(localStorage.getItem("hidebal")==="1");}catch{}},[]);
 const tg=()=>{const v=!hide;setHide(v);try{localStorage.setItem("hidebal",v?"1":"0");}catch{}};
 const pend=(o||[]).filter((x:any)=>x.orderType==="deposit"&&["pending","processing","need_info"].includes(x.status)).reduce((a:number,x:any)=>a+(x.amountPoisha||0),0);
 const sh=(v:number)=>hide?"৳ ••••":taka(v);
 if(loading)return <div className="h-40 rounded-3xl bg-slate-200 animate-pulse mt-4"/>;
 if(!user)return <div className="rounded-3xl bg-gradient-to-br from-navy to-primary text-white p-5 mt-4 shadow-card"><b className="text-lg">আপনার ওয়ালেট</b><p className="text-sm text-white/80 mt-1">লগইন করে ব্যালেন্স, ডিপোজিট ও উইথড্র ব্যবহার করুন।</p><div className="grid grid-cols-2 gap-3 mt-4"><Link href="/login" className="rounded-xl bg-white text-navy font-semibold py-2.5 text-center">লগইন</Link><Link href="/signup" className="rounded-xl bg-white/15 font-semibold py-2.5 text-center">সাইন আপ</Link></div></div>;
 return <div className="rounded-3xl bg-gradient-to-br from-navy via-[#0a5c6b] to-primary text-white p-5 mt-4 shadow-card">
  <div className="flex justify-between items-center"><span className="text-sm text-white/80">Available Balance</span><button onClick={tg} aria-label="ব্যালেন্স দেখান/লুকান" className="text-white/80">{hide?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
  <p className="text-4xl font-extrabold mt-1">{sh(b?.available||0)}</p>
  <div className="grid grid-cols-2 gap-3 mt-3 text-xs"><div className="bg-white/12 rounded-xl p-2.5 bg-white/10"><p className="text-white/70">Pending ডিপোজিট</p><b className="text-sm">{sh(pend)}</b></div><div className="rounded-xl p-2.5 bg-white/10"><p className="text-white/70">Reserved (উইথড্র)</p><b className="text-sm">{sh(b?.reserved||0)}</b></div></div>
  <div className="grid grid-cols-2 gap-3 mt-4"><Link href="/deposit" className="rounded-xl bg-white text-navy font-semibold py-2.5 flex items-center justify-center gap-1"><Plus size={16}/>Deposit</Link><Link href="/withdraw" className="rounded-xl bg-white/15 font-semibold py-2.5 flex items-center justify-center gap-1"><Minus size={16}/>Withdraw</Link></div></div>;}
function Recent(){const {user}=useAuth();const o=useMyOrders(user?.uid);if(!user||!o||!o.length)return null;
 return <Sec title="সাম্প্রতিক কার্যক্রম" href="/orders"><div className="grid gap-2">{o.slice(0,4).map((x:any)=><Link key={x.id} href={`/orders/${x.id}`} className="card p-3 flex items-center gap-3"><div className="flex-1 min-w-0"><b className="text-navy block truncate">{S(x.itemSnapshot?.name)}</b><p className="text-xs text-slate-500">#{x.id.slice(0,8).toUpperCase()} • {x.createdAt?.seconds?new Date(x.createdAt.seconds*1000).toLocaleDateString():"এইমাত্র"}</p></div><b className="text-sm text-navy">{taka(x.totalPoisha)}</b><Badge s={x.status}/></Link>)}</div></Sec>;}
export default function Home(){
 const banners=useCol("banners"),tiles=useCol("tiles"),wallets=useCol("wallets"),items=useCol("items"),offers=useCol("offers"),notices=useCol("notices");
 const s=useSettings();const ref=useRef<HTMLDivElement>(null);const [n,setN]=useState(0);const count=banners?.length||0;
 useEffect(()=>{if(count<2)return;const t=setInterval(()=>{const el=ref.current;if(!el||!el.clientWidth)return;const nx=(Math.round(el.scrollLeft/el.clientWidth)+1)%count;el.scrollTo({left:el.clientWidth*nx,behavior:"smooth"});},4500);return()=>clearInterval(t);},[count]);
 const def:any[]=[["/buy","Buy",ArrowDownToLine],["/sell","Sell",ArrowUpFromLine],["/deposit","Deposit",Plus],["/withdraw","Withdraw",Minus],["/cards","কার্ড",CreditCard],["/offers","অফার",Percent],["/orders","লেনদেন",Receipt],["/support","সাপোর্ট",Headphones]];
 const T:any[]=tiles&&tiles.length?tiles.map((t:any)=>[S(t.href)||"/",S(t.title),null,S(t.iconUrl)]):def.map(d=>[...d,""]);
 let upd="";try{if(s?.ratesUpdatedAt?.seconds)upd=new Date(s.ratesUpdatedAt.seconds*1000).toLocaleString();}catch{}
 const buyW=(wallets||[]).filter((w:any)=>w.buyEnabled),sellW=(wallets||[]).filter((w:any)=>w.sellEnabled);
 return <Shell>
  <Safe name="ওয়ালেট"><WalletCard/></Safe>
  <Safe name="মেনু"><div className="grid grid-cols-4 gap-3 mt-5">{T.map((t:any,k:number)=>{const I=t[2];return <Link key={k} href={t[0]} className="flex flex-col items-center text-center gap-1.5"><span className="w-14 h-14 rounded-2xl bg-white shadow-card text-primary flex items-center justify-center overflow-hidden">{t[3]?<Img src={t[3]} alt={t[1]} className="w-full h-full"/>:I?<I size={24}/>:null}</span><span className="text-[11px] font-semibold text-navy leading-tight">{t[1]}</span></Link>;})}</div></Safe>
  <Safe name="ব্যানার"><div className="mt-5">{banners===null?<Loading/>:count>0&&<><div ref={ref} onScroll={e=>{const el=e.currentTarget;setN(Math.round(el.scrollLeft/(el.clientWidth||1)));}} className="noscroll flex overflow-x-auto snap-x snap-mandatory rounded-2xl shadow-card">
   {banners.map((b:any)=>{const c=<div className="relative w-full shrink-0 snap-center aspect-[16/7]"><Img src={S(b.imageUrl)} alt={S(b.title)} className="w-full h-full"/>{(S(b.title)||S(b.subtitle))&&<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-white"><b>{S(b.title)}</b><p className="text-xs">{S(b.subtitle)}</p></div>}</div>;
    return S(b.targetUrl)?<a key={b.id} href={S(b.targetUrl)} className="w-full shrink-0 snap-center block">{c}</a>:<div key={b.id} className="w-full shrink-0 snap-center">{c}</div>;})}</div>
   {count>1&&<div className="flex justify-center gap-1.5 mt-2">{banners.map((b:any,i:number)=><span key={b.id} className={`h-1.5 rounded-full transition-all ${i===n?"w-5 bg-primary":"w-1.5 bg-slate-300"}`}/>)}</div>}</>}</div></Safe>
  <Safe name="রেট">{(s?.buyRate||s?.sellRate)&&<div className="card p-4 mt-5"><div className="flex justify-between items-center"><b className="text-navy">ডলার এক্সচেঞ্জ রেট</b>{upd&&<span className="text-[11px] text-slate-400">আপডেট: {upd}</span>}</div>
   <div className="grid grid-cols-2 gap-3 mt-3 text-center"><div className="bg-teal-50 rounded-xl p-3"><p className="text-xs text-slate-500">Buy Rate</p><b className="text-2xl text-primary">৳{S(s.buyRate)}</b><p className="text-[11px] text-slate-500">প্রতি USD{s.minBuy?` • সর্বনিম্ন $${S(s.minBuy)}`:""}</p></div>
   <div className="bg-violet/10 rounded-xl p-3"><p className="text-xs text-slate-500">Sell Rate</p><b className="text-2xl text-violet">৳{S(s.sellRate)}</b><p className="text-[11px] text-slate-500">প্রতি USD{s.minSell?` • সর্বনিম্ন $${S(s.minSell)}`:""}</p></div></div></div>}</Safe>
  <Safe name="অফার">{offers&&offers.length>0&&<Sec title="অফার" href="/offers"><div className="noscroll flex gap-3 overflow-x-auto snap-x">{offers.map((o:any)=><div key={o.id} className="card overflow-hidden shrink-0 w-72 snap-start">{o.imageUrl&&<Img src={S(o.imageUrl)} alt={S(o.title)} className="w-full aspect-[16/7]"/>}<div className="p-3"><b className="text-navy block truncate">{S(o.title)}</b><p className="text-xs text-slate-500 line-clamp-2">{S(o.description)}</p>{S(o.href)?<a href={S(o.href)} className="text-primary text-sm font-semibold mt-1 inline-block">দেখুন</a>:<Link href="/offers" className="text-primary text-sm font-semibold mt-1 inline-block">বিস্তারিত</Link>}</div></div>)}</div></Sec>}</Safe>
  <Safe name="কার্যক্রম"><Recent/></Safe>
  <Safe name="ডলার কেনা"><Sec title="ডলার কিনুন" href="/buy">{wallets===null?<Loading/>:buyW.length?<div className="grid gap-3 md:grid-cols-2">{buyW.slice(0,4).map((w:any)=><DollarCard key={w.id} w={w} type="buy"/>)}</div>:<Empty text="এখনো কোনো সার্ভিস যোগ করা হয়নি।"/>}</Sec></Safe>
  <Safe name="ডলার বিক্রি">{sellW.length>0&&<Sec title="ডলার বিক্রি করুন" href="/sell"><div className="grid gap-3 md:grid-cols-2">{sellW.slice(0,4).map((w:any)=><DollarCard key={w.id} w={w} type="sell"/>)}</div></Sec>}</Safe>
  {Object.keys(CATS).map(c=>{const l=(items||[]).filter((x:any)=>x.category===c);return l.length>0&&<Safe key={c} name={c}><Sec title={CATS[c].t} href={`/c/${c}`}><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{l.slice(0,4).map((p:any)=><ItemCard key={p.id} p={p}/>)}</div></Sec></Safe>;})}
  <Safe name="নোটিশ">{notices&&notices.length>0&&<Sec title="গুরুত্বপূর্ণ নোটিশ"><div className="grid gap-3">{notices.map((x:any)=><div key={x.id} className="card p-4 border-l-4 border-l-amber-400 flex gap-3"><Info className="text-amber-500 shrink-0"/><div><b className="text-navy">{S(x.title)}</b><p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{S(x.body)}</p></div></div>)}</div></Sec>}</Safe>
  <Link href="/services" className="btn2 mt-6"><LayoutGrid size={17}/>সব সার্ভিস দেখুন</Link>
 </Shell>;}
