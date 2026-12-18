import {initializeApp,getApps} from "firebase/app";
import {getAuth} from "firebase/auth";
import {getFirestore} from "firebase/firestore";
const cfg={
 apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY||"AIzaSyDrSKD7xo1GFwIXSuUmmK-NMxx0AZ9EeK4",
 authDomain:process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN||"lulu-money-a2f9f.firebaseapp.com",
 projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID||"lulu-money-a2f9f",
 storageBucket:process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET||"lulu-money-a2f9f.firebasestorage.app",
 messagingSenderId:process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID||"1037901949052",
 appId:process.env.NEXT_PUBLIC_FIREBASE_APP_ID||"1:1037901949052:web:f3f016bd15fbdf2156c1f9"};
export const VAPID=process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY||"BNSI7htSWBU5IqZppEJbmo-QOA4VD4z3TmsSX7JPZiRt7AeyNLnJORkZmYZoY9srwcbWXnGh50RYQ7MavZZE2-c";
export const app=getApps()[0]??initializeApp(cfg);
export const auth=getAuth(app);
export const db=getFirestore(app);
