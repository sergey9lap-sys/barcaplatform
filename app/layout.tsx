import "./telegram-club.css";
import "./telegram-insights.css";
import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { canAccessAdmin } from "@/lib/admin";
import { getCurrentProfile, getCurrentUser } from "@/lib/data";
import "./globals.css";
import "./telegram-home.css";
import "./telegram.css";
import "./telegram-supporters.css";
import "./telegram-studio.css";
import "./telegram-collection.css";
import "./telegram-calendar.css";
import "./telegram-journey.css";
import "./telegram-fan-zone.css";
import "./telegram-season-admin.css";
import "./telegram-motion.css";
import "./telegram-identity.css";
import "./telegram-identity-v2.css";
import "./telegram-matchday.css";
import "./telegram-path.css";
import "./telegram-focus.css";
import { isTelegramMode } from "@/lib/telegram/mode";
import { TelegramPlatform } from "@/components/telegram/telegram-platform";

const TELEGRAM_DIRECTION = "<!-- THESIS: The main Barcelona Platform becomes a focused Telegram Mini App; preserve its field and circular player portraits. OWN-WORLD: Deep blue and garnet, original photographs, real club crests, approved adult 3D player cutouts, independent backgrounds and frames. STORY: Save football choices, share PNGs, earn experience, unlock personal kits, invite active friends; coins never buy league points. FIRST VIEWPORT: Home retains its team photograph and next fixture. Profile leads with the full selected player scene, identity and accessible collection tabs. FORM: Operate; COLLECTION-2026-10 extends the user's established platform, no replacement-world seed. FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md -->";

export const metadata: Metadata = {
  title: "Платформа болельщиков Барсы",
  description: "Мобильное приложение с прогнозами для футбольных болельщиков.",
};
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (isTelegramMode()) {
    return <html lang="ru" data-scroll-behavior="smooth"><body className="telegram-mode"><div hidden dangerouslySetInnerHTML={{__html:TELEGRAM_DIRECTION}}/><TelegramPlatform /></body></html>;
  }
  const [profile, user] = await Promise.all([getCurrentProfile(), getCurrentUser()]);
  const isAdmin = canAccessAdmin(user?.email, profile?.is_admin ?? false);

  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body>
        <AppShell profile={profile} isAdmin={isAdmin}>{children}</AppShell>
      </body>
    </html>
  );
}
