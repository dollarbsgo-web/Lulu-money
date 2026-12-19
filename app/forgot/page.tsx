"use client";
import {useState} from "react";
import Link from "next/link";
import {Phone} from "lucide-react";
import {AuthShell,waLink} from "@/lib/ui";import {useSettings} from "@/lib/data";import {Field} from "@/components/Field";
export default function P(){const s=useSettings();const [p,setP]=useState("");
 return <AuthShell sub="পাসওয়ার্ড ফিরে পান"><h1 className="text-2xl font-bold text-navy">পাসওয়ার্ড ভুলে গেছেন?</h1><p className="text-sm text-slate-500 mt-1">আপনার নম্বর দিয়ে সাপোর্টে WhatsApp করুন। যাচাই করে আমরা পাসওয়ার্ড রিসেট করে দেব। Google দিয়ে খোলা অ্যাকাউন্ট হলে সরাসরি Google লগইন করুন।</p>
  <Field icon={Phone} inputMode="numeric" placeholder="আপনার মোবাইল নম্বর" value={p} onChange={(x:any)=>setP(x.target.value)}/>
  <a className="btn mt-4" target="_blank" rel="noreferrer" href={waLink(s,`আমি আমার পাসওয়ার্ড ভুলে গেছি। আমার নম্বর: ${p}`)}>WhatsApp-এ রিসেট চান</a>
  <p className="text-sm text-center mt-5"><Link href="/login" className="text-primary font-semibold">লগইনে ফিরে যান</Link></p></AuthShell>;}
