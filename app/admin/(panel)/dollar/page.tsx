"use client";
import {useEffect,useState} from "react";
import {collection,doc,onSnapshot,setDoc,serverTimestamp} from "firebase/firestore";
import {db} from "@/lib/firebase";import Crud from "@/components/admin/Crud";import {AV} from "@/components/admin/fields";
import {useData} from "@/lib/admin/data";import {useAdmin} from "@/lib/admin/ctx";import {logAct,notifyUsers,S} from "@/lib/admin/util";
import {PageHead,Tabs,Fld,useFeedback} from "@/components/admin/ui";
export default function P(){
 const d=useData();const adm=useAdmin();const fb=useFeedback();const [t,setT]=useState("buy");const [W,setW]=useState<any[]>([]);const [g,setG]=useState<any>(null);const [nt,setNt]=useState(false);const [ed,setEd]=useState<any>({});
 useEffect(()=>onSnapshot(collection(db,"wallets"),s=>setW(s.docs.map(x=>({id:x.id,...x.data()})).filter((x:any)=>!x.archived)),()=>{}),[]);
 useEffect(()=>{if(g===null&&d.ready)setG({buyRate:d.settings.buyRate??"",sellRate:d.settings.sellRate??"",minBuy:d.settings.minBuy??"",minSell:d.settings.minSell??""});},[d.ready,d.settings]);
 const saveG=async()=>{const o:any={};for(const k of ["buyRate","sellRate","minBuy","minSell"]){const n=g[k]===""?null:Number(g[k]);if(n!==null&&(isNaN(n)||n<0))return fb.toast("সঠিক সংখ্যা দিন","err");o[k]=n;}
  await setDoc(doc(db,"siteSettings","main"),{...o,ratesUpdatedAt:serverTimestamp()},{merge:true});await logAct(adm,"global_rate",""+JSON.stringify(o));fb.toast("রেট আপডেট হয়েছে");
  if(nt)try{await notifyUsers(adm,{title:"ডলার রেট আপডেট",body:`Buy ৳${o.buyRate??"-"} • Sell ৳${o.sellRate??"-"}`,url:"/",audience:"all"});}catch{}};
 const saveW=async(w:any)=>{const e=ed[w.id]||{};const o:any={};for(const k of ["buyRate","sellRate","minAmount","maxAmount"]){if(e[k]!==undefined){const n=e[k]===""?null:Number(e[k]);if(n!==null&&(isNaN(n)||n<0))return fb.toast("সঠিক সংখ্যা দিন","err");o[k]=n;}}
  if(!Object.keys(o).length)return;await setDoc(doc(db,"wallets",w.id),{...o,updatedAt:serverTimestamp()},{merge:true});await logAct(adm,"wallet_rate",w.id,o);setEd({...ed,[w.id]:{}});fb.toast("সেভ হয়েছে");};
 const names=t==="buy"?["Binance","Bybit","Bitget","OKX","KuCoin","Gate.io","MEXC"]:["Payoneer","PayPal","Cash App","Chime"];
 const fields:any[]=[{k:"name",l:"Service Name",t:"text",req:true},{k:"logoUrl",l:"Logo URL (https)",t:"url"},{k:"description",l:"Service Description",t:"textarea"},{k:"buyEnabled",l:"Dollar Buy চালু",t:"bool"},{k:"sellEnabled",l:"Dollar Sell চালু",t:"bool"},
  {k:"buyRate",l:"Buy Rate (৳ / USD)",t:"number"},{k:"sellRate",l:"Sell Rate (৳ / USD)",t:"number"},{k:"feePercent",l:"Fee (%)",t:"number"},{k:"minAmount",l:"Minimum (USD)",t:"number"},{k:"maxAmount",l:"Maximum (USD)",t:"number"},
  {k:"availability",l:"Availability",t:"select",opts:AV},{k:"receiveAccount",l:"Sell: যে অ্যাকাউন্টে ইউজার USD পাঠাবে",t:"text"},{k:"sellInstructions",l:"Sell: নির্দেশনা",t:"textarea"},{k:"active",l:"Active",t:"bool"}];
 const inp=(w:any,k:string)=><input className="a-in !py-1.5 !w-24" type="number" value={ed[w.id]?.[k]??(w[k]??"")} onChange={e=>setEd({...ed,[w.id]:{...ed[w.id],[k]:e.target.value}})}/>;
 return <div><PageHead title="Dollar Buy & Sell" sub="সার্ভিস ও রেট নিয়ন্ত্রণ"/>
  <div className="a-card p-4 mb-5"><b className="text-white">Dollar Rate Control</b><p className="text-xs text-slate-500">হোমপেজের রেট কার্ড এখান থেকে আসে</p>
   {g&&<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">{[["buyRate","Buy Rate ৳"],["sellRate","Sell Rate ৳"],["minBuy","Min Buy $"],["minSell","Min Sell $"]].map(([k,l])=><Fld key={k} label={l}><input className="a-in" type="number" value={g[k]} onChange={e=>setG({...g,[k]:e.target.value})}/></Fld>)}</div>}
   <label className="flex items-center gap-2 text-sm text-slate-300 mb-3"><input type="checkbox" checked={nt} onChange={e=>setNt(e.target.checked)}/>রেট বদলালে ইউজারদের নোটিফিকেশন পাঠান</label><button className="a-btn" onClick={saveG}>Update Rate</button></div>
  <div className="a-card p-4 mb-5 overflow-x-auto"><b className="text-white">প্রতিটি সার্ভিসের রেট ও লিমিট</b><table className="w-full text-sm mt-3 min-w-[640px]"><thead><tr className="text-left text-slate-500 text-xs"><th className="py-2">Service</th><th>Buy ৳</th><th>Sell ৳</th><th>Min $</th><th>Max $</th><th/></tr></thead><tbody>
   {W.map(w=><tr key={w.id} className="border-t border-[#232630]"><td className="py-2 text-white">{S(w.name)}</td><td>{inp(w,"buyRate")}</td><td>{inp(w,"sellRate")}</td><td>{inp(w,"minAmount")}</td><td>{inp(w,"maxAmount")}</td><td><button className="a-btn !py-1.5" onClick={()=>saveW(w)}>Save</button></td></tr>)}
   {!W.length&&<tr><td colSpan={6} className="py-6 text-center text-slate-500">আগে নিচে সার্ভিস যোগ করুন</td></tr>}</tbody></table></div>
  <Tabs tabs={[["buy","Dollar Buy Services"],["sell","Dollar Sell Services"]]} v={t} set={setT}/>
  <Crud key={t} col="wallets" embedded fields={fields} filter={r=>t==="buy"?!!r.buyEnabled:!!r.sellEnabled} defaults={{buyEnabled:t==="buy",sellEnabled:t==="sell",availability:"available",active:true}} sub={r=>t==="buy"?`Buy ৳${r.buyRate??"—"} • $${r.minAmount??"—"}–$${r.maxAmount??"—"}`:`Sell ৳${r.sellRate??"—"} • $${r.minAmount??"—"}–$${r.maxAmount??"—"}`}
   seed={names.map(n=>({data:{name:n,active:false,availability:"available",buyEnabled:t==="buy",sellEnabled:t==="sell"}}))}/></div>;}
