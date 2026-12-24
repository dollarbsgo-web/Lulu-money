// ক্যাটাগরি অনুযায়ী অর্ডার ফর্মের ফিল্ড (তথ্য সংগ্রহ)। কখনো পাসওয়ার্ড/PIN/OTP চাওয়া হয় না।
export type F={key:string;label:string;type?:"text"|"email"|"tel"|"url"|"textarea";req?:boolean};
const WA:F={key:"whatsapp",label:"WhatsApp নম্বর",type:"tel",req:true};
const NOTE:F={key:"note",label:"অতিরিক্ত নোট (ঐচ্ছিক)",type:"textarea"};
export function fieldsFor(it:any):F[]{
 const cat=String(it?.category||"");
 if(Array.isArray(it?.fieldList)&&it.fieldList.length)return it.fieldList;
 if(cat==="ads")return [{key:"adAccountId",label:"Ad Account ID",req:true},{key:"adAccountName",label:"Ad Account নাম",req:true},{key:"businessId",label:"Business Manager ID (ঐচ্ছিক)"},{key:"pageLink",label:"পেজ/ওয়েবসাইট লিংক",type:"url"},WA,NOTE];
 if(cat==="digital"||cat==="account")return [{key:"deliveryEmail",label:"ডেলিভারির ইমেইল",type:"email",req:true},WA,NOTE];
 if(cat==="card_account"||cat==="card_purchase")return [{key:"deliveryEmail",label:"ইমেইল",type:"email",req:true},WA,NOTE];
 if(cat==="intl")return [{key:"receiver",label:"রিসিভারের তথ্য (নাম/অ্যাকাউন্ট)",type:"textarea",req:true},WA,NOTE];
 return it?.inputLabel?[{key:"acct",label:String(it.inputLabel),req:true}]:[WA];}
export function validate(fs:F[],v:any):string{for(const f of fs){const x=String(v[f.key]||"").trim();
 if(f.req&&!x)return `${f.label} লিখুন।`;
 if(x&&f.type==="email"&&!/^\S+@\S+\.\S+$/.test(x))return "সঠিক ইমেইল দিন।";
 if(x&&f.type==="tel"&&x.replace(/\D/g,"").length<10)return "সঠিক WhatsApp নম্বর দিন।";
 if(x&&f.type==="url"&&!/^https?:\/\//i.test(x))return `${f.label}: https:// দিয়ে শুরু করুন।`;}return "";}
