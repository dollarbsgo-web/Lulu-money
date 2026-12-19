"use client";
import {Shell,Loading,Empty} from "@/lib/ui";import {useCol} from "@/lib/data";import {DollarCard} from "@/components/Cards";
export default function P(){const w=useCol("wallets");const l=(w||[]).filter((x:any)=>x.sellEnabled);
 return <Shell back title="ডলার বিক্রি করুন">{w===null?<Loading/>:l.length?<div className="grid gap-3 mt-4 md:grid-cols-2">{l.map((x:any)=><DollarCard key={x.id} w={x} type="sell"/>)}</div>:<div className="mt-4"><Empty text="এখনো কোনো সার্ভিস যোগ করা হয়নি।"/></div>}</Shell>;}
