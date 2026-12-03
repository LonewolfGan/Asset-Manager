import { initClientSentry } from "./lib/sentry";
import { initPostHog } from "./lib/posthog";

// Initialize Sentry error reporting & tracing before React root mounts
initClientSentry();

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

// Defer PostHog & Ko-fi widget initialization after critical render path
if (typeof window !== "undefined") {
  const runDeferred = () => {
    void initPostHog();
    initKofiWidget();
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(runDeferred);
  } else {
    setTimeout(runDeferred, 0);
  }
}

