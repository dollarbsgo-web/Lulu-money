"use client";
import {addDoc,collection,serverTimestamp} from "firebase/firestore";
import {db} from "@/lib/firebase";import Crud from "@/components/admin/Crud";import {PageHead,useFeedback} from "@/components/admin/ui";
import {useAdmin} from "@/lib/admin/ctx";import {notifyUsers,logAct} from "@/lib/admin/util";
export default function P(){const adm=useAdmin();const fb=useFeedback();
 const asBanner=async(r:any)=>{if(!r.imageUrl)return fb.toast("অফারে ছবি নেই","err");if(!(await fb.confirm("এই অফারটি হোমপেজ ব্যানার হিসেবে যোগ করবেন?")))return;await addDoc(collection(db,"banners"),{title:r.title||"",subtitle:r.description||"",imageUrl:r.imageUrl,targetUrl:r.href||"",active:true,sortOrder:0,archived:false,createdAt:serverTimestamp()});await logAct(adm,"offer_to_banner",r.id);fb.toast("ব্যানার যোগ হয়েছে");};
 const notify=async(r:any)=>{if(!(await fb.confirm("সব ইউজারকে এই অফারের নোটিফিকেশন পাঠাবেন?")))return;try{const x=await notifyUsers(adm,{title:r.title,body:r.description||r.title,url:"/",image:r.imageUrl,audience:"all"});fb.toast(x.error?"ইন-অ্যাপ গেছে; পুশ: "+x.error:`পাঠানো হয়েছে (পুশ ${x.sent})`);}catch(e:any){fb.toast(e.message,"err");}};
 return <div><PageHead title="Offers & Promotions" sub="অফারের শর্ত/ডিসকাউন্ট তথ্য সংরক্ষিত থাকে; অর্ডারে স্বয়ংক্রিয় ডিসকাউন্ট প্রয়োগ এখনো চালু নেই।"/>
  <Crud col="offers" embedded archive={false} defaults={{active:true,offerType:"discount",target:"all"}} sub={r=>`${r.offerType||""}${r.minPurchase?` • ন্যূনতম ${r.minPurchase}`:""}`}
   extra={r=><><button className="a-btn2 !py-1.5" onClick={()=>asBanner(r)}>ব্যানার করুন</button><button className="a-btn2 !py-1.5" onClick={()=>notify(r)}>নোটিফাই</button></>}
   fields={[{k:"title",l:"Offer Title",t:"text",req:true},{k:"imageUrl",l:"Offer Image URL (https)",t:"url"},{k:"description",l:"Description",t:"textarea"},{k:"offerType",l:"Offer Type",t:"select",opts:[["discount","Discount"],["special_rate","Special Dollar Rate"],["new_user","New User"],["card","Virtual Card Offer"],["limited","Limited Time"]]},
    {k:"minPurchase",l:"Minimum Purchase Amount",t:"number"},{k:"discountType",l:"Discount Type",t:"select",opts:[["amount","Amount (৳)"],["percent","Percentage (%)"]]},{k:"discountValue",l:"Discount Value",t:"number"},{k:"startAt",l:"Start Date",t:"date"},{k:"expiresAt",l:"Expiry Date",t:"date"},
    {k:"target",l:"Target Users",t:"select",opts:[["all","সব ইউজার"],["new","নতুন ইউজার"]]},{k:"href",l:"Details Link",t:"text"},{k:"active",l:"Active",t:"bool"}]}/></div>;}
