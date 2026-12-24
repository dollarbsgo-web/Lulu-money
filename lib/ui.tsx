"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState,ReactNode} from "react";
import {Home,CreditCard,ClipboardList,Wallet,User,ArrowLeft,Loader2,Bell,BellRing,Phone,Mail,Facebook,MessageCircle,Smartphone,Receipt,Eye,EyeOff,Headphones} from "lucide-react";
import {getMessaging,onMessage,isSupported} from "firebase/messaging";
import {app} from "./firebase";
import {useToast} from "../components/Toast";
import {doc,setDoc} from "firebase/firestore";
import {db} from "./firebase";
import {useSettings,useBalance,useNotifs} from "./data";
import {useAuth,normPhone,validPhone} from "./auth";
import {Safe} from "../components/Safe";
import {Avatar} from "../components/Avatar";
import {enablePush} from "./push";import {useBal} from "./bal";import {useLang} from "./i18n";
import {trackVisit} from "./track";
export const S=(v:any)=>v==null||typeof v==="object"?"":String(v);
export const taka=(p:number)=>"৳"+((p||0)/100).toLocaleString("en-IN",{maximumFractionDigits:2});
export const waLink=(s:any,msg?:string)=>`https://wa.me/${S(s?.whatsapp).replace(/\D/g,"")}${msg?`?text=${encodeURIComponent(msg)}`:""}`;
export const STATUS:any={pending:["অপেক্ষমাণ","bg-amber-100 text-amber-700"],processing:["প্রসেসিং","bg-blue-100 text-blue-700"],completed:["সম্পন্ন","bg-green-100 text-green-700"],rejected:["বাতিল","bg-red-100 text-red-700"],need_info:["তথ্য প্রয়োজন","bg-purple-100 text-purple-700"]};
export const Badge=({s}:{s:string})=>{const x=STATUS[s]||[s,"bg-slate-100"];return <span className={`pill ${x[1]}`}>{x[0]}</span>;};
export function Img({src,alt,className=""}:{src?:string;alt?:string;className?:string}){
 const [bad,setBad]=useState(false);
 if(!src||bad)return <div className={`bg-slate-200 flex items-center justify-center text-slate-400 font-bold ${className}`}>{(alt||"?").slice(0,1)}</div>;
 return <img src={src} alt={alt||""} loading="lazy" onError={()=>setBad(true)} className={`object-cover ${className}`}/>;}
export const Loading=()=><div className="flex justify-center py-16 text-primary"><Loader2 className="animate-spin"/></div>;
export const Empty=({text}:{text:string})=><div className="card p-8 text-center text-slate-500 text-sm">{text}</div>;
export const Sec=({title,href,children}:{title:string;href?:string;children:ReactNode})=>
 <section className="mt-7"><div className="flex justify-between items-center mb-3"><h2 className="font-bold text-navy text-lg">{title}</h2>{href&&<Link href={href} className="text-primary text-sm font-semibold">সব দেখুন</Link>}</div>{children}</section>;
export const Step=({n,title,children}:{n:number;title:string;children:ReactNode})=>
 <div className="card p-4 mt-4"><div className="flex items-center gap-3 mb-3"><span className="w-7 h-7 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">{n}</span><h3 className="font-bold text-navy">{title}</h3></div>{children}</div>;
