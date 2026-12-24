import {collection,doc,addDoc,writeBatch,serverTimestamp,Timestamp,arrayUnion,runTransaction} from "firebase/firestore";
import {db,auth} from "../firebase";
export const S=(v:any)=>v==null||typeof v==="object"?"":String(v);
export const tk=(p:number)=>"৳"+((p||0)/100).toLocaleString("en-IN",{maximumFractionDigits:2});
export const tsd=(t:any):Date|null=>t?.seconds?new Date(t.seconds*1000):null;
export const fdt=(t:any)=>{const d=tsd(t);return d?d.toLocaleString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—";};
export const dkey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
export const sod=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
export const TYPE:any={deposit:"Wallet Deposit",withdraw:"Withdrawal",buy:"Dollar Buy Payment",sell:"Dollar Sell Payment",card:"Card Purchase Payment",account:"Account Service Payment",ads:"Ads Funding Payment",other:"Digital/International Payment",item:"Service Payment"};
export const GROUP_LABEL:any={deposit:"Deposit",withdraw:"Withdrawal",buy:"Dollar Buy",sell:"Dollar Sell",card:"Virtual Card",account:"Account Services",ads:"Ads Funding",other:"International / Digital"};
export const SLABEL:any={pending:"Pending",processing:"Processing",completed:"Completed",rejected:"Rejected",need_info:"Need Info"};
export const ogroup=(o:any)=>o.group||o.orderType||"other";
export async function logAct(a:any,action:string,target="",detail:any={}){try{await addDoc(collection(db,"adminLogs"),{adminId:a.id,adminName:a.name||"",action,target,detail:JSON.stringify(detail).slice(0,800),createdAt:serverTimestamp()});}catch{}}
export async function callApi(path:string,payload:any){const t=await auth.currentUser?.getIdToken();
 const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify(payload)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"ত্রুটি");return j;}
