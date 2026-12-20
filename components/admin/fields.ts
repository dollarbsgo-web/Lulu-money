import type {F} from "./Crud";
export const AV:[string,string][]=[["available","Available"],["unavailable","Unavailable"],["soon","Coming soon"],["out","Out of stock"],["contact","Contact for availability"]];
export const itemFields=(cats:[string,string][]):F[]=>[
 {k:"category",l:"Category",t:"select",opts:cats,req:true},{k:"name",l:"Name",t:"text",req:true},{k:"type",l:"Type (যেমন Virtual / Physical)",t:"text"},
 {k:"imageUrl",l:"Image / Logo URL (https)",t:"url"},{k:"images",l:"অতিরিক্ত ছবির লিংক (প্রতি লাইনে একটি)",t:"lines"},
 {k:"price",l:"Fixed Price (৳)",t:"number",hint:"নির্দিষ্ট দামের সার্ভিস হলে"},{k:"rate",l:"Rate per unit (৳)",t:"number",hint:"পরিমাণ অনুযায়ী দাম হলে"},{k:"unit",l:"Unit",t:"text",ph:"USD"},
 {k:"minAmount",l:"Minimum",t:"number"},{k:"maxAmount",l:"Maximum",t:"number"},{k:"feePercent",l:"Service Charge (%)",t:"number"},{k:"priceLabel",l:"Price Label (ঐচ্ছিক)",t:"text"},
 {k:"shortDescription",l:"Short Description",t:"textarea"},{k:"fullDescription",l:"Full Description",t:"textarea"},{k:"features",l:"Features (প্রতি লাইনে একটি)",t:"lines"},
 {k:"terms",l:"Requirements / শর্ত",t:"textarea"},{k:"inputLabel",l:"ইউজারের কাছে কী তথ্য চাইবেন",t:"text",ph:"Ad Account ID"},{k:"deliveryNote",l:"Delivery Instructions",t:"textarea"},
 {k:"whatsappAfter",l:"পেমেন্ট অনুমোদনের পর WhatsApp বাটন",t:"bool"},{k:"availability",l:"Availability",t:"select",opts:AV},{k:"active",l:"Active",t:"bool"}];
export const itemSub=(r:any)=>[r.price?`৳${r.price}`:r.rate?`৳${r.rate}/${r.unit||"unit"}`:"মূল্য নেই",r.type].filter(Boolean).join(" • ");
export const draft=(names:string[],extra:any)=>names.map(name=>({data:{name,active:false,availability:"available",...extra}}));
