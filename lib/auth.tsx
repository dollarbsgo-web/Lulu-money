"use client";
import {createContext,useContext,useEffect,useState,ReactNode} from "react";
import {onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signOut,User} from "firebase/auth";
import {doc,onSnapshot,setDoc,getDoc,serverTimestamp} from "firebase/firestore";
import {auth,db} from "./firebase";
export const normPhone=(p:string)=>p.replace(/\D/g,"").replace(/^880/,"0");
export const validPhone=(p:string)=>/^01[3-9]\d{8}$/.test(p);
const mail=(p:string)=>`${p}@digidollar.app`;
const Ctx=createContext<any>(null);
export const useAuth=()=>useContext(Ctx);
export const authError=(e:any)=>{const c=e?.code||"";
 if(c.includes("email-already-in-use"))return "এই নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।";
 if(c.includes("invalid-credential")||c.includes("wrong-password")||c.includes("user-not-found"))return "নম্বর বা পাসওয়ার্ড ভুল।";
 if(c.includes("weak-password"))return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।";
 if(c.includes("popup-closed"))return "Google লগইন বন্ধ করা হয়েছে।";
 if(c.includes("too-many-requests"))return "অনেকবার চেষ্টা হয়েছে, একটু পরে আবার করুন।";
 if(c.includes("network"))return "ইন্টারনেট সংযোগ পরীক্ষা করুন।";
 return e?.message||"কিছু একটা ভুল হয়েছে।";};
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [profile,setProfile]=useState<any>(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{let un=()=>{};const u=onAuthStateChanged(auth,usr=>{un();setUser(usr);
  if(!usr){setProfile(null);setLoading(false);return;}
  un=onSnapshot(doc(db,"users",usr.uid),s=>{setProfile(s.data()||{});setLoading(false);},()=>setLoading(false));});
  return()=>{u();un();};},[]);
 const signup=async(name:string,phone:string,pw:string)=>{
  const c=await createUserWithEmailAndPassword(auth,mail(phone),pw);
  await setDoc(doc(db,"users",c.user.uid),{name:name.trim(),phone,notificationEnabled:false,createdAt:serverTimestamp()});};
 const login=(phone:string,pw:string)=>signInWithEmailAndPassword(auth,mail(phone),pw);
 const google=async()=>{const c=await signInWithPopup(auth,new GoogleAuthProvider());
  const r=doc(db,"users",c.user.uid);const s=await getDoc(r);
  if(!s.exists())await setDoc(r,{name:c.user.displayName||"",email:c.user.email||"",notificationEnabled:false,createdAt:serverTimestamp()});};
 const logout=()=>signOut(auth);
 return <Ctx.Provider value={{user,profile,loading,signup,login,google,logout}}>{children}</Ctx.Provider>;}
