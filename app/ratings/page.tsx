import { isTelegramMode } from "@/lib/telegram/mode";
import { redirect } from "next/navigation";
export default function RatingsPage(){if(isTelegramMode())return null;redirect("/matches");}
