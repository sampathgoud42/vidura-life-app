import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowLeft } from "../components/Icons";

const API = "/api/rebuild";

/**
 * Sampath's 30-day rebuild, full screen. The plan is personal and this repository is public, so
 * neither the plan nor the progress is in the app: server/rebuild-store.mjs serves both from data/rebuild/.
 */
export function RebuildScreen({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    // Hosts without the private files may answer with the app's own HTML, so check the type too.
    fetch(`${API}/progress`, { cache: "no-store" })
      .then((r) => setState(r.ok && r.headers.get("content-type")?.includes("json") ? "ready" : "missing"))
      .catch(() => setState("missing"));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <motion.div
      className="rebuild"
      role="dialog"
      aria-modal="true"
      aria-label="30-day rebuild"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <header className="rebuild-bar">
        <button type="button" className="link-btn guide-back" onClick={onClose} autoFocus>
          <ArrowLeft size={16} /> Back to home
        </button>
      </header>
      {state === "ready" && <iframe className="rebuild-page" src={`${API}/page.html#day`} title="30-day rebuild" />}
      {state === "missing" && (
        <div className="rebuild-missing">
          <h2 className="section-title">Your plan isn't on this device</h2>
          <p>
            It is kept privately on your own computer and opens only there.{" "}
            <a className="link-btn" href="https://claude.ai/artifact/EVqFVF84X9QNgtk7uXyHYs#day" target="_blank" rel="noopener noreferrer">
              Open the original on claude.ai
            </a>
          </p>
        </div>
      )}
    </motion.div>
  );
}
