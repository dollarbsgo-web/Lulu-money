"use client";
import {Loading,Empty} from "@/lib/ui";import {useCol} from "@/lib/data";import {ItemCard} from "./Cards";
export function ItemGrid({cat}:{cat:string}){const d=useCol("items");const l=(d||[]).filter((x:any)=>x.category===cat);
 return d===null?<Loading/>:l.length?<div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">{l.map((p:any)=><ItemCard key={p.id} p={p}/>)}</div>:<div className="mt-4"><Empty text="এখনো কিছু যোগ করা হয়নি।"/></div>;}
