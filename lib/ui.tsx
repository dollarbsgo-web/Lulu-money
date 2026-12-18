"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useState,ReactNode} from "react";
import {Home,ClipboardList,Headphones,User,ArrowLeft,Loader2,Phone,Facebook,Instagram,Mail,Send,MessageCircle} from "lucide-react";
import {doc,setDoc} from "firebase/firestore";
import {db} from "./firebase";
import {useSettings} from "./data";
import {useAuth,normPhone,validPhone} from "./auth";
import {Safe} from "../components/Safe";
export const taka=(p:number)=>"৳"+((p||0)/100).toLocaleString("en-IN",{maximumFractionDigits:2});
export const STATUS:any={pending:["অপেক্ষমাণ","bg-amber-100 text-amber-700"],processing:["প্রক্রিয়াধীন","bg-blue-100 text-blue-700"],completed:["সম্পন্ন","bg-green-100 text-green-700"],rejected:["বাতিল","bg-red-100 text-red-700"],need_info:["তথ্য প্রয়োজন","bg-purple-100 text-purple-700"]};
export const Badge=({s}:{s:string})=>{const x=STATUS[s]||[s,"bg-slate-100"];return <span className={`pill ${x[1]}`}>{x[0]}</span>;};
export function Img({src,alt,className=""}:{src?:string;alt?:string;className?:string}){
 const [bad,setBad]=useState(false);
 if(!src||bad)return <div className={`bg-slate-200 flex items-center justify-center text-slate-400 font-bold ${className}`}>{(alt||"?").slice(0,1)}</div>;
 return <img src={src} alt={alt||""} loading="lazy" onError={()=>setBad(true)} className={`object-cover ${className}`}/>;}
export const Loading=()=><div className="flex justify-center py-16 text-primary"><Loader2 className="animate-spin"/></div>;
export const Empty=({text}:{text:string})=><div className="card p-8 text-center text-slate-500 text-sm">{text}</div>;
export const Sec=({title,href,children}:{title:string;href?:string;children:ReactNode})=>
 <section className="px-4 mt-6"><div className="flex justify-between items-center mb-3"><h2 className="font-bold text-navy text-lg">{title}</h2>{href&&<Link href={href} className="text-primary text-sm font-semibold">সব দেখুন</Link>}</div>{children}</section>;
export const Step=({n,title,children}:{n:number;title:string;children:ReactNode})=>
 <div className="card p-4 mt-4"><div className="flex items-center gap-3 mb-3"><span className="w-7 h-7 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">{n}</span><h3 className="font-bold text-navy">{title}</h3></div>{children}</div>;
