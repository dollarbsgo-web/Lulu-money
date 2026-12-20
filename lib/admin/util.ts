import {collection,doc,addDoc,writeBatch,serverTimestamp,Timestamp,arrayUnion,runTransaction} from "firebase/firestore";
import {db,auth} from "../firebase";
export const S=(v:any)=>v==null||typeof v==="object"?"":String(v);
export const tk=(p:number)=>"৳"+((p||0)/100).toLocaleString("en-IN",{maximumFractionDigits:2});
export const tsd=(t:any):Date|null=>t?.seconds?new Date(t.seconds*1000):null;
export const fdt=(t:any)=>{const d=tsd(t);return d?d.toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—";};
export const dkey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
export const sod=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
export const TYPE:any={buy:"Dollar Buy Payment",sell:"Dollar Sell Payment",card:"Card Purchase Payment",account:"Account Service Payment",ads:"Ads Funding Payment",other:"Digital/International Payment",item:"Service Payment"};
export const GROUP_LABEL:any={buy:"Dollar Buy",sell:"Dollar Sell",card:"Virtual Card",account:"Account Services",ads:"Ads Funding",other:"International / Digital"};
export const SLABEL:any={pending:"Pending",processing:"Processing",completed:"Completed",rejected:"Rejected",need_info:"Need Info"};
export const ogroup=(o:any)=>o.group||o.orderType||"other";
export async function logAct(a:any,action:string,target="",detail:any={}){try{await addDoc(collection(db,"adminLogs"),{adminId:a.id,adminName:a.name||"",action,target,detail:JSON.stringify(detail).slice(0,800),createdAt:serverTimestamp()});}catch{}}
export async function callApi(path:string,payload:any){const t=await auth.currentUser?.getIdToken();
 const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(payload)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"ত্রুটি");return j;}
