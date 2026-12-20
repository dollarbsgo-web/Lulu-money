import {doc,setDoc,increment} from "firebase/firestore";
import {db} from "./firebase";
export function trackVisit(){try{const k=new Date().toISOString().slice(0,10);if(localStorage.getItem("v_"+k))return;localStorage.setItem("v_"+k,"1");
 const m=/Mobi|Android/i.test(navigator.userAgent);
 setDoc(doc(db,"stats",k),{date:k,visitors:increment(1),[m?"mobile":"desktop"]:increment(1)},{merge:true}).catch(()=>{});}catch{}}
