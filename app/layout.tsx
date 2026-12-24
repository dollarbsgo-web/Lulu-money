import "./globals.css";
import {Hind_Siliguri,Noto_Sans_Bengali} from "next/font/google";
import {AuthProvider} from "@/lib/auth";
import {BalProvider} from "@/lib/bal";
import {LangProvider} from "@/lib/i18n";
import {ToastProvider} from "@/components/Toast";
const f1=Hind_Siliguri({subsets:["bengali","latin"],weight:["400","500","600","700"],variable:"--f1",display:"swap"});
const f2=Noto_Sans_Bengali({subsets:["bengali","latin"],weight:["400","600","700"],variable:"--f2",display:"swap"});
export const metadata={title:"Lulu Money",description:"ডলার কেনা-বেচা, ওয়ালেট ও ডিজিটাল সার্ভিস",icons:{icon:"/icon.svg"}};
export const viewport={width:"device-width",initialScale:1,maximumScale:1,viewportFit:"cover",themeColor:"#10243A"};
export default function R({children}:{children:React.ReactNode}){return <html lang="bn"><body className={`${f1.variable} ${f2.variable}`}><AuthProvider><LangProvider><BalProvider><ToastProvider>{children}</ToastProvider></BalProvider></LangProvider></AuthProvider></body></html>;}
