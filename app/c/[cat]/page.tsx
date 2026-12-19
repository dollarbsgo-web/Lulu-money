"use client";
import {useParams} from "next/navigation";
import {Shell,Empty} from "@/lib/ui";import {ItemGrid} from "@/components/ItemList";import {CATS} from "@/lib/cats";
export default function P(){const {cat}=useParams() as any;const c=CATS[cat];
 return c?<Shell back title={c.t}><ItemGrid cat={cat}/></Shell>:<Shell back><Empty text="ক্যাটাগরি পাওয়া যায়নি।"/></Shell>;}
