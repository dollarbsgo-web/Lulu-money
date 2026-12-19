"use client";
export const AVATARS=[
 {bg:"#34d3a3",skin:"#f1c27d",hair:"#3b2a1c",shirt:"#f4b942",s:"short"},{bg:"#fbbf77",skin:"#f1c27d",hair:"#5a3a22",shirt:"#34c38f",s:"long"},
 {bg:"#7dd3fc",skin:"#b9805a",hair:"#1c1c1c",shirt:"#5b8def",s:"cap"},{bg:"#c084fc",skin:"#f5c9a6",hair:"#2b1d14",shirt:"#f4b942",s:"bun"},
 {bg:"#818cf8",skin:"#8d5a3b",hair:"#111",shirt:"#ffffff",s:"curly"},{bg:"#86efac",skin:"#e0a878",hair:"#d9d9d9",shirt:"#ffffff",s:"cap2"},
 {bg:"#f9a8d4",skin:"#f5c9a6",hair:"#7c3aed",shirt:"#8b5cf6",s:"hijab"},{bg:"#a5b4fc",skin:"#e0a878",hair:"#3b2a1c",shirt:"#334155",s:"short"},
 {bg:"#fcd34d",skin:"#b9805a",hair:"#1c1c1c",shirt:"#ef6f6c",s:"long"},{bg:"#5eead4",skin:"#f1c27d",hair:"#111",shirt:"#22c55e",s:"bun"},
 {bg:"#c4b5fd",skin:"#8d5a3b",hair:"#111",shirt:"#f59e0b",s:"curly"},{bg:"#fda4af",skin:"#e0a878",hair:"#1e3a8a",shirt:"#1e3a8a",s:"hijab"}];
function Face({a}:{a:any}){return <svg viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" fill={a.bg}/>
 <ellipse cx="50" cy="104" rx="36" ry="26" fill={a.shirt}/>
 {a.s==="long"&&<rect x="27" y="28" width="46" height="50" rx="20" fill={a.hair}/>}
 {a.s==="hijab"&&<path d="M24 50Q24 18 50 18Q76 18 76 50Q76 82 50 84Q24 82 24 50Z" fill={a.hair}/>}
 <rect x="44" y="58" width="12" height="14" fill={a.skin}/>
 <circle cx="50" cy="46" r={a.s==="hijab"?15:20} fill={a.skin}/>
 {a.s==="short"&&<path d="M30 44Q28 22 50 22Q72 22 70 44Q62 33 50 33Q38 33 30 44Z" fill={a.hair}/>}
 {a.s==="long"&&<path d="M30 46Q28 22 50 22Q72 22 70 46Q60 32 50 32Q40 32 30 46Z" fill={a.hair}/>}
 {a.s==="bun"&&<><circle cx="50" cy="20" r="8" fill={a.hair}/><path d="M30 44Q28 24 50 24Q72 24 70 44Q62 34 50 34Q38 34 30 44Z" fill={a.hair}/></>}
 {a.s==="curly"&&[34,42,50,58,66].map((x,i)=><circle key={i} cx={x} cy={i%2?26:30} r="9" fill={a.hair}/>)}
 {(a.s==="cap"||a.s==="cap2")&&<><path d="M29 40Q30 20 50 20Q70 20 71 40Z" fill={a.s==="cap"?"#1e3a8a":"#e2e8f0"}/><rect x="28" y="38" width="44" height="5" rx="2" fill={a.s==="cap"?"#172554":"#cbd5e1"}/></>}
 <circle cx="43" cy="48" r="2.2" fill="#222"/><circle cx="57" cy="48" r="2.2" fill="#222"/>
 <path d="M43 56Q50 62 57 56" stroke="#7a3b2e" strokeWidth="2.2" fill="none" strokeLinecap="round"/></svg>;}
export function Avatar({id,photoUrl,name,size=40}:{id?:string;photoUrl?:string;name?:string;size?:number}){
 const n=id&&/^a\d+$/.test(id)?AVATARS[Number(id.slice(1))]:null;
 return <span style={{width:size,height:size}} className="rounded-full overflow-hidden inline-flex items-center justify-center bg-indigo-500 text-white font-bold shrink-0">
  {photoUrl?<img src={photoUrl} alt="" className="w-full h-full object-cover"/>:n?<Face a={n}/>:<span style={{fontSize:size*0.45}}>{(name||"U").slice(0,1).toUpperCase()}</span>}</span>;}
