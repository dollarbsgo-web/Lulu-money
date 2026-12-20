"use client";
import Crud from "@/components/admin/Crud";import {PageHead} from "@/components/admin/ui";
export default function P(){return <div><PageHead title="Banner Management" sub="হোমপেজ স্লাইডার। ক্রম পরিবর্তন করতে উপর/নিচ বাটন ব্যবহার করুন।"/><Crud col="banners" embedded archive={false} defaults={{active:true}} sub={r=>r.targetUrl||"লিংক নেই"}
 fields={[{k:"title",l:"Banner Title",t:"text"},{k:"subtitle",l:"Description",t:"text"},{k:"imageUrl",l:"Banner Image URL (https)",t:"url",req:true},{k:"buttonText",l:"Button Text",t:"text"},{k:"targetUrl",l:"Button Link (যেমন /buy বা https://…)",t:"text"},{k:"startAt",l:"Start Date",t:"date"},{k:"endAt",l:"End Date",t:"date"},{k:"active",l:"Active",t:"bool"}]}/></div>;}
