"use client";
import {useEffect,useState} from "react";
import {collection,onSnapshot,query,orderBy,limit} from "firebase/firestore";
import {Loader2} from "lucide-react";
import {db} from "@/lib/firebase";import {useData} from "@/lib/admin/data";import {useAdmin} from "@/lib/admin/ctx";
import {fdt,S,notifyUsers,ogroup} from "@/lib/admin/util";import {Stat,Fld,PageHead,Spinner,useFeedback} from "@/components/admin/ui";import {UserPick} from "@/components/admin/Balance";
export default function P(){
 const d=useData();const adm=useAdmin();const fb=useFeedback();const [h,setH]=useState<any[]>([]);const [f,setF]=useState({title:"",body:"",image:"",url:"/",audience:"all"});const [u,setU]=useState<any>(null);const [b,setB]=useState(false);
 useEffect(()=>onSnapshot(query(collection(db,"notifLogs"),orderBy("createdAt","desc"),limit(50)),s=>setH(s.docs.map(x=>({id:x.id,...x.data()}))),()=>{}),[]);
 if(!d.ready)return <Spinner/>;
 const on=d.users.filter((x:any)=>x.notificationEnabled===true).length;const tokens=d.pushTokens.filter((t:any)=>t.enabled!==false).length;
 const uidsOf=(g:string)=>[...new Set(d.orders.filter((o:any)=>ogroup(o)===g).map((o:any)=>o.userId))] as string[];
 const send=async()=>{if(!f.title.trim()||!f.body.trim())return fb.toast("টাইটেল ও মেসেজ দিন","err");if(f.image&&!/^https:\/\//.test(f.image))return fb.toast("ছবির লিংক https:// হতে হবে","err");
  let uids:string[]|undefined;if(f.audience==="new")uids=d.users.filter((x:any)=>(x.createdAt?.seconds||0)*1000>Date.now()-7*864e5).map((x:any)=>x.id);
  else if(f.audience==="user"){if(!u)return fb.toast("ইউজার বেছে নিন","err");uids=[u.id];}else if(["buy","sell","card"].includes(f.audience))uids=uidsOf(f.audience);
  if(!(await fb.confirm(`"${f.title}" পাঠাবেন? (${f.audience==="all"?"সব ইউজার":(uids?.length||0)+" জন"})`)))return;
  setB(true);try{const r=await notifyUsers(adm,{title:f.title.trim(),body:f.body.trim(),url:f.url||"/",image:f.image,audience:f.audience,uids});
   fb.toast(r.error?`ইন-অ্যাপ নোটিফিকেশন গেছে। পুশ যায়নি: ${r.error}`:`পাঠানো হয়েছে — পুশ সফল ${r.sent}, ব্যর্থ ${r.failed}`);setF({...f,title:"",body:""});}catch(e:any){fb.toast(e.code==="permission-denied"?"অনুমতি নেই":e.message,"err");}finally{setB(false);}};
 return <div><PageHead title="Notifications" sub="ইউজার Allow না করলে ব্রাউজার পুশ যাবে না; ইন-অ্যাপ নোটিফিকেশন (বেল) সবসময় যায়"/>
  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3"><Stat label="Subscribers (টোকেন)" value={tokens}/><Stat label="Enabled Users" value={on}/><Stat label="Disabled Users" value={Math.max(0,d.users.length-on)}/><Stat label="মোট পাঠানো" value={h.length}/><Stat label="সর্বশেষ" value={h[0]?fdt(h[0].createdAt).slice(0,6):"—"}/></div>
  <div className="a-card p-4 mt-5"><b className="text-white">নতুন নোটিফিকেশন</b><div className="grid sm:grid-cols-2 gap-x-4 mt-3">
   <Fld label="Title *"><input className="a-in" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/></Fld>
   <Fld label="Target Audience"><select className="a-in a-sel" value={f.audience} onChange={e=>setF({...f,audience:e.target.value})}>{[["all","All Users"],["new","শুধু নতুন ইউজার (৭ দিন)"],["user","নির্দিষ্ট ইউজার"],["buy","Dollar Buy Customers"],["sell","Dollar Sell Customers"],["card","Card Customers"]].map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></Fld>
   <div className="sm:col-span-2"><Fld label="Message *"><textarea className="a-in" rows={3} value={f.body} onChange={e=>setF({...f,body:e.target.value})}/></Fld></div>
   <Fld label="Image URL (ঐচ্ছিক)"><input className="a-in" value={f.image} onChange={e=>setF({...f,image:e.target.value})}/></Fld><Fld label="Click Link"><input className="a-in" value={f.url} onChange={e=>setF({...f,url:e.target.value})}/></Fld></div>
   {f.audience==="user"&&<div className="mb-3">{u?<p className="text-sm text-amber-300">নির্বাচিত: {S(u.name)} ({S(u.phone)}) <button className="underline ml-2" onClick={()=>setU(null)}>বদলান</button></p>:<UserPick users={d.users} onPick={setU}/>}</div>}
   <button className="a-btn" disabled={b} onClick={send}>{b?<Loader2 className="animate-spin" size={16}/>:"Send Now"}</button><span className="text-xs text-slate-500 ml-3">Schedule — পরবর্তী ফিচার</span></div>
  <div className="a-card p-4 mt-5 overflow-x-auto"><b className="text-white">Notification History</b><table className="w-full text-sm mt-3 min-w-[640px]"><thead><tr className="text-left text-slate-500 text-xs"><th className="py-2">Title</th><th>Audience</th><th>Push</th><th>Date</th><th>Status</th></tr></thead><tbody>
   {h.map(x=><tr key={x.id} className="border-t border-[#232630]"><td className="py-2 text-white">{S(x.title)}<p className="text-xs text-slate-500">{S(x.body).slice(0,60)}</p></td><td>{S(x.audience)}</td><td>{x.pushSent||0} / {x.pushFailed||0} ব্যর্থ</td><td className="text-slate-400">{fdt(x.createdAt)}</td><td className="text-xs">{S(x.status)}</td></tr>)}
   {!h.length&&<tr><td colSpan={5} className="py-6 text-center text-slate-500">এখনো কোনো নোটিফিকেশন পাঠানো হয়নি</td></tr>}</tbody></table></div></div>;}
