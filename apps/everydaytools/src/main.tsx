import { initClientSentry } from "./lib/sentry";

// Initialize Sentry error reporting & tracing before React root mounts
initClientSentry();

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