export function csv(name:string,rows:any[][]){const b=new Blob(["\ufeff"+rows.map(r=>r.map(c=>`"${String(c??"").replace(/"/g,'""')}"`).join(",")).join("\n")],{type:"text/csv;charset=utf-8"});
 const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
export async function setOrderStatus(a:any,o:any,status:string,x:{reason?:string;message?:string;correct?:boolean}={}){
 const id8=o.id.slice(0,8).toUpperCase();const reason=x.reason||"",message=x.message||"";const grp=ogroup(o);
 const txt:any={processing:"প্রসেসিং চলছে",completed:"সম্পন্ন হয়েছে",rejected:"বাতিল হয়েছে",need_info:"আরও তথ্য প্রয়োজন",pending:"অপেক্ষমাণ"};
 const nm=GROUP_LABEL[grp]||"অর্ডার";const title=`${nm} #${id8} ${txt[status]}`;
 const body=status==="rejected"?`কারণ: ${reason}`:status==="need_info"?message:`আপনার ${nm}-এর স্ট্যাটাস: ${txt[status]}`;
 await runTransaction(db,async t=>{
  const oref=doc(db,"orders",o.id);const os=await t.get(oref);const cur:any=os.data();if(!cur)throw new Error("অর্ডার পাওয়া যায়নি");
  const was=cur.status;const terminal=["completed","rejected"].includes(was);
  const walletOrder=cur.orderType==="deposit"||cur.orderType==="withdraw"||(cur.orderType==="sell"&&cur.creditToWallet)||!!cur.paidFromBalance;
  if(was===status)throw new Error("অর্ডার আগে থেকেই এই স্ট্যাটাসে আছে");
  if(terminal){if(!x.correct)throw new Error("অর্ডার ইতিমধ্যে চূড়ান্ত — আবার প্রক্রিয়া করা যাবে না");if(walletOrder)throw new Error("ওয়ালেট-সংশ্লিষ্ট চূড়ান্ত অর্ডার সংশোধন করা যাবে না। প্রয়োজনে Wallet Management থেকে ম্যানুয়াল অ্যাডজাস্টমেন্ট করুন (কারণসহ)।");}
  const final=["completed","rejected"].includes(status);const bref=doc(db,"balances",cur.userId);let bal:any={};
  const affects=final&&walletOrder&&!terminal;
  if(affects){const bs=await t.get(bref);bal=bs.data()||{};}
  const up:any={status,adminReason:reason,adminMessage:message,updatedAt:serverTimestamp(),statusHistory:arrayUnion({status,at:Timestamp.now(),note:reason||message,by:a.name||""})};
  if(status==="completed")up.completedAt=serverTimestamp();
  const led=(type:string,amt:number,prev:number,nw:number,note:string)=>t.set(doc(collection(db,"walletTx")),{userId:cur.userId,userName:cur.customerDetails?.name||"",type,amountPoisha:amt,prevPoisha:prev,newPoisha:nw,note,orderId:o.id,adminId:a.id,adminName:a.name||"",createdAt:serverTimestamp()});
  if(affects){const av=bal.available||0,rs=bal.reserved||0;
   if(cur.orderType==="deposit"&&status==="completed"){const m=cur.amountPoisha||0;t.set(bref,{available:av+m,totalDeposit:(bal.totalDeposit||0)+m,updatedAt:serverTimestamp()},{merge:true});led("deposit",m,av,av+m,`ডিপোজিট #${id8}`);}
   else if(cur.orderType==="sell"&&status==="completed"){const m=cur.totalPoisha||0;t.set(bref,{available:av+m,totalSellCredit:(bal.totalSellCredit||0)+m,updatedAt:serverTimestamp()},{merge:true});led("sell_credit",m,av,av+m,`সেল ক্রেডিট #${id8}`);}
   else if(cur.orderType==="withdraw"&&status==="completed"){const m=cur.amountPoisha||0;if(rs<m)throw new Error("রিজার্ভ ব্যালেন্স মিলছে না");t.set(bref,{reserved:rs-m,totalWithdrawn:(bal.totalWithdrawn||0)+m,updatedAt:serverTimestamp()},{merge:true});led("withdraw",m,av,av,`উইথড্র পরিশোধ #${id8} (নেট ${(cur.totalPoisha||0)/100})`);}
   else if(cur.paidFromBalance&&status==="rejected"){const m=cur.totalPoisha||0;t.set(bref,{available:av+m,totalSpent:Math.max(0,(bal.totalSpent||0)-m),updatedAt:serverTimestamp()},{merge:true});led("refund",m,av,av+m,`অর্ডার বাতিল — ওয়ালেটে ফেরত #${id8}`);if(cur.coupon?.id)t.set(doc(db,"userCoupons",`${cur.userId}_${cur.coupon.id}`),{status:"collected"},{merge:true});}
   else if(cur.orderType==="withdraw"&&status==="rejected"){const m=cur.amountPoisha||0;if(rs<m)throw new Error("রিজার্ভ ব্যালেন্স মিলছে না");t.set(bref,{reserved:rs-m,available:av+m,updatedAt:serverTimestamp()},{merge:true});led("withdraw_release",m,av,av+m,`উইথড্র বাতিল — ফেরত #${id8}`);}}
  t.update(oref,up);
  t.set(doc(collection(db,"notifications")),{audience:cur.userId,title,body,url:`/orders/${o.id}`,orderId:o.id,createdAt:serverTimestamp()});
  if(status==="completed")t.set(doc(db,"transactions","ord_"+o.id),{txId:cur.transactionId||"",orderId:o.id,userId:cur.userId,userName:cur.customerDetails?.name||"",amountPoisha:cur.totalPoisha||0,method:cur.paymentMethodSnapshot?.name||"",type:TYPE[grp]||"Payment",status:"completed",createdAt:serverTimestamp()},{merge:true});
  else if(was==="completed")t.set(doc(db,"transactions","ord_"+o.id),{status:"reversed"},{merge:true});});
 await logAct(a,"order_status",o.id,{to:status,reason,message});
 try{await callApi("/api/admin/push",{title,body,url:`/orders/${o.id}`,uids:[o.userId]});}catch{}}
const WT:any={deposit:["Wallet Deposit",1],manual_add:["Manual Balance Add",1],refund:["Refund",1],deduction:["Wallet Deduction",-1],manual_remove:["Manual Balance Remove",-1]};
export const WT_OPTS=Object.entries(WT).map(([k,v]:any)=>[k,v[0]]);
const LL:any={sell_credit:"Sell Credit",withdraw_reserve:"Withdraw Reserved",withdraw_release:"Withdraw Released",withdraw:"Withdrawal Paid",deposit:"Wallet Deposit"};
export const WT_LABEL=(k:string)=>WT[k]?.[0]||LL[k]||k;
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
