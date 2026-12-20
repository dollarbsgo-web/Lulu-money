"use client";
import {useState} from "react";
import Crud from "@/components/admin/Crud";import {itemFields,itemSub} from "@/components/admin/fields";import {PageHead,Tabs} from "@/components/admin/ui";import {CATS} from "@/lib/cats";
export default function P(){const cats:[string,string][]=Object.keys(CATS).map(k=>[k,CATS[k].t]);const [t,setT]=useState("all");
 return <div><PageHead title="All Products & Services" sub="সব সার্ভিস এক জায়গায়। Delete করলে আর্কাইভ হয়, পুরনো অর্ডার নষ্ট হয় না।"/><Tabs tabs={[["all","সব"],...cats]} v={t} set={setT}/>
  <Crud key={t} col="items" embedded fields={itemFields(t==="all"?cats:cats.filter(c=>c[0]===t))} filter={r=>t==="all"||r.category===t} defaults={{category:t==="all"?"digital":t,availability:"available",active:true}} fixed={t==="all"?{}:{category:t}} sub={r=>`${CATS[r.category]?.t||r.category} • ${itemSub(r)} • ID ${r.id.slice(0,6)}`}/></div>;}
