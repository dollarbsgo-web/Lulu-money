"use client";
import {Shell,Loading,Empty} from "@/lib/ui";import {useCol} from "@/lib/data";import {WalletCard} from "@/components/Cards";
export default function P(){const w=useCol("wallets");return <Shell back title="ওয়ালেট সমূহ">{w===null?<Loading/>:w.length?<div className="grid gap-3 mt-4 md:grid-cols-2">{w.map((x:any)=><WalletCard key={x.id} w={x}/>)}</div>:<div className="mt-4"><Empty text="এখনো কোনো ওয়ালেট যোগ করা হয়নি।"/></div>}</Shell>;}
