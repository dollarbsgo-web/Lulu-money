"use client";
export default function G({error,reset}:{error:Error;reset:()=>void}){
 return <html lang="bn"><body style={{padding:20,fontFamily:"sans-serif"}}><h2>কিছু একটা সমস্যা হয়েছে</h2><p style={{color:"#b00",wordBreak:"break-all"}}>{error?.message}</p>
 <button onClick={reset} style={{padding:"10px 18px",background:"#0a8fdc",color:"#fff",border:0,borderRadius:10}}>আবার চেষ্টা করুন</button></body></html>;}
