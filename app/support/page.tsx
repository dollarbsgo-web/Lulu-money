"use client";
import {MessageCircle,Send,Phone,Facebook,Instagram,Mail} from "lucide-react";
import {Shell,Empty} from "@/lib/ui";import {useSettings} from "@/lib/data";
export default function P(){const s=useSettings();
 const wa=s?.whatsapp?(String(s.whatsapp).startsWith("http")?s.whatsapp:`https://wa.me/${String(s.whatsapp).replace(/\D/g,"")}`):"";
 const L:any[]=[[wa,"WhatsApp",MessageCircle],[s?.telegram,"Telegram",Send],[s?.phone&&`tel:${s.phone}`,s?.phone?`ফোন: ${s.phone}`:"ফোন",Phone],[s?.facebook,"Facebook",Facebook],[s?.instagram,"Instagram",Instagram],[s?.email&&`mailto:${s.email}`,s?.email||"ইমেইল",Mail]].filter(x=>x[0]);
 return <Shell back title="সাপোর্ট">{s?.hours&&<p className="text-sm text-slate-500 mt-3">সাপোর্টের সময়: {s.hours}</p>}
  {L.length?<div className="grid gap-3 mt-4">{L.map(([h,t,I]:any)=><a key={t} href={h} target="_blank" rel="noreferrer" className="card p-4 flex items-center gap-3"><span className="w-11 h-11 rounded-full bg-sky-50 text-primary flex items-center justify-center"><I size={20}/></span><b className="text-navy">{t}</b></a>)}</div>:<div className="mt-4"><Empty text="সাপোর্টের যোগাযোগ তথ্য এখনো যোগ করা হয়নি।"/></div>}</Shell>;}
