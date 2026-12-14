import { type NextRequest, NextResponse } from "next/server";
import { isTelegramMode, telegramPathAllowed } from "@/lib/telegram/mode";

import { updateSession } from "@/lib/supabase/middleware";

export function middleware(request: NextRequest) {
  if (isTelegramMode()) {
    if (!telegramPathAllowed(request.nextUrl.pathname)) return NextResponse.redirect(new URL(`${request.nextUrl.basePath||''}/`, process.env.MINI_APP_URL||request.url));
    return NextResponse.next();
  }
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
