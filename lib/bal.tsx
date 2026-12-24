"use client";
import {createContext,useContext,useEffect,useState,ReactNode} from "react";
import {useAuth} from "./auth";
// ব্যালেন্স ডিফল্টভাবে লুকানো (****), মনে রাখা হয় না — পেজ রিফ্রেশ/ইউজার বদলালে আবার লুকায়
const C=createContext<{show:boolean;toggle:()=>void}>({show:false,toggle:()=>{}});
export const useBal=()=>useContext(C);
export function BalProvider({children}:{children:ReactNode}){const {user}=useAuth();const [show,setShow]=useState(false);
 useEffect(()=>{setShow(false);},[user?.uid]);
 return <C.Provider value={{show,toggle:()=>setShow(v=>!v)}}>{children}</C.Provider>;}
