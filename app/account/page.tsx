"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {doc,setDoc} from "firebase/firestore";
import {Pencil,ClipboardList,Wallet,KeyRound,Bell,Headphones,Info,Shield,FileText,RotateCcw,Mail,LogOut,ChevronRight,Camera} from "lucide-react";
import {db} from "@/lib/firebase";import {uploadProof} from "@/lib/order";
import {Shell,Loading,NeedPhone,S} from "@/lib/ui";import {useAuth} from "@/lib/auth";import {Avatar,AVATARS} from "@/components/Avatar";
import NotifToggle from "@/components/NotifToggle";
export default function P(){const {user,profile,loading,logout}=useAuth();const [pick,setPick]=useState(false);const [name,setName]=useState<string|null>(null);const [m,setM]=useState("");const fr=useRef<HTMLInputElement>(null);
 if(loading)return <Shell><Loading/></Shell>;
 if(!user){if(typeof window!=="undefined")location.href="/login";return <Shell><Loading/></Shell>;}
 const upd=async(d:any)=>{setM("");try{await setDoc(doc(db,"users",user.uid),d,{merge:true});}catch{setM("সেভ করা যায়নি। Firestore Rules Publish করা আছে কিনা দেখুন।");}};
 const photo=async(f?:File)=>{if(!f)return;try{setM("আপলোড হচ্ছে…");const u=await uploadProof(f);await upd({photoUrl:u,avatar:""});setM("");}catch(e:any){setM(e.message);}};
 const created=user.metadata?.creationTime?new Date(user.metadata.creationTime).toLocaleDateString():"";
 const L:any[]=[[()=>setName(profile?.name||""),"Edit Profile",Pencil],["/account/password","Change Password",KeyRound],["/notifications","Notification Settings",Bell],["/orders","My Orders",ClipboardList],["/wallet","Wallet",Wallet],["/support","Support",Headphones],["/p/about","About Us",Info],["/p/privacy","Privacy Policy",Shield],["/p/terms","Terms & Conditions",FileText],["/p/refund","Refund Policy",RotateCcw],["/p/contact","Contact Us",Mail]];
 return <Shell>
  <div className="rounded-3xl bg-gradient-to-b from-navy to-[#0a5c6b] text-white p-6 mt-4 text-center shadow-card"><div className="relative inline-block"><span className="ring-4 ring-white/30 rounded-full inline-block"><Avatar id={profile?.avatar} photoUrl={profile?.photoUrl} name={profile?.name} size={96}/></span>
   <button onClick={()=>setPick(!pick)} className="absolute -right-1 bottom-0 w-9 h-9 rounded-full bg-amber-400 text-navy flex items-center justify-center" aria-label="ছবি পরিবর্তন"><Pencil size={16}/></button></div>
   <h1 className="text-2xl font-bold mt-3">{S(profile?.name)||"ব্যবহারকারী"}</h1><p className="text-white/80 text-sm">{profile?.phone?`+88${profile.phone}`:S(profile?.email)}</p>
   <p className="text-white/60 text-xs mt-1">User ID: {user.uid.slice(0,8).toUpperCase()}</p><span className="inline-block mt-2 pill bg-green-400/20 text-green-300">● Active</span></div>
  {pick&&<div className="card p-4 mt-4"><b className="text-navy">অ্যাভাটার বেছে নিন</b><div className="grid grid-cols-6 gap-2 mt-3">
   <button onClick={()=>upd({avatar:"letter",photoUrl:""})} className="rounded-full"><Avatar name={profile?.name} size={46}/></button>{AVATARS.map((a,i)=><button key={i} onClick={()=>upd({avatar:"a"+i,photoUrl:""})} className="rounded-full"><Avatar id={"a"+i} size={46}/></button>)}</div>
   <button className="btn2 mt-4" onClick={()=>fr.current?.click()}><Camera size={18}/>গ্যালারি থেকে ছবি দিন</button><input ref={fr} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>photo(e.target.files?.[0])}/></div>}
  {m&&<p className="text-sm text-red-600 bg-red-50 rounded-xl p-3 mt-3">{m}</p>}
  <div className="card p-4 mt-4"><h2 className="font-bold text-navy mb-2">ব্যক্তিগত তথ্য</h2>
   {name!==null?<div className="flex gap-2 mb-2"><input className="input" value={name} onChange={e=>setName(e.target.value)}/><button className="px-4 rounded-xl bg-primary text-white" onClick={async()=>{if(name.trim().length>1){await upd({name:name.trim()});setName(null);}}}>সেভ</button></div>:null}
   {[["Full Name",S(profile?.name)||"—"],["Phone Number",profile?.phone||"—"],["Account Created",created||"—"],["User ID",user.uid.slice(0,8).toUpperCase()]].map(([a,b])=><div key={a} className="flex justify-between py-2 border-b border-slate-100 text-sm last:border-0"><span className="text-slate-500">{a}</span><b className="text-navy">{b}</b></div>)}</div>
  <NotifToggle/>{!profile?.phone&&<NeedPhone/>}
  <div className="card mt-4 divide-y divide-slate-100">{L.map(([h,t,I])=>{const c=<><I size={19} className="text-primary"/><span className="flex-1 text-navy font-medium">{t}</span><ChevronRight size={18} className="text-slate-400"/></>;
   return typeof h==="string"?<Link key={t} href={h} className="flex items-center gap-3 p-4">{c}</Link>:<button key={t} onClick={h} className="flex items-center gap-3 p-4 w-full text-left">{c}</button>;})}
   <button onClick={async()=>{await logout();location.href="/login";}} className="flex items-center gap-3 p-4 w-full text-left"><LogOut size={19} className="text-red-500"/><span className="flex-1 text-red-600 font-medium">Logout</span></button></div></Shell>;}
