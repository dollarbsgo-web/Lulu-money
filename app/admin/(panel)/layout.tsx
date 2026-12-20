"use client";
import {useEffect,useState,ReactNode} from "react";
import {useRouter} from "next/navigation";
import {doc,getDoc} from "firebase/firestore";
import {db} from "@/lib/firebase";import {useAuth} from "@/lib/auth";
import {AdminCtx} from "@/lib/admin/ctx";import {DataProvider} from "@/lib/admin/data";
import Shell from "@/components/admin/Shell";import {Spinner} from "@/components/admin/ui";
export default function L({children}:{children:ReactNode}){
 const {user,loading}=useAuth();const r=useRouter();const [ad,setAd]=useState<any>(undefined);
 useEffect(()=>{if(loading)return;if(!user){setAd(null);r.replace("/admin/login");return;}
  getDoc(doc(db,"admins",user.uid)).then(s=>{if(s.exists()&&s.data().active!==false)setAd({id:user.uid,...s.data()});else{setAd(null);r.replace("/admin/login?denied=1");}}).catch(()=>{setAd(null);r.replace("/admin/login?denied=1");});},[user,loading]);
 if(!ad)return <div className="adm"><Spinner/></div>;
 return <AdminCtx.Provider value={ad}><DataProvider><Shell>{children}</Shell></DataProvider></AdminCtx.Provider>;}
