"use client";
import {useState} from "react";
import {Download} from "lucide-react";
import {useData} from "@/lib/admin/data";import {tk,tsd,dkey,sod,csv,ogroup,S} from "@/lib/admin/util";
import {Stat,PageHead,Spinner,Tabs,LineChart} from "@/components/admin/ui";
const RT:[string,string][]=[["an","Analytics"],["daily","Daily Sales"],["weekly","Weekly Sales"],["monthly","Monthly Sales"],["buy","Dollar Buy"],["sell","Dollar Sell"],["card","Card Sales"],["digital","Digital Services"],["method","Payment Methods"]];
export default function P(){
 const d=useData();const [t,setT]=useState("an");if(!d.ready)return <Spinner/>;
 const done:any[]=d.orders.filter((o:any)=>o.status==="completed"&&!["deposit","withdraw"].includes(ogroup(o)));const dt=(o:any)=>tsd(o.completedAt||o.createdAt)||new Date(0);
 const wk=(x:Date)=>{const c=sod(x);c.setDate(c.getDate()-((c.getDay()+6)%7));return dkey(c);};
 const agg=(rows:any[],key:(o:any)=>string)=>{const m:any={};rows.forEach(o=>{const k=key(o);m[k]=m[k]||{n:0,v:0};m[k].n++;m[k].v+=o.totalPoisha||0;});return Object.entries(m).sort((a:any,b:any)=>a[0]<b[0]?1:-1).map(([k,x]:any)=>[k,x.n,x.v]);};
 let rows:any[]=[],head=["Period","Orders","Total"];
 if(t==="daily")rows=agg(done,o=>dkey(dt(o)));else if(t==="weekly")rows=agg(done,o=>"Week of "+wk(dt(o)));else if(t==="monthly")rows=agg(done,o=>dkey(dt(o)).slice(0,7));
 else if(t==="buy"||t==="sell"){head=["Service","Orders","Total"];rows=agg(done.filter(o=>ogroup(o)===t),o=>S(o.itemSnapshot?.name));}
 else if(t==="card"){head=["Card","Orders","Total"];rows=agg(done.filter(o=>ogroup(o)==="card"),o=>S(o.itemSnapshot?.name));}
 else if(t==="digital"){head=["Service","Orders","Total"];rows=agg(done.filter(o=>["other","account","ads"].includes(ogroup(o))),o=>S(o.itemSnapshot?.name));}
 else if(t==="method"){head=["Method","Orders","Total"];rows=agg(done,o=>S(o.paymentMethodSnapshot?.name));}
 const st:any[]=d.stats;const tdy=dkey(new Date());const sumV=(days:number)=>st.filter(s=>s.date>=dkey(new Date(Date.now()-(days-1)*864e5))).reduce((a,s)=>a+(s.visitors||0),0);
 const top:any={};d.orders.forEach((o:any)=>{const k=S(o.itemSnapshot?.name);top[k]=(top[k]||0)+1;});const topL=Object.entries(top).sort((a:any,b:any)=>b[1]-a[1]).slice(0,8);
 const last=[...Array(30)].map((_,i)=>dkey(new Date(Date.now()-(29-i)*864e5)));
 return <div><PageHead title="Analytics & Reports"/><Tabs tabs={RT} v={t} set={setT}/>
  {t==="an"?<div>
   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat dark label="Total Visitors" value={st.reduce((a,s)=>a+(s.visitors||0),0)}/><Stat label="Today" value={st.find(s=>s.date===tdy)?.visitors||0}/><Stat label="Last 7 Days" value={sumV(7)}/><Stat label="Last 30 Days" value={sumV(30)}/>
    <Stat label="Registered Users" value={d.users.length}/><Stat label="New Users (7 দিন)" value={d.users.filter((u:any)=>(u.createdAt?.seconds||0)*1000>Date.now()-7*864e5).length}/><Stat label="Mobile Visitors" value={st.reduce((a,s)=>a+(s.mobile||0),0)}/><Stat label="Desktop Visitors" value={st.reduce((a,s)=>a+(s.desktop||0),0)}/></div>
   <div className="a-card p-4 mt-4"><b className="text-navy">Visitors (৩০ দিন)</b><LineChart labels={last.map(k=>k.slice(8))} series={[{name:"Visitors",color:"#087E8B",data:last.map(k=>st.find(s=>s.date===k)?.visitors||0)}]}/></div>
   <div className="a-card p-4 mt-4"><b className="text-navy">সবচেয়ে বেশি অর্ডার আসা সার্ভিস</b><div className="mt-3 space-y-2">{topL.map(([k,v]:any)=><div key={k} className="flex justify-between text-sm bg-[#EEF3F7] rounded-lg px-3 py-2"><span>{k||"—"}</span><b className="text-navy">{v}</b></div>)}{!topL.length&&<p className="text-slate-500 text-sm">তথ্য নেই</p>}</div>
    <p className="text-[11px] text-slate-500 mt-3">নোট: ভিজিটর গণনা প্রতি ব্রাউজারে দিনে একবার। কোন পেজ কতবার দেখা হয়েছে তা এখনো ট্র্যাক হয় না।</p></div></div>
  :<div className="a-card p-4"><div className="flex justify-between items-center mb-3"><b className="text-navy">{RT.find(r=>r[0]===t)![1]} Report</b><button className="a-btn2" onClick={()=>csv(`${t}-report.csv`,[head,...rows.map(r=>[r[0],r[1],r[2]/100])])}><Download size={15}/>CSV / Excel</button></div>
   <div className="overflow-x-auto"><table className="w-full text-sm min-w-[420px]"><thead><tr className="text-left text-slate-500 text-xs">{head.map(h=><th key={h} className="py-2">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r[0]} className="border-t border-slate-200"><td className="py-2 text-navy">{r[0]||"—"}</td><td>{r[1]}</td><td>{tk(r[2])}</td></tr>)}{!rows.length&&<tr><td colSpan={3} className="py-6 text-center text-slate-500">Completed অর্ডার নেই</td></tr>}</tbody></table></div>
   <p className="text-[11px] text-amber-700 mt-3">এটি মোট বিক্রয়, প্রকৃত লাভ নয়। লাভ দেখাতে প্রতিটি সার্ভিসের ক্রয়মূল্য ও খরচ আলাদা সংরক্ষণ করতে হবে।</p></div>}</div>;}
