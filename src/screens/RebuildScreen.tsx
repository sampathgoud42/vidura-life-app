import { motion } from "framer-motion";
import { useEffect, useState, type ChangeEvent } from "react";
import { ArrowLeft } from "../components/Icons";
import { importRebuild, loadRebuildPage, rebuildBackup } from "../lib/storage";

/**
 * Sampath's 30-day rebuild, full screen. The plan is personal and this site is public, so the app
 * ships without it: it comes from a private file and stays, with its progress, in this browser.
 */
export function RebuildScreen({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState(loadRebuildPage);
  const [loads, setLoads] = useState(0);
  const [message, setMessage] = useState("");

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

  const load = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    if (!page || window.confirm("Replace the plan and progress in this browser with the ones in this file?")) {
      const error = importRebuild(await file.text());
      setMessage(error ?? "");
      if (!error) {
        setPage(loadRebuildPage());
        setLoads((n) => n + 1); // a new key remounts the page, so it reads the new progress
        void navigator.storage?.persist?.();
      }
    }
    input.value = "";
  };

  const backUp = () => {
    const url = URL.createObjectURL(new Blob([rebuildBackup()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `30-day-rebuild-${new Date().toLocaleDateString("en-CA")}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const picker = (label: string) => (
    <label className="link-btn rebuild-pick">
      {label}
      <input type="file" accept=".json,application/json" className="sr-only" onChange={load} />
    </label>
  );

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
          <ArrowLeft size={16} /> Home
        </button>
        {page && (
          <span className="rebuild-tools">
            <button type="button" className="link-btn" onClick={backUp}>
              Back up
            </button>
            {picker("Load file")}
          </span>
        )}
        {message && <p role="alert">{message}</p>}
      </header>
      {page ? (
        <iframe
          key={loads}
          className="rebuild-page"
          srcDoc={page}
          title="30-day rebuild"
          onLoad={(e) => e.currentTarget.contentWindow?.addEventListener("keydown", (k) => k.key === "Escape" && onClose())}
        />
      ) : (
        <div className="rebuild-missing">
          <h2 className="section-title">Load your plan</h2>
          <p>Choose your private plan file. The plan and your progress are kept only in this browser and never uploaded.</p>
          {picker("Choose the file")}
          <p>Clearing this site's data removes them, so back up now and then.</p>
        </div>
      )}
    </motion.div>
  );
}
