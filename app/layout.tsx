import "./globals.css";
import {Hind_Siliguri} from "next/font/google";
import {AuthProvider} from "@/lib/auth";
const f=Hind_Siliguri({subsets:["bengali","latin"],weight:["400","500","600","700"]});
export const metadata={title:"DigiDollar",description:"ডলার কেনা-বেচা ও ডিজিটাল সার্ভিস",icons:{icon:"/icon.svg"}};
export const viewport={width:"device-width",initialScale:1,themeColor:"#0a1150"};
export default function R({children}:{children:React.ReactNode}){return <html lang="bn"><body className={f.className}><AuthProvider>{children}</AuthProvider></body></html>;}
