"use client";
import Crud from "@/components/admin/Crud";import {itemFields,itemSub,draft} from "@/components/admin/fields";import {PageHead} from "@/components/admin/ui";
export default function P(){const c:[string,string][]=[["ads","Ads Funding"]];
 return <div><PageHead title="Ads Funding Services" sub="বিজ্ঞাপন প্ল্যাটফর্মে ফান্ডিং। Rate = প্রতি ইউনিটে টাকা, Service Charge = %"/><Crud col="items" embedded fields={itemFields(c)} filter={r=>r.category==="ads"} fixed={{category:"ads"}} defaults={{category:"ads",availability:"available",active:true,unit:"USD",inputLabel:"Ad Account ID"}} sub={itemSub}
  seed={draft(["Meta Ads (Facebook & Instagram)","TikTok Ads","Google Ads","Microsoft Ads","Pinterest Ads"],{category:"ads",unit:"USD",inputLabel:"Ad Account ID"})}/></div>;}
