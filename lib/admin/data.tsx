"use client";
import {createContext,useContext,useEffect,useState,ReactNode} from "react";
import {collection,doc,onSnapshot} from "firebase/firestore";
import {db} from "../firebase";
const Ctx=createContext<any>({});
export const useData=()=>useContext(Ctx);
const NAMES=["orders","users","balances","walletTx","transactions","stats","pushTokens"];
export function DataProvider({children}:{children:ReactNode}){
 const [d,setD]=useState<any>({orders:[],users:[],balances:{},walletTx:[],transactions:[],stats:[],pushTokens:[],settings:{},ready:false});
 useEffect(()=>{const un:any[]=[];let n=0;const mark=()=>{n++;if(n>=NAMES.length)setD((x:any)=>({...x,ready:true}));};
  NAMES.forEach(c=>un.push(onSnapshot(collection(db,c),s=>{
   const rows=s.docs.map(x=>({id:x.id,...x.data()})) as any[];
   setD((x:any)=>({...x,[c]:c==="balances"?Object.fromEntries(rows.map(r=>[r.id,r])):(["orders","walletTx","transactions"].includes(c)?rows.sort((a,b)=>(b.createdAt?.seconds||9e9)-(a.createdAt?.seconds||9e9)):rows)}));mark();},()=>mark())));
  un.push(onSnapshot(doc(db,"siteSettings","main"),s=>setD((x:any)=>({...x,settings:s.data()||{}})),()=>{}));
  return()=>un.forEach(u=>u());},[]);
 return <Ctx.Provider value={d}>{children}</Ctx.Provider>;}
