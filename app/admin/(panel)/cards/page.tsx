"use client";
import {useState} from "react";
import Crud from "@/components/admin/Crud";import {itemFields,itemSub,draft} from "@/components/admin/fields";import {PageHead,Tabs} from "@/components/admin/ui";
export default function P(){const [t,setT]=useState("card_purchase");
 const cats:[string,string][]=[["card_purchase","Virtual Card Products"],["card_account","Virtual Card Account Services"]];
 return <div><PageHead title="Virtual Cards" sub="দুটি আলাদা বিভাগ"/><Tabs tabs={cats} v={t} set={setT}/>
  <Crud key={t} col="items" embedded fields={itemFields(cats.filter(c=>c[0]===t))} filter={r=>r.category===t} fixed={{category:t}} defaults={{category:t,availability:"available",active:true,whatsappAfter:true}} sub={itemSub}
   seed={draft(t==="card_purchase"?["RedotPay","Pypl","PST.net","Fyorin","Bankera","CashApp","EZ Card","Neo","Mooncard"]:["RedotPay Account","PayPal Account","Payoneer Account"],{category:t,whatsappAfter:true})}/></div>;}
