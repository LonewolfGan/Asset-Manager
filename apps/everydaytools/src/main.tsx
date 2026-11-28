import { initClientSentry } from "./lib/sentry";
import { initPostHog } from "./lib/posthog";

// Initialize Sentry error reporting & tracing before React root mounts
initClientSentry();
// Initialize PostHog product analytics & conversion funnels (if configured)
initPostHog();

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

