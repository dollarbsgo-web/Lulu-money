"use client";
import {useState} from "react";
import {Shell} from "@/lib/ui";import {ItemGrid} from "@/components/ItemList";
export default function P(){const [t,setT]=useState("card_purchase");
 const T=[["card_purchase","ভার্চুয়াল কার্ড কিনুন"],["card_account","কার্ড অ্যাকাউন্ট সার্ভিস"]];
 return <Shell back title="ভার্চুয়াল কার্ড"><div className="grid grid-cols-2 gap-2 mt-4 bg-white rounded-2xl p-1 shadow-card">{T.map(([k,l])=><button key={k} onClick={()=>setT(k)} className={`py-2.5 rounded-xl text-sm font-semibold ${t===k?"bg-primary text-white":"text-navy"}`}>{l}</button>)}</div><ItemGrid cat={t}/></Shell>;}
