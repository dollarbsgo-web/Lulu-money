"use client";
import {Shell,Img,Loading,Empty,S} from "@/lib/ui";import {useCol} from "@/lib/data";
export default function P(){const o=useCol("offers");
 return <Shell back title="অফার">{o===null?<Loading/>:o.length?<div className="grid gap-3 mt-4 md:grid-cols-2">{o.map((x:any)=><div key={x.id} className="card overflow-hidden">{x.imageUrl&&<Img src={S(x.imageUrl)} alt={S(x.title)} className="w-full aspect-[16/7]"/>}
  <div className="p-4"><span className="pill bg-violet/10 text-violet">{x.discountType==="percent"?`${S(x.discountValue)}% ছাড়`:x.discountValue?`৳${S(x.discountValue)} ছাড়`:"অফার"}</span><b className="block text-navy mt-2">{S(x.title)}</b><p className="text-sm text-slate-600 mt-1">{S(x.description)}</p>
   <p className="text-xs text-slate-400 mt-2">{x.minPurchase?`ন্যূনতম ${S(x.minPurchase)} • `:""}{x.expiresAt?.seconds?`মেয়াদ ${new Date(x.expiresAt.seconds*1000).toLocaleDateString()}`:""}</p>{S(x.href)&&<a href={S(x.href)} className="btn mt-3 !py-2.5">বিস্তারিত দেখুন</a>}</div></div>)}</div>:<div className="mt-4"><Empty text="এখন কোনো অফার নেই।"/></div>}</Shell>;}
