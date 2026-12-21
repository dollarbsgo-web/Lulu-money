"use client";
import {useMemo,useState} from "react";
import Link from "next/link";
import {Users,ShoppingCart,Clock,Loader,CheckCircle2,XCircle,TrendingUp,Download,Wallet,Banknote,CalendarCheck,Eye} from "lucide-react";
import {useData} from "@/lib/admin/data";import {tk,tsd,fdt,sod,dkey,ogroup,S} from "@/lib/admin/util";
import {Stat,LineChart,BarChart,Donut,Tabs,SBadge,Spinner,PageHead} from "@/components/admin/ui";
const R:[string,string][]=[["today","Today"],["7","Last 7 Days"],["30","Last 30 Days"],["month","This Month"],["all","All Time"]];
export default function P(){
 const d=useData();const [rg,setRg]=useState("30");const O:any[]=d.orders,U:any[]=d.users;
 const buckets=useMemo(()=>{const now=new Date();let start:Date;
  if(rg==="today")start=sod();else if(rg==="7")start=sod(new Date(Date.now()-6*864e5));else if(rg==="30")start=sod(new Date(Date.now()-29*864e5));else if(rg==="month")start=new Date(now.getFullYear(),now.getMonth(),1);
  else{const ds=[...O.map(o=>tsd(o.createdAt)),...U.map(u=>tsd(u.createdAt))].filter(Boolean) as Date[];start=ds.length?new Date(Math.min(...ds.map(x=>+x))):sod(new Date(Date.now()-29*864e5));}
  const monthly=rg==="all"&&(+now-+start)>60*864e5;const out:{l:string;a:number;b:number}[]=[];
  if(monthly){let c=new Date(start.getFullYear(),start.getMonth(),1);while(c<=now){const n=new Date(c.getFullYear(),c.getMonth()+1,1);out.push({l:c.toLocaleString("en",{month:"short",year:"2-digit"}),a:+c,b:+n});c=n;}}
  else{let c=sod(start);while(c<=now){const n=new Date(c.getFullYear(),c.getMonth(),c.getDate()+1);out.push({l:`${c.getDate()}/${c.getMonth()+1}`,a:+c,b:+n});c=n;}}
  return out;},[rg,O.length,U.length]);
 const ser=(items:any[],dt:(x:any)=>any,val:(x:any)=>number)=>buckets.map(b=>items.reduce((s,x)=>{const t=tsd(dt(x));return t&&+t>=b.a&&+t<b.b?s+val(x):s;},0));
 const done=O.filter(o=>o.status==="completed"&&!["deposit","withdraw"].includes(ogroup(o)));const cnt=(s:string)=>O.filter(o=>o.status===s).length;
 const today=sod();const isToday=(t:any)=>{const x=tsd(t);return !!x&&+x>=+today;};
 const sales=done.reduce((a,o)=>a+(o.totalPoisha||0),0),dep=Object.values(d.balances as any).reduce((a:number,b:any)=>a+(b.totalDeposit||0),0),wb=Object.values(d.balances as any).reduce((a:number,b:any)=>a+(b.available||0),0);
 const vis=(d.stats as any[]).reduce((a,s)=>a+(s.visitors||0),0);
 const monthly=useMemo(()=>{const m:any[]=[];const n=new Date();for(let i=11;i>=0;i--){const a=new Date(n.getFullYear(),n.getMonth()-i,1),b=new Date(n.getFullYear(),n.getMonth()-i+1,1);m.push({l:a.toLocaleString("en",{month:"short"}),v:done.reduce((s,o)=>{const t=tsd(o.completedAt||o.createdAt);return t&&+t>=+a&&+t<+b?s+(o.totalPoisha||0)/100:s;},0)});}return m;},[O]);
 if(!d.ready)return <Spinner/>;
 return <div><PageHead title="Dashboard" sub="ব্যবসার সার্বিক অবস্থা এক নজরে"/>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
   <Stat dark label="Total Sales" value={tk(sales)} sub="Completed অর্ডারের মোট" Icon={TrendingUp}/><Stat label="Total Orders" value={O.length} Icon={ShoppingCart}/><Stat label="Total Users" value={U.length} Icon={Users}/><Stat label="Website Visitors" value={vis} Icon={Eye}/>
   <Stat label="Pending Orders" value={cnt("pending")} Icon={Clock}/><Stat label="Processing Orders" value={cnt("processing")} Icon={Loader}/><Stat label="Completed Orders" value={cnt("completed")} Icon={CheckCircle2}/><Stat label="Rejected Orders" value={cnt("rejected")} Icon={XCircle}/>
   <Stat label="Total Deposit" value={tk(dep)} Icon={Download}/><Stat label="Total Wallet Balance" value={tk(wb)} Icon={Wallet}/><Stat label="Today's Revenue" value={tk(done.filter(o=>isToday(o.completedAt||o.createdAt)).reduce((a,o)=>a+(o.totalPoisha||0),0))} Icon={Banknote}/><Stat label="Today's Orders" value={O.filter(o=>isToday(o.createdAt)).length} Icon={CalendarCheck}/></div>
  <div className="mt-6"><Tabs tabs={R} v={rg} set={setRg}/></div>
  <div className="grid lg:grid-cols-2 gap-4">
   <div className="a-card p-4"><b className="text-navy">Sales Graph</b><p className="text-xs text-slate-500 mb-2">Completed অর্ডারের টাকা (৳)</p><LineChart labels={buckets.map(b=>b.l)} series={[{name:"Sales",color:"#087E8B",data:ser(done,o=>o.completedAt||o.createdAt,o=>(o.totalPoisha||0)/100)}]}/></div>
   <div className="a-card p-4"><b className="text-navy">Monthly Sales</b><p className="text-xs text-slate-500 mb-2">গত ১২ মাস (৳)</p><BarChart labels={monthly.map(m=>m.l)} data={monthly.map(m=>m.v)}/></div>
   <div className="a-card p-4"><b className="text-navy">Orders Overview</b><div className="mt-4"><Donut parts={[{label:"Pending",value:cnt("pending"),color:"#D99122"},{label:"Processing",value:cnt("processing"),color:"#27B8B0"},{label:"Completed",value:cnt("completed"),color:"#168A62"},{label:"Rejected",value:cnt("rejected"),color:"#C83D4D"}]}/></div></div>
   <div className="a-card p-4"><b className="text-navy">User Registrations</b><p className="text-xs text-slate-500 mb-2">নতুন অ্যাকাউন্ট</p><LineChart labels={buckets.map(b=>b.l)} series={[{name:"Users",color:"#6957D8",data:ser(U,u=>u.createdAt,()=>1)}]}/></div>
   <div className="a-card p-4 lg:col-span-2"><b className="text-navy">Buy vs Sell</b><p className="text-xs text-slate-500 mb-2">অর্ডার সংখ্যা</p><LineChart labels={buckets.map(b=>b.l)} series={[{name:"Dollar Buy",color:"#087E8B",data:ser(O.filter(o=>ogroup(o)==="buy"),o=>o.createdAt,()=>1)},{name:"Dollar Sell",color:"#6957D8",data:ser(O.filter(o=>ogroup(o)==="sell"),o=>o.createdAt,()=>1)}]}/></div></div>
  <div className="a-card p-4 mt-4"><div className="flex justify-between mb-3"><b className="text-navy">Recent Orders</b><Link href="/admin/orders" className="text-primary text-sm">সব দেখুন</Link></div>
   <div className="overflow-x-auto"><table className="w-full text-sm min-w-[720px]"><thead><tr className="text-left text-slate-500 text-xs"><th className="py-2">Order ID</th><th>User</th><th>Phone</th><th>Service</th><th>Total</th><th>Date</th><th>Status</th><th/></tr></thead><tbody>
   {O.slice(0,8).map(o=><tr key={o.id} className="border-t border-slate-200"><td className="py-2.5 font-mono text-primary">#{o.id.slice(0,8).toUpperCase()}</td><td>{S(o.customerDetails?.name)}</td><td>{S(o.customerDetails?.phone)}</td><td>{S(o.itemSnapshot?.name)}</td><td>{tk(o.totalPoisha)}</td><td className="text-slate-500">{fdt(o.createdAt)}</td><td><SBadge s={o.status}/></td><td><Link href={`/admin/orders?open=${o.id}`} className="text-primary">View Details</Link></td></tr>)}
   {!O.length&&<tr><td colSpan={8} className="py-8 text-center text-slate-500">এখনো কোনো অর্ডার নেই</td></tr>}</tbody></table></div></div></div>;}
