"use client";
import Crud from "@/components/admin/Crud";import {itemFields,itemSub,draft} from "@/components/admin/fields";import {PageHead} from "@/components/admin/ui";
export default function P(){const c:[string,string][]=[["account","Account Services"]];
 return <div><PageHead title="Account Services" sub="রেডি অ্যাকাউন্ট সার্ভিস"/><Crud col="items" embedded fields={itemFields(c)} filter={r=>r.category==="account"} fixed={{category:"account"}} defaults={{category:"account",availability:"available",active:true,whatsappAfter:true}} sub={itemSub}
  seed={draft(["Payoneer Personal Account","PayPal Personal Account","RedotPay Account","Verified Account Services","Shopify Store LLC Account"],{category:"account",whatsappAfter:true})}/></div>;}
