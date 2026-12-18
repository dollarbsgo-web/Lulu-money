import {getMessaging,getToken,isSupported} from "firebase/messaging";
import {doc,setDoc,serverTimestamp} from "firebase/firestore";
import {app,db,VAPID} from "./firebase";
export async function enablePush(uid:string){
 if(!(await isSupported())||!("Notification" in window))throw new Error("এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়।");
 const p=await Notification.requestPermission();
 if(p!=="granted")throw new Error("নোটিফিকেশনের অনুমতি দেওয়া হয়নি। চাইলে ব্রাউজার সেটিংস থেকে পরে চালু করতে পারবেন।");
 const reg=await navigator.serviceWorker.register("/firebase-messaging-sw.js");
 const token=await getToken(getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:reg});
 if(!token)throw new Error("টোকেন পাওয়া যায়নি, আবার চেষ্টা করুন।");
 await setDoc(doc(db,"pushTokens",token),{uid,token,enabled:true,ua:navigator.userAgent.slice(0,120),updatedAt:serverTimestamp()},{merge:true});
 await setDoc(doc(db,"users",uid),{notificationEnabled:true},{merge:true});}
export const disablePush=(uid:string)=>setDoc(doc(db,"users",uid),{notificationEnabled:false},{merge:true});
