"use client";
import SettingsForm from "@/components/admin/SettingsForm";import {PageHead} from "@/components/admin/ui";
export default function P(){return <div><PageHead title="Support Management"/>
 <SettingsForm title="Support Information" fields={[{k:"whatsapp",l:"WhatsApp Number (যেমন 8801607659114)",t:"text"},{k:"email",l:"Email Address",t:"text"},{k:"supportPhone",l:"Support Phone",t:"text"},{k:"hours",l:"Support Time",t:"text",ph:"সকাল ৯টা – রাত ১১টা"},{k:"supportInstructions",l:"Support Instructions",t:"textarea"}]}/>
 <div className="a-card p-4 text-sm text-slate-400">Support Messages / টিকিট সিস্টেম ভবিষ্যতের ফিচার। এখন ইউজার WhatsApp / Email / Facebook-এ সরাসরি যোগাযোগ করে।</div></div>;}
