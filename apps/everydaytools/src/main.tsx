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

// Defer PostHog initialization after critical render path
if (typeof window !== "undefined") {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => {
      void initPostHog();
    });
  } else {
    setTimeout(() => {
      void initPostHog();
    }, 0);
  }
}