export function NeedPhone(){
 const {user}=useAuth();const [p,setP]=useState("");const [e,setE]=useState("");
 const save=async()=>{const n=normPhone(p);if(!validPhone(n))return setE("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
  try{await setDoc(doc(db,"users",user.uid),{phone:n},{merge:true});}catch{setE("সেভ করা যায়নি, আবার চেষ্টা করুন।");}};
 return <div className="card p-4 mt-4"><h3 className="font-bold text-navy mb-1">মোবাইল নম্বর দিন</h3><p className="text-sm text-slate-500 mb-3">অর্ডারের জন্য আপনার নম্বর প্রয়োজন।</p>
  <input className="input" inputMode="numeric" placeholder="01XXXXXXXXX" value={p} onChange={x=>setP(x.target.value)}/>
  {e&&<p className="text-red-600 text-sm mt-2">{e}</p>}<button className="btn mt-3" onClick={save}>নম্বর সংরক্ষণ করুন</button></div>;}
export function Shell({children,title,back}:{children:ReactNode;title?:string;back?:boolean}){
 const s=useSettings();const {user,profile}=useAuth();const r=useRouter();const path=usePathname();
 useEffect(()=>{document.title=String(s?.brandName||"DigiDollar");},[s]);
 const nav:any[]=[["/","হোম",Home],["/orders","অর্ডার",ClipboardList],["/support","সাপোর্ট",Headphones],[user?"/account":"/login","অ্যাকাউন্ট",User]];
 const on=(h:string)=>h==="/"?path==="/":path.startsWith(h)||(h==="/login"&&path==="/signup");
 const brand=String(s?.brandName||"DigiDollar");
 const L=(u?:string,I?:any)=>u?<a href={u} target="_blank" rel="noreferrer" className="w-11 h-11 rounded-xl border border-white/20 flex items-center justify-center text-white"><I size={20}/></a>:null;
 return <div className="min-h-screen bg-bg"><div className="mx-auto max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-bg min-h-screen pb-24 relative">
  <header className="sticky top-0 z-30 bg-white/95 backdrop-blur flex items-center justify-between px-4 py-2 shadow-sm">
   <Link href="/" className="flex items-center">{s?.logoUrl?<img src={s.logoUrl} alt={brand} className="h-12 max-w-[190px] object-contain"/>:<span className="text-[28px] font-extrabold tracking-tight text-navy leading-none">{brand.replace(/dollar$/i,"")}<span className="text-primary">{/dollar$/i.test(brand)?"Dollar":""}</span></span>}</Link>
   <Link href={user?"/account":"/login"} className="w-11 h-11 rounded-full bg-indigo-500 text-white font-bold flex items-center justify-center">{user?(profile?.name||"U").slice(0,1).toUpperCase():<User size={20}/>}</Link>
  </header>
  {(back||title)&&<div className="flex items-center gap-3 px-4 pt-4">{back&&<button onClick={()=>r.back()} className="w-10 h-10 rounded-full bg-white shadow-card flex items-center justify-center" aria-label="পিছনে"><ArrowLeft size={20}/></button>}<h1 className="font-bold text-xl text-navy">{title}</h1></div>}
  <main className="px-4 pb-6"><Safe name="পেজ">{children}</Safe></main>
  <Safe name="ফুটার"><footer className="bg-navy text-white mt-8 px-5 py-8 rounded-t-3xl">
   <h3 className="font-bold text-lg">যোগাযোগ</h3><p className="text-sm text-slate-300 mt-1">যেকোনো সমস্যায় আমাদের সাপোর্টে যোগাযোগ করুন।</p>
   <div className="flex gap-3 mt-4">{L(s?.facebook,Facebook)}{L(s?.instagram,Instagram)}{s?.email&&L("mailto:"+s.email,Mail)}{L(s?.telegram,Send)}</div>
   <div className="mt-5 grid gap-3">{s?.whatsapp&&<a href={String(s.whatsapp).startsWith("http")?s.whatsapp:`https://wa.me/${String(s.whatsapp).replace(/\D/g,"")}`} target="_blank" rel="noreferrer" className="border border-white/25 rounded-xl p-3 flex items-center gap-3"><MessageCircle/><span>WhatsApp হেল্পলাইন{s.hours?` [${s.hours}]`:""}</span></a>}
    {s?.phone&&<a href={`tel:${s.phone}`} className="border border-white/25 rounded-xl p-3 flex items-center gap-3"><Phone/><span>{s.phone}</span></a>}</div>
   <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-300 flex flex-wrap gap-x-4 gap-y-1"><Link href="/terms">শর্তাবলি</Link><Link href="/privacy">গোপনীয়তা নীতি</Link><span>{String(s?.footerText||`© ${new Date().getFullYear()} ${brand}। সর্বস্বত্ব সংরক্ষিত।`)}</span></div>
  </footer></Safe>
  <Link href="/support" className="fixed right-3 bottom-20 z-30 flex items-center gap-2"><span className="bg-red-600 text-white text-sm px-3 py-2 rounded-md shadow">সাহায্য লাগবে?</span><span className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg"><Phone size={20}/></span></Link>
  <nav className="fixed bottom-0 inset-x-0 z-40"><div className="mx-auto max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-white border-t grid grid-cols-4">
   {nav.map(([h,l,I])=><Link key={l} href={h} className={`py-2.5 flex flex-col items-center text-xs gap-1 ${on(h)?"text-primary font-bold":"text-navy"}`}><I size={22}/>{l}</Link>)}
  </div></nav></div></div>;}
