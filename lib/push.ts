import {getMessaging,getToken,isSupported} from "firebase/messaging";
import {doc,setDoc,serverTimestamp} from "firebase/firestore";
import {app,db,auth,VAPID} from "./firebase";
export async function pushInfo(){
 if(typeof window==="undefined")return {supported:false,perm:"unsupported"};
 let ok=false;try{ok=await isSupported()&&"Notification" in window;}catch{}
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent);const standalone=(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)||(navigator as any).standalone;
 return {supported:ok,perm:ok?Notification.permission:"unsupported",iosNeedsInstall:ios&&!standalone};}
async function getTok():Promise<string>{
 const reg=await navigator.serviceWorker.register("/firebase-messaging-sw.js");await navigator.serviceWorker.ready;
 try{const t=await getToken(getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:reg});if(!t)throw new Error("empty");return t;}
 catch(e:any){const m=String(e?.code||e?.message||e);
  if(m.includes("permission-blocked"))throw new Error("ব্রাউজারে নোটিফিকেশন ব্লক করা আছে। সাইট সেটিংস থেকে Notifications → Allow করুন।");
  if(m.includes("failed-service-worker")||m.includes("sw-registration"))throw new Error("সার্ভিস ওয়ার্কার চালু হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।");
  if(m.includes("token-subscribe-failed")||m.includes("403")||m.includes("401"))throw new Error("Firebase টোকেন তৈরি হয়নি। Google Cloud-এ 'Firebase Cloud Messaging API' ও 'Firebase Installations API' Enable আছে কিনা এবং API Key-র restriction দেখুন।");
  throw new Error("টোকেন পাওয়া যায়নি: "+m.slice(0,100));}}
export async function saveToken(uid:string,token:string){
 await setDoc(doc(db,"pushTokens",token),{uid,token,enabled:true,ua:navigator.userAgent.slice(0,120),updatedAt:serverTimestamp()},{merge:true});
 try{localStorage.setItem("fcm",token);}catch{}}
export async function enablePush(uid:string){
 const i=await pushInfo();
 if(!i.supported)throw new Error(i.iosNeedsInstall?"iPhone-এ আগে Safari-র Share → 'Add to Home Screen' করে অ্যাপের মতো খুলুন, তারপর চালু করুন।":"এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়।");
 const p=await Notification.requestPermission();
 if(p!=="granted")throw new Error("নোটিফিকেশনের অনুমতি দেওয়া হয়নি। ব্রাউজারের সাইট সেটিংস থেকে Notifications → Allow করে আবার চেষ্টা করুন।");
 const token=await getTok();await saveToken(uid,token);
 if(uid!=="guest"){try{await setDoc(doc(db,"users",uid),{notificationEnabled:true},{merge:true});}catch{}}}
export async function disablePush(uid:string){await setDoc(doc(db,"users",uid),{notificationEnabled:false},{merge:true});try{const t=localStorage.getItem("fcm");if(t)await setDoc(doc(db,"pushTokens",t),{uid,enabled:false},{merge:true});}catch{}}
// লগইনের পর: আগে গেস্ট/অন্য ইউজারের নামে সেভ হওয়া টোকেন এই ইউজারের নামে বসানো (এটাই "ফোনে আসে না" সমস্যার মূল কারণ ছিল)
export async function attachToken(uid:string){try{if(typeof Notification==="undefined"||Notification.permission!=="granted")return;if(!(await isSupported()))return;
 const t=await getTok();await saveToken(uid,t);await setDoc(doc(db,"users",uid),{notificationEnabled:true},{merge:true});}catch{}}
export async function detachToken(){try{const t=localStorage.getItem("fcm");if(t&&auth.currentUser)await setDoc(doc(db,"pushTokens",t),{uid:"guest"},{merge:true});}catch{}}
export async function sendTest(){const t=await auth.currentUser?.getIdToken();if(!t)return {ok:false,step:"login",error:"আগে লগইন করুন"};
 const r=await fetch("/api/push-test",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:"{}"});return r.json().catch(()=>({ok:false,step:"server",error:"সার্ভার সাড়া দেয়নি"}));}