export function NeedPhone(){
 const {user}=useAuth();const [p,setP]=useState("");const [e,setE]=useState("");
 const save=async()=>{const n=normPhone(p);if(!validPhone(n))return setE("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
  try{await setDoc(doc(db,"users",user.uid),{phone:n},{merge:true});}catch{setE("সেভ করা যায়নি, আবার চেষ্টা করুন।");}};
 return <div className="card p-4 mt-4"><h3 className="font-bold text-navy mb-1">মোবাইল নম্বর দিন</h3><p className="text-sm text-slate-500 mb-3">অর্ডারের জন্য আপনার নম্বর প্রয়োজন।</p>
  <input className="input" inputMode="numeric" placeholder="01XXXXXXXXX" value={p} onChange={x=>setP(x.target.value)}/>
  {e&&<p className="text-red-600 text-sm mt-2">{e}</p>}<button className="btn mt-3" onClick={save}>নম্বর সংরক্ষণ করুন</button></div>;}
export function Logo({h=44,dark=false}:{h?:number;dark?:boolean}){const s=useSettings();const b=S(s.brandName)||"Lulu Money";
 return s.logoUrl?<img src={S(s.logoUrl)} alt={b} style={{height:h,width:h}} className="rounded-2xl object-cover shadow-sm"/>:<span style={{width:h,height:h,fontSize:h*0.5}} className="rounded-2xl bg-gradient-to-br from-primary to-aqua text-white font-extrabold flex items-center justify-center shadow-sm">{b.slice(0,1)}</span>;}
export function Brand({h=40,dark=false}:{h?:number;dark?:boolean}){const s=useSettings();const b=S(s.brandName)||"Lulu Money";return <span className="flex items-center gap-2.5 min-w-0"><Logo h={h} dark={dark}/><b className={`truncate font-extrabold text-[17px] ${dark?"text-white":"text-navy"}`}>{b}</b></span>;}
function NotifPrompt(){const {user}=useAuth();const [open,setOpen]=useState(false);const [e,setE]=useState("");const [b,setB]=useState(false);
 useEffect(()=>{try{if(typeof Notification==="undefined"||Notification.permission!=="default"||localStorage.getItem("nd"))return;}catch{return;}
  const w:any=window;if(!w.__t0)w.__t0=Date.now();if(w.__shown)return;
  const t=setTimeout(()=>{if(!w.__shown){w.__shown=1;setOpen(true);}},Math.max(0,60000-(Date.now()-w.__t0)));return()=>clearTimeout(t);},[]);
 if(!open)return null;
 const done=()=>{setOpen(false);window.dispatchEvent(new Event("nd-change"));};
 const allow=async()=>{setE("");setB(true);try{await enablePush(user?.uid||"guest");done();}catch(x:any){setE(x.message);}finally{setB(false);}};
 const cancel=()=>{try{localStorage.setItem("nd",String(Date.now()));}catch{}done();};
 return <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4"><div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center">
  <span className="w-16 h-16 mx-auto rounded-full bg-teal-50 text-primary flex items-center justify-center"><BellRing size={30}/></span>
  <h2 className="font-bold text-xl text-navy mt-3">নোটিফিকেশন চালু করুন</h2>
  <p className="text-sm text-slate-500 mt-2">আমাদের নতুন অফার, ডলার রেট, বিশেষ ডিসকাউন্ট এবং আপনার অর্ডারের আপডেট সরাসরি আপনার মোবাইল বা কম্পিউটারে পেতে নোটিফিকেশন চালু করুন।</p>
  {e&&<p className="text-red-600 text-xs mt-3">{e}</p>}
  <button className="btn mt-4" disabled={b} onClick={allow}>{b?<Loader2 className="animate-spin" size={18}/>:"Allow Notifications"}</button><button className="btn2 mt-3" onClick={cancel}>Cancel</button></div></div>;}
function Header(){const {user,profile}=useAuth();const bal=useBalance(user?.uid);const nt=useNotifs(user?.uid);const {show,toggle}=useBal();const [cnt,setCnt]=useState(0);
 useEffect(()=>{const f=()=>{try{const rd=new Set<string>(JSON.parse(localStorage.getItem("nread")||"[]"));setCnt((nt||[]).filter((x:any)=>!rd.has(x.id)).length);}catch{}};f();window.addEventListener("nd-change",f);return()=>window.removeEventListener("nd-change",f);},[nt]);
 return <header className="sticky top-0 z-30 bg-white/95 backdrop-blur flex items-center justify-between gap-2 px-4 py-2.5 shadow-sm" style={{paddingTop:"max(10px,env(safe-area-inset-top))"}}>
  <Link href="/" className="min-w-0"><Brand h={38}/></Link>
  <div className="flex items-center gap-2 shrink-0">
   {user&&<div className="flex items-center gap-1.5 bg-teal-50 text-primary rounded-full pl-3 pr-2 py-1.5 text-sm font-bold"><Link href="/wallet" className="flex items-center gap-1"><Wallet size={15}/>{show?taka(bal?.available||0):"****"}</Link><button type="button" onClick={toggle} aria-label="ব্যালেন্স দেখান/লুকান" className="w-6 h-6 flex items-center justify-center">{show?<EyeOff size={15}/>:<Eye size={15}/>}</button></div>}
   <Link href="/support" className="hidden min-[380px]:flex w-10 h-10 rounded-full bg-slate-100 items-center justify-center text-navy" aria-label="Support" title="Support"><Headphones size={19}/></Link>
   <Link href="/notifications" className="relative w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-navy" aria-label="নোটিফিকেশন"><Bell size={19}/>{cnt>0&&<span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">{cnt>99?"99+":cnt}</span>}</Link>
   {!user&&<Link href="/login" className="rounded-full bg-primary text-white text-sm font-semibold px-4 py-2">লগইন</Link>}
  </div></header>;}
const PAY=[["visa","Visa"],["mastercard","Mastercard"],["dbbl","DBBL Nexus"],["bkash","bKash"],["nagad","Nagad"],["rocket","Rocket"]];
function Footer(){const s=useSettings();const b=S(s.brandName)||"Lulu Money";
 const chip=(k:string,t:string)=><span key={k} className="shrink-0 h-14 px-4 rounded-2xl bg-white text-navy font-bold text-sm flex items-center">{t}</span>;
 const cp=Array.isArray(s.paymentLogos)?s.paymentLogos.filter((x:any)=>x&&x.url):[];
 const mk=(k:string)=>cp.length?cp.map((x:any,i:number)=><img key={k+i} src={S(x.url)} alt={S(x.name)} className="shrink-0 h-14 w-14 rounded-2xl bg-white object-contain"/>):["bkash","nagad","rocket","upay","bank"].map(f=><img key={k+f} src={`/pay/${f}.png`} alt={f} className="shrink-0 h-14 w-14 rounded-2xl bg-white object-contain"/>);
 const ic="w-11 h-11 rounded-xl border border-white/25 flex items-center justify-center text-white";
 const links:[string,string][]=[["About Us","/p/about"],["Privacy Policy","/p/privacy"],["Terms & Conditions","/p/terms"],["Refund Policy","/p/refund"],["Contact Us","/p/contact"],["FAQ","/p/faq"]];
 return <Safe name="ফুটার"><footer className="bg-navy text-white mt-10 rounded-t-3xl overflow-hidden">
  <div className="px-5 pt-7"><Brand h={44} dark/>
   <h3 className="font-bold mt-6 mb-3">Payment Methods</h3></div>
  <div className="overflow-hidden"><div className="marq gap-3 pr-3">{mk("a")}{mk("b")}</div></div>
  <div className="px-5 pb-8"><h3 className="font-bold mt-7">Stay Connected</h3>
   <div className="flex gap-3 mt-3"><a href={FBL(s)} target="_blank" rel="noreferrer" className={ic} aria-label="Facebook"><Facebook size={20}/></a><a href={waLink(s)} target="_blank" rel="noreferrer" className={ic} aria-label="WhatsApp"><MessageCircle size={20}/></a><a href={`mailto:${S(s.email)}`} className={ic} aria-label="Email"><Mail size={20}/></a><a href={S(s.appUrl)} target="_blank" rel="noreferrer" className={ic} aria-label="Google Play"><Smartphone size={20}/></a></div>
   <h3 className="font-bold mt-7">Contact Information</h3>
   <p className="text-sm text-slate-300 mt-2 flex items-center gap-2"><Phone size={15}/>WhatsApp: +{S(s.whatsapp)}</p><p className="text-sm text-slate-300 mt-1 flex items-center gap-2"><Mail size={15}/>{S(s.email)}</p>
   <h3 className="font-bold mt-7">Important Links</h3><div className="grid grid-cols-2 gap-y-2 mt-2 text-sm text-slate-300">{links.map(([t,h])=><Link key={h} href={h}>{t}</Link>)}</div>
   <p className="mt-7 pt-4 border-t border-white/10 text-xs text-slate-400">Copyright © {new Date().getFullYear()} {b}. All Rights Reserved.</p></div></footer></Safe>;}
const FBL=(s:any)=>S(s.facebook);
export function Shell({children,title,back}:{children:ReactNode;title?:string;back?:boolean}){
 const s=useSettings();const {user}=useAuth();const path=usePathname();
 useEffect(()=>{document.title=S(s.brandName)||"Lulu Money";if(s.faviconUrl){let l:any=document.querySelector("link[rel=icon]");if(!l){l=document.createElement("link");l.rel="icon";document.head.appendChild(l);}l.href=S(s.faviconUrl);}},[s]);
 useEffect(()=>{trackVisit();},[]);
 const {sticky}=useToast();
 useEffect(()=>{let un:any;(async()=>{try{if(!(await isSupported()))return;un=onMessage(getMessaging(app),(p:any)=>{const d=p.data||{};const t=p.notification?.title||d.title;if(t)sticky(t,p.notification?.body||d.body||"");window.dispatchEvent(new Event("nd-change"));});}catch{}})();return()=>{try{un&&un();}catch{}};},[]);
 const {profile}=useAuth();
 const {t}=useLang();const nav:any[]=[["/",t("হোম","Home"),Home],["/wallet",t("ওয়ালেট","Wallet"),Wallet],["/orders",t("লেনদেন","Orders"),Receipt],[user?"/account":"/login",t("প্রোফাইল","Profile"),User]];
 const on=(h:string)=>h==="/"?path==="/":path.startsWith(h)||(h==="/login"&&["/signup","/forgot"].includes(path))||(h==="/cards"&&path.startsWith("/c/card"));
 return <div className="min-h-screen bg-bg"><div className="mx-auto max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-bg min-h-screen pb-24 relative">
  <Safe name="হেডার"><Header/></Safe>
  {(back||title)&&<div className="flex items-center gap-3 px-4 pt-4">{back&&<button onClick={()=>history.back()} className="w-10 h-10 rounded-full bg-white shadow-card flex items-center justify-center" aria-label="পিছনে"><ArrowLeft size={20}/></button>}<h1 className="font-bold text-xl text-navy">{title}</h1></div>}
  <main className="px-4 pb-4">{profile?.status==="blocked"?<div className="card p-6 mt-6 text-center text-red-600">আপনার অ্যাকাউন্টটি সাময়িকভাবে বন্ধ আছে। সাপোর্টে যোগাযোগ করুন।</div>:<Safe name="পেজ">{children}</Safe>}</main>
  <Footer/>
  <nav className="fixed bottom-0 inset-x-0 z-40"><div className="mx-auto max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-white border-t grid grid-cols-4">
   {nav.map(([h,l,I])=><Link key={l} href={h} className={`py-2.5 flex flex-col items-center text-[11px] gap-1 ${on(h)?"text-primary font-bold":"text-slate-600"}`}><I size={22}/>{l}</Link>)}</div></nav>
  <NotifPrompt/></div></div>;}
export function AuthShell({children,sub}:{children:ReactNode;sub:string}){
 const s=useSettings();
 useEffect(()=>{document.title=S(s.brandName)||"Lulu Money";},[s]);
 return <div className="min-h-screen bg-gradient-to-b from-navy via-[#0a5c6b] to-primary relative overflow-hidden">
  <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10"/><div className="absolute top-40 -left-24 w-64 h-64 rounded-full bg-cyan-300/10"/>
  <div className="relative max-w-md mx-auto px-5 pt-8 pb-10"><Link href="/" className="text-white/80 text-sm flex items-center gap-1"><ArrowLeft size={16}/>হোমে ফিরুন</Link>
   <div className="text-center mt-6 text-white"><div className="inline-flex bg-white rounded-2xl px-4 py-2 shadow-lg"><Logo h={54}/></div><p className="mt-4 text-white/85 text-sm">{sub}</p></div>
   <div className="bg-white rounded-3xl shadow-2xl p-6 mt-7">{children}</div></div></div>;}
