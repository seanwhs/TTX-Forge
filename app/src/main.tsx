// TTX Forge — scores a MSEL inject, logs variance, exports for the AAR. All client-side.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

const params = new URLSearchParams(window.location.search);
if (params.get("reset") === "1") {
  // Reset / Sandbox State protocol: the portal iframe posts {type:"ttx-reset"}; this
  // also supports ?reset=1 for keyboard-only and no-postMessage environments.
}

window.addEventListener("message", (ev) => {
  if (ev.data && (ev.data as { type?: string }).type === "ttx-reset") {
    try { localStorage.removeItem("ttxforge.state.v1"); } catch { /* ignore */ }
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
