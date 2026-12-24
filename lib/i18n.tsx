"use client";
import {createContext,useContext,useEffect,useState,ReactNode} from "react";
// ডিফল্ট বাংলা; English সুইচ localStorage-এ মনে থাকে। t("বাংলা","English")
const C=createContext<{lang:"bn"|"en";setLang:(l:"bn"|"en")=>void;t:(bn:string,en:string)=>string}>({lang:"bn",setLang:()=>{},t:(b)=>b});
export const useLang=()=>useContext(C);
export function LangProvider({children}:{children:ReactNode}){const [lang,setL]=useState<"bn"|"en">("bn");
 useEffect(()=>{try{if(localStorage.getItem("lang")==="en")setL("en");}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=lang;},[lang]);
 const setLang=(l:"bn"|"en")=>{setL(l);try{localStorage.setItem("lang",l);}catch{}};
 return <C.Provider value={{lang,setLang,t:(b,e)=>lang==="en"?e:b}}>{children}</C.Provider>;}
export function LangSwitch(){const {lang,setLang}=useLang();return <div className="inline-flex rounded-full bg-slate-100 p-1 text-sm font-semibold">{(["bn","en"] as const).map(l=><button key={l} onClick={()=>setLang(l)} className={`px-4 py-1.5 rounded-full ${lang===l?"bg-primary text-white":"text-navy"}`}>{l==="bn"?"বাংলা":"English"}</button>)}</div>;}
