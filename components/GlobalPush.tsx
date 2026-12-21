"use client";
import {usePathname} from "next/navigation";
import {useAuth} from "@/lib/auth";
import PushPrompt from "./PushPrompt";
export default function GlobalPush(){const path=usePathname();const {user}=useAuth();if(path.startsWith("/admin"))return null;return <PushPrompt uid={user?.uid}/>;}
