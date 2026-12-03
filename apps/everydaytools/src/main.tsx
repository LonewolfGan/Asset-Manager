import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

document.getElementById("seo-ssr-style")?.remove();
// React 19 Helmet hoists native <link> tags without replacing static SSR links, so purge static ones pre-mount
document.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((el) => el.remove());
createRoot(document.getElementById("root")!).render(<App />);

function initKofiWidget() {
  if (document.querySelector('script[src*="overlay-widget.js"]')) return;
  const labelFrames = () => {
    document.querySelectorAll('iframe[id^="kofi-wo-container"]').forEach((el) => {
      if (!el.getAttribute('title')) {
        el.setAttribute('title', 'Support EverydayTools on Ko-fi');
      }
    });
  };
  const observer = new MutationObserver(labelFrames);
  observer.observe(document.body, { childList: true, subtree: true });

  const s = document.createElement("script");
  s.src = "https://storage.ko-fi.com/cdn/scripts/overlay-widget.js";
  s.async = true;
  s.onload = () => {
    const kofi = (window as unknown as { kofiWidgetOverlay?: { draw: (id: string, opts: Record<string, string>) => void } }).kofiWidgetOverlay;
    kofi?.draw("everydaytools", {
      type: "floating-chat",
      "floating-chat.donateButton.text": "Support me",
      "floating-chat.donateButton.background-color": "#f45d22",
      "floating-chat.donateButton.text-color": "#fff",
    });
    labelFrames();
    setTimeout(() => observer.disconnect(), 4000);
  };
  s.onerror = () => observer.disconnect();
  document.body.appendChild(s);
}

// Defer Sentry, PostHog, and Ko-fi until first user gesture or post-load quiet window to eliminate Mobile TBT
if (typeof window !== "undefined") {
  let started = false;
  const events = ["pointerdown", "keydown", "touchstart", "scroll"] as const;
  const runDeferred = () => {
    if (started) return;
    started = true;
    for (const evt of events) {
      window.removeEventListener(evt, runDeferred);
    }
    if ((import.meta.env.VITE_SENTRY_DSN as string | undefined)?.trim()) {
      void import("./lib/sentry").then((m) => m.initClientSentry());
    }
    void import("./lib/posthog").then((m) => m.initPostHog());
    initKofiWidget();
  };
  for (const evt of events) {
    window.addEventListener(evt, runDeferred, { once: true, passive: true });
  }
  const scheduleFallback = () => setTimeout(runDeferred, 7500);
  if (document.readyState === "complete") {
    scheduleFallback();
  } else {
    window.addEventListener("load", scheduleFallback, { once: true });
  }
}

