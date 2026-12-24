"use client";
import {createContext,useContext,useEffect,useState,ReactNode} from "react";
import {onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,signOut,updateProfile,reauthenticateWithCredential,EmailAuthProvider,updatePassword,User} from "firebase/auth";
import {doc,onSnapshot,setDoc,getDoc,serverTimestamp} from "firebase/firestore";
import {auth,db} from "./firebase";
import {attachToken,detachToken} from "./push";
export const normPhone=(p:string)=>p.replace(/\D/g,"").replace(/^880/,"0");
export const validPhone=(p:string)=>/^01[3-9]\d{8}$/.test(p);
const mail=(p:string)=>`${p}@digidollar.app`;
export const phoneOf=(u:any)=>{const m=(u?.email||"").match(/^(01\d{9})@digidollar\.app$/);return m?m[1]:"";};
const Ctx=createContext<any>(null);
export const useAuth=()=>useContext(Ctx);
export const authError=(e:any)=>{const c=e?.code||"";
 if(c.includes("email-already-in-use"))return "এই নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।";
 if(c.includes("invalid-credential")||c.includes("wrong-password")||c.includes("user-not-found"))return "নম্বর বা পাসওয়ার্ড ভুল।";
 if(c.includes("weak-password"))return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।";
 if(c.includes("popup-closed"))return "Google লগইন বন্ধ করা হয়েছে।";
 if(c.includes("unauthorized-domain"))return "এই ডোমেইন Firebase-এ অনুমোদিত নয়। Firebase Console > Authentication > Settings > Authorized domains-এ এই সাইটের ডোমেইন যোগ করুন।";
 if(c.includes("operation-not-allowed"))return "Firebase-এ এই লগইন পদ্ধতি চালু করা নেই (Authentication > Sign-in method)।";
 if(c.includes("requires-recent-login"))return "নিরাপত্তার জন্য আবার লগইন করে চেষ্টা করুন।";
 if(c.includes("too-many-requests"))return "অনেকবার চেষ্টা হয়েছে, একটু পরে আবার করুন।";
 if(c.includes("network"))return "ইন্টারনেট সংযোগ পরীক্ষা করুন।";
 return e?.message||"কিছু একটা ভুল হয়েছে।";};
async function ensureDoc(u:User){try{const r=doc(db,"users",u.uid);const s=await getDoc(r);
 if(!s.exists())await setDoc(r,{name:u.displayName||"",...(phoneOf(u)?{phone:phoneOf(u)}:{email:u.email||""}),createdAt:serverTimestamp()});}catch{}}
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [data,setData]=useState<any>(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{getRedirectResult(auth).then(r=>{if(r?.user)ensureDoc(r.user);}).catch(()=>{});
  let un=()=>{};const u=onAuthStateChanged(auth,usr=>{un();setUser(usr);if(usr)attachToken(usr.uid);
  if(!usr){setData(null);setLoading(false);return;}
  un=onSnapshot(doc(db,"users",usr.uid),s=>{setData(s.data()||{});setLoading(false);if(!s.exists())ensureDoc(usr);},()=>{setData({});setLoading(false);});});
  return()=>{u();un();};},[]);
 const profile=user?{name:user.displayName||"",phone:phoneOf(user),email:phoneOf(user)?"":(user.email||""),...(data||{})}:null;
 if(profile&&!profile.name)profile.name=user?.displayName||"";
 const signup=async(name:string,phone:string,pw:string)=>{
  const c=await createUserWithEmailAndPassword(auth,mail(phone),pw);
  try{await updateProfile(c.user,{displayName:name.trim()});}catch{}
  try{await setDoc(doc(db,"users",c.user.uid),{name:name.trim(),phone,createdAt:serverTimestamp()});}catch{}};
 const login=(phone:string,pw:string)=>signInWithEmailAndPassword(auth,mail(phone),pw);
 const google=async()=>{const p=new GoogleAuthProvider();
  try{const c=await signInWithPopup(auth,p);await ensureDoc(c.user);}
  catch(e:any){if(["auth/popup-blocked","auth/operation-not-supported-in-this-environment","auth/cancelled-popup-request"].includes(e?.code)){await signInWithRedirect(auth,p);return;}throw e;}};
 const logout=async()=>{await detachToken();await signOut(auth);};
 const changePassword=async(cur:string,nw:string)=>{if(!user?.email)throw new Error("লগইন প্রয়োজন");
  await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,cur));await updatePassword(user,nw);};
 return <Ctx.Provider value={{user,profile,loading,signup,login,google,logout,changePassword}}>{children}</Ctx.Provider>;}
