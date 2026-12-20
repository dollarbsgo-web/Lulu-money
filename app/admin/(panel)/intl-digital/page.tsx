"use client";
import {useState} from "react";
import Crud from "@/components/admin/Crud";import {itemFields,itemSub,draft} from "@/components/admin/fields";import {PageHead,Tabs} from "@/components/admin/ui";
export default function P(){const [t,setT]=useState("intl");const cats:[string,string][]=[["intl","International Payment"],["digital","Digital Services"]];
 return <div><PageHead title="International & Digital Services"/><Tabs tabs={cats} v={t} set={setT}/><Crud key={t} col="items" embedded fields={itemFields(cats.filter(c=>c[0]===t))} filter={r=>r.category===t} fixed={{category:t}} defaults={{category:t,availability:"available",active:true}} sub={itemSub}
  seed={draft(t==="intl"?["International Bank Transfer (USD)","International Bank Transfer (EUR)","Chinese RMB","Alipay","WeChat Pay"]:["ChatGPT Plus","Cloud Hosting Reselling Panel","Domain Reselling","Hosting Reselling"],{category:t})}/></div>;}
