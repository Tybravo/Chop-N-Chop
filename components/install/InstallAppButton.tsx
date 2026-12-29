"use client";

import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { useInstallApp } from "@/hooks/useInstallApp";
import { APP_TITLES } from "@/lib/apps";

const STEPS = {
  ios: ["Tap the Share button of your browser.", "Choose \"Add to Home Screen\".", "Tap \"Add\"."],
  firefox: ["Open the menu of your browser (three dots).", "Choose \"Install\" or \"Add to Home screen\".", "Confirm."],
};

const LOOKS = {
  /** In a menu bar. */
  small: "px-3 py-2 rounded-lg text-sm font-medium bg-[#FF6633]/10 border border-[#FF6633]/30 text-[#c9480f] dark:text-orange-400 hover:bg-[#FF6633]/20",
  /** On a landing page, next to the main button. */
  large: "px-6 py-3 rounded-[12px] font-semibold border-2 border-[#FF6633] text-[#c9480f] dark:text-orange-400 hover:bg-[#FF6633]/10",
  /** Over the page, at the bottom. */
  floating: "fixed bottom-6 right-6 z-40 px-5 py-3 rounded-full font-bold bg-[#c9480f] text-white shadow-xl shadow-orange-500/30 hover:bg-[#b03e0c]",
};

/** Offers the app of the page the visitor is on. Shows nothing to people who already use it. */
export function InstallAppButton({ look = "small", className = "" }: { look?: keyof typeof LOOKS; className?: string }) {
  const { app, way, install } = useInstallApp();
  const [showsSteps, setShowsSteps] = useState(false);
  if (!app || !way) return null;

  return (
    <>
      <button
        type="button"
        onClick={way === "prompt" ? install : () => setShowsSteps(true)}
        className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6633] ${LOOKS[look]} ${className}`}
      >
        <Download size={18} aria-hidden="true" /> {app === "customer" ? "Download the app" : `Download the ${APP_TITLES[app]}`}
      </button>
      {showsSteps && way !== "prompt" && <Steps title={`Get the ${APP_TITLES[app]}`} steps={STEPS[way]} onClose={() => setShowsSteps(false)} />}
    </>
  );
}

function Steps({ title, steps, onClose }: { title: string; steps: string[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="install-steps" className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl p-6 text-left whitespace-normal bg-white dark:bg-gray-900 text-gray-900 dark:text-white backdrop:bg-black/60">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h2 id="install-steps" className="text-xl font-bold">{title}</h2>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="p-2.5 -m-2.5"><X aria-hidden="true" /></button>
      </div>
      <ol className="list-decimal pl-5 space-y-3 text-base font-normal">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
    </dialog>
  );
}
