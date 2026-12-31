"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export function Notice({ text, tone = "error", onClose }: { text: string; tone?: "error" | "success"; onClose?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const answersAnAction = !!onClose;

  // The button that was tapped may be far below the message
  useEffect(() => {
    if (text && answersAnAction) box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [text, answersAnAction]);

  if (!text) return null;
  return (
    <div
      ref={box}
      role={tone === "error" ? "alert" : "status"}
      className={`p-4 border rounded-lg text-sm flex justify-between items-start gap-3 ${
        tone === "error"
          ? "bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
          : "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400"
      }`}
    >
      <span>{text}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Close message" className="shrink-0">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
