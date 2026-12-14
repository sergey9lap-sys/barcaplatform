let loading: Promise<boolean> | null = null;

/** Call from an effect: Telegram writes viewport CSS onto <html> as it loads. */
export function loadTelegramSdk(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as Window & {Telegram?: {WebApp?: unknown}}).Telegram?.WebApp) return Promise.resolve(true);
  if (loading) return loading;
  loading = new Promise<boolean>(resolve => {
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-web-app.js";
    script.async = true;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.onload = script.onerror = null;
      if (!ok) { script.remove(); loading = null; }
      // Local preview can still authenticate without the SDK. Production cannot
      // authenticate without signed initData; it retains the existing retry flow.
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 10000);
    script.onload = () => finish(true);
    script.onerror = () => finish(false);
    document.head.appendChild(script);
  });
  return loading;
}
