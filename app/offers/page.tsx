"use client";
import {Shell,Loading,Empty} from "@/lib/ui";import {useCol} from "@/lib/data";import OfferCard from "@/components/OfferCard";
export default function P(){const o=useCol("offers");
 return <Shell back title="অফার">{o===null?<Loading/>:o.length?<div className="grid gap-3 mt-4 sm:grid-cols-2">{o.map((x:any)=><OfferCard key={x.id} o={x} w="w-full"/>)}</div>:<div className="mt-4"><Empty text="এখন কোনো অফার নেই।"/></div>}</Shell>;}
