import {getMessaging,getToken,isSupported} from "firebase/messaging";
import {doc,setDoc,serverTimestamp} from "firebase/firestore";
import {app,db,VAPID} from "./firebase";
export async function enablePush(uid:string,role="user"){
 if(typeof window==="undefined"||!(await isSupported())||!("Notification" in window))throw new Error("এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়।");
 const p=await Notification.requestPermission();
 if(p!=="granted")throw new Error("নোটিফিকেশনের অনুমতি দেওয়া হয়নি। ব্রাউজারের সাইট সেটিংস থেকে Notifications → Allow করে আবার চেষ্টা করুন।");
 const reg=await navigator.serviceWorker.register("/firebase-messaging-sw.js");
 await navigator.serviceWorker.ready;
 const token=await getToken(getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:reg});
 if(!token)throw new Error("টোকেন পাওয়া যায়নি, আবার চেষ্টা করুন।");
 await setDoc(doc(db,"pushTokens",token),{uid,token,role,enabled:true,ua:navigator.userAgent.slice(0,120),updatedAt:serverTimestamp()},{merge:true});
 try{localStorage.setItem("fcm",token);}catch{}
 if(uid!=="guest"){try{await setDoc(doc(db,"users",uid),{notificationEnabled:true},{merge:true});}catch{}}}
export async function disablePush(uid:string){await setDoc(doc(db,"users",uid),{notificationEnabled:false},{merge:true});try{const t=localStorage.getItem("fcm");if(t)await setDoc(doc(db,"pushTokens",t),{uid,enabled:false},{merge:true});}catch{}}
