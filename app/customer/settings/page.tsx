"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/app/context/ThemeContext";
import { useMounted } from "@/hooks/useMounted";
import { customerSession } from "@/lib/api/customerApiClient";
import { PinDialog } from "@/components/customer/auth/PinDialog";
import { 
  ArrowLeft, 
  Moon, 
  Sun, 
  KeyRound, 
  ChevronRight,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  
  const isMounted = useMounted();

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  const isDark = isMounted && theme === "dark";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pb-32 pt-4 px-4 sm:px-6 lg:px-8 selection:bg-[#FC6B31] selection:text-white">
      <div className="max-w-md sm:max-w-xl lg:max-w-2xl mx-auto space-y-6">
        
        {/* TOP HEADER */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => router.push("/customer/profile")}
            aria-label="Go back to profile"
            className="w-11 h-11 rounded-full bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 flex items-center justify-center text-gray-700 dark:text-gray-300 shadow-sm hover:bg-gray-50 dark:hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">Settings</h1>
          <div className="w-10 h-10" />
        </div>

        {/* APPEARANCE SECTION */}
        <section className="space-y-2">
          <h2 className="text-[13px] font-extrabold text-gray-500 uppercase tracking-wider px-2">Appearance</h2>
          <div className="bg-white dark:bg-zinc-900 rounded-[24px] p-2 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <div className="flex items-center justify-between p-3 rounded-2xl">
              <div className="flex items-center gap-3" id="settings-dark-mode-label">
                <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-zinc-800 flex items-center justify-center text-gray-800 dark:text-zinc-200">
                  {isMounted ? (
                    isDark ? (
                      <Moon className="w-5 h-5 text-indigo-400" />
                    ) : (
                      <Sun className="w-5 h-5 text-[#FC6B31]" />
                    )
                  ) : (
                    <div className="w-5 h-5" />
                  )}
                </div>
                <div className="text-left">
                  <span className="text-sm font-bold text-gray-900 dark:text-white block">Dark Mode</span>
                  <span className="text-[11px] text-gray-400">
                    Currently: <strong className="text-gray-700 dark:text-gray-200 capitalize">{isMounted ? theme : "Loading..."}</strong>
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-labelledby="settings-dark-mode-label"
                aria-checked={isDark}
                onClick={toggleTheme}
                className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer items-center rounded-full border-2 transition-all duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC6B31] shadow-inner ${
                  isDark 
                    ? "bg-zinc-900 border-indigo-500" 
                    : "bg-orange-100 border-[#FC6B31]"
                }`}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              >
                <span className="absolute left-2 text-[10px] font-extrabold text-[#FC6B31]">☀️</span>
                <span className="absolute right-2 text-[10px] font-extrabold text-indigo-400">🌙</span>
                <span className={`pointer-events-none relative inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-300 ease-in-out ${
                  isDark ? "translate-x-8 bg-indigo-600" : "translate-x-1 bg-[#FC6B31]"
                }`} />
              </button>
            </div>
          </div>
        </section>

        {/* SECURITY SECTION */}
        <section className="space-y-2">
          <h2 className="text-[13px] font-extrabold text-gray-500 uppercase tracking-wider px-2">Security</h2>
          <div className="bg-white dark:bg-zinc-900 rounded-[24px] p-2 border border-gray-100 dark:border-zinc-800 shadow-sm space-y-1">
            
            {/* Change PIN Button Trigger */}
            <button 
              onClick={() => (customerSession.exists() ? setIsPinModalOpen(true) : router.push("/customer/login"))}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-zinc-800 text-[#FC6B31] flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <span className="text-sm font-bold text-gray-900 dark:text-white block">Security PIN</span>
                  <span className="text-[11px] text-gray-400">Create or change the PIN you sign in with</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

          </div>
        </section>

      </div>

      {isPinModalOpen && <PinDialog onClose={() => setIsPinModalOpen(false)} />}

    </div>
  );
}