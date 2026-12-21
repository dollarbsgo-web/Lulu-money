"use client";
import {MessageCircle,Mail,Facebook,Smartphone,Phone} from "lucide-react";
import {Shell,S,waLink} from "@/lib/ui";import {useSettings} from "@/lib/data";
export default function P(){const s=useSettings();
 const L:any[]=[[waLink(s,"আমার সাহায্য দরকার"),"WhatsApp Support",`+${S(s.whatsapp)}`,MessageCircle],[`mailto:${S(s.email)}`,"Email Support",S(s.email),Mail],...(s.supportPhone?[[`tel:${S(s.supportPhone)}`,"ফোন সাপোর্ট",S(s.supportPhone),Phone]]:[]),[S(s.facebook),"Facebook Page","আমাদের পেজে মেসেজ দিন",Facebook],[S(s.appUrl),"Android App","Google Play থেকে ডাউনলোড",Smartphone]];
 return <Shell back title="সাপোর্ট"><div className="card p-4 mt-4 text-sm text-slate-600">{S(s.supportInstructions)||"যেকোনো সমস্যায় সরাসরি যোগাযোগ করুন। অর্ডারের সমস্যা হলে অর্ডার আইডি জানাবেন।"}{s.hours&&<p className="mt-2 font-semibold text-navy">সময়: {S(s.hours)}</p>}</div>
  <div className="grid gap-3 mt-4">{L.map(([h,t,d,I])=><a key={t} href={h} target="_blank" rel="noreferrer" className="card p-4 flex items-center gap-3"><span className="w-11 h-11 rounded-full bg-teal-50 text-primary flex items-center justify-center"><I size={20}/></span><div><b className="text-navy block">{t}</b><span className="text-xs text-slate-500">{d}</span></div></a>)}</div></Shell>;}