export function csv(name:string,rows:any[][]){const b=new Blob(["\ufeff"+rows.map(r=>r.map(c=>`"${String(c??"").replace(/"/g,'""')}"`).join(",")).join("\n")],{type:"text/csv;charset=utf-8"});
 const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
export async function setOrderStatus(a:any,o:any,status:string,x:{reason?:string;message?:string}={}){
 const id8=o.id.slice(0,8).toUpperCase();const reason=x.reason||"",message=x.message||"";
 const b=writeBatch(db);
 b.update(doc(db,"orders",o.id),{status,adminReason:reason,adminMessage:message,updatedAt:serverTimestamp(),...(status==="completed"?{completedAt:serverTimestamp()}:{}),
  statusHistory:arrayUnion({status,at:Timestamp.now(),note:reason||message,by:a.name||""})});
 const txt:any={processing:"প্রসেসিং চলছে",completed:"সম্পন্ন হয়েছে",rejected:"বাতিল হয়েছে",need_info:"আরও তথ্য প্রয়োজন",pending:"অপেক্ষমাণ"};
 const title=`অর্ডার #${id8} ${txt[status]}`,body=status==="rejected"?`কারণ: ${reason}`:status==="need_info"?message:`আপনার অর্ডারের স্ট্যাটাস: ${txt[status]}`;
 b.set(doc(collection(db,"notifications")),{audience:o.userId,title,body,url:`/orders/${o.id}`,orderId:o.id,createdAt:serverTimestamp()});
 if(status==="completed")b.set(doc(db,"transactions","ord_"+o.id),{txId:o.transactionId||"",orderId:o.id,userId:o.userId,userName:o.customerDetails?.name||"",amountPoisha:o.totalPoisha||0,method:o.paymentMethodSnapshot?.name||"",type:TYPE[ogroup(o)]||"Payment",status:"completed",createdAt:serverTimestamp()},{merge:true});
 else if(o.status==="completed")b.set(doc(db,"transactions","ord_"+o.id),{status:"reversed"},{merge:true});
 await b.commit();await logAct(a,"order_status",o.id,{from:o.status,to:status,reason,message});
 try{await callApi("/api/admin/push",{title,body,url:`/orders/${o.id}`,uids:[o.userId]});}catch{}}
const WT:any={deposit:["Wallet Deposit",1],manual_add:["Manual Balance Add",1],refund:["Refund",1],deduction:["Wallet Deduction",-1],manual_remove:["Manual Balance Remove",-1]};
export const WT_OPTS=Object.entries(WT).map(([k,v]:any)=>[k,v[0]]);
export const WT_LABEL=(k:string)=>WT[k]?.[0]||k;
export async function adjustWallet(a:any,u:any,type:string,amountTk:number,reason:string){
 const amount=Math.round(amountTk*100);if(!(amount>0))throw new Error("সঠিক পরিমাণ দিন");if(reason.trim().length<3)throw new Error("কারণ লিখুন");
 const sign=WT[type][1];const wid=doc(collection(db,"walletTx"));
 await runTransaction(db,async t=>{const br=doc(db,"balances",u.id);const s=await t.get(br);const b:any=s.data()||{};const prev=b.available||0;const next=prev+sign*amount;
  if(next<0)throw new Error("ব্যালেন্স ঋণাত্মক হয়ে যাবে");
  t.set(br,{available:next,totalDeposit:(b.totalDeposit||0)+(type==="deposit"?amount:0),totalSpent:(b.totalSpent||0)+(type==="deduction"?amount:0),totalAdjust:(b.totalAdjust||0)+(["manual_add","manual_remove","refund"].includes(type)?sign*amount:0),updatedAt:serverTimestamp()},{merge:true});
  t.set(wid,{userId:u.id,userName:u.name||"",type,amountPoisha:amount,prevPoisha:prev,newPoisha:next,note:reason.trim(),adminId:a.id,adminName:a.name||"",createdAt:serverTimestamp()});
  t.set(doc(db,"transactions","w_"+wid.id),{txId:wid.id,userId:u.id,userName:u.name||"",amountPoisha:amount,method:"Wallet",type:WT[type][0],status:"completed",note:reason.trim(),createdAt:serverTimestamp()});});
 await logAct(a,"wallet_"+type,u.id,{amountTk,reason});
 try{await callApi("/api/admin/push",{title:"ওয়ালেট আপডেট",body:`${WT[type][0]}: ৳${amountTk}`,url:"/wallet",uids:[u.id]});}catch{}
 await addDoc(collection(db,"notifications"),{audience:u.id,title:"ওয়ালেট আপডেট",body:`${WT[type][0]}: ৳${amountTk}। কারণ: ${reason.trim()}`,url:"/wallet",createdAt:serverTimestamp()});}
export async function notifyUsers(a:any,p:{title:string;body:string;url?:string;image?:string;audience:string;uids?:string[]}){
 const all=p.audience==="all";const uids=all?null:(p.uids||[]);
 if(!all&&!uids!.length)throw new Error("কোনো ইউজার পাওয়া যায়নি");
 const docs=all?[{audience:"all"}]:uids!.map(u=>({audience:u}));
 for(let i=0;i<docs.length;i+=400){const b=writeBatch(db);docs.slice(i,i+400).forEach(d=>b.set(doc(collection(db,"notifications")),{...d,title:p.title,body:p.body,url:p.url||"/",image:p.image||"",createdAt:serverTimestamp()}));await b.commit();}
 let push:any={sent:0,failed:0,total:0,error:""};
 try{push={...push,...(await callApi("/api/admin/push",{title:p.title,body:p.body,url:p.url||"/",image:p.image||"",uids}))};}catch(e:any){push.error=e.message;}
 await addDoc(collection(db,"notifLogs"),{title:p.title,body:p.body,audience:p.audience,inApp:docs.length,pushSent:push.sent,pushFailed:push.failed,pushError:push.error,adminName:a.name||"",status:push.error?"in-app only":"sent",createdAt:serverTimestamp()});
 await logAct(a,"notification_sent",p.audience,{title:p.title});return push;}
