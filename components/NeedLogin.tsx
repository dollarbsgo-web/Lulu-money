"use client";
import Link from "next/link";
import {Shell,Loading,NeedPhone} from "@/lib/ui";import {useAuth} from "@/lib/auth";
export default function NeedLogin({title,next,children}:{title:string;next:string;children:(a:any)=>React.ReactNode}){
 const a=useAuth();
 if(a.loading)return <Shell back title={title}><Loading/></Shell>;
 if(!a.user)return <Shell back title={title}><div className="card p-6 mt-4 text-center"><p className="text-slate-600">এগিয়ে যেতে আগে লগইন করুন।</p><Link href={`/login?next=${next}`} className="btn mt-4">লগইন করুন</Link><Link href="/signup" className="btn2 mt-3">নতুন অ্যাকাউন্ট খুলুন</Link></div></Shell>;
 if(!a.profile?.phone)return <Shell back title={title}><NeedPhone/></Shell>;
 return <>{children(a)}</>;}
