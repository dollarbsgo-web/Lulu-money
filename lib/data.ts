"use client";
import {useEffect,useState} from "react";
import {collection,doc,getDoc,onSnapshot,query,where} from "firebase/firestore";
import {db} from "./firebase";
export function useCol(name:string):any[]|null{
 const [d,setD]=useState<any[]|null>(null);
 useEffect(()=>onSnapshot(query(collection(db,name),where("active","==",true)),
  s=>setD(s.docs.map(x=>({id:x.id,...x.data()})).sort((a:any,b:any)=>(a.sortOrder??0)-(b.sortOrder??0))),()=>setD([])),[name]);
 return d;}
// undefined = লোড হচ্ছে, null = পাওয়া যায়নি
export function useDocData(col:string,id:string):any{
 const [d,setD]=useState<any>(undefined);
 useEffect(()=>{if(!id)return;getDoc(doc(db,col,id)).then(s=>setD(s.exists()?{id:s.id,...s.data()}:null)).catch(()=>setD(null));},[col,id]);
 return d;}
export function useSettings():any{
 const [s,setS]=useState<any>({});
 useEffect(()=>onSnapshot(doc(db,"siteSettings","main"),x=>setS(x.data()||{}),()=>{}),[]);
 return s;}
