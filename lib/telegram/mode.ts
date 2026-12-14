// A deployment mode of the main platform, not a second frontend project.
export function isTelegramMode() {
  return process.env.TELEGRAM_MINI_APP === "1";
}

export const TELEGRAM_PATHS = ["/", "/city", "/matches", "/fantasy", "/ratings", "/leaderboards", "/profile", "/shop", "/admin", "/journey", "/fan-zone", "/community", "/club"];

export function telegramPathAllowed(path: string) {
  return TELEGRAM_PATHS.includes(path) || /^\/matches\/[^/]+$/.test(path) || path.startsWith("/api/telegram/") || path.startsWith("/_next/") || /\.[a-z\d]+$/i.test(path);
}

