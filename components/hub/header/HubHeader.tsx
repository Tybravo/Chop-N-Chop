"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut, Store } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useHubAuth } from "@/context/HubAuthContext";

export function HubHeader() {
  const { work, logout, chooseHub } = useHubAuth();

  return (
    <header className="h-16 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-3 px-4 lg:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <Link href="/hub/receive" className="flex items-center gap-2.5 shrink-0" aria-label="Hub home">
          <Image src="/logo_icon.png" alt="" width={40} height={40} className="w-7 h-7 md:w-9 md:h-9 object-contain" priority />
          <Image src="/Chopnchop.png" alt="Chop n Chop" width={120} height={28} className="hidden sm:block w-auto h-5 md:h-[26px] object-contain mt-1" priority />
        </Link>
        <span className="flex items-center gap-2 px-3 py-1 min-w-0 bg-orange-50 dark:bg-orange-950/30 text-[#FC6B31] rounded-full text-sm font-medium border border-orange-100 dark:border-orange-900">
          <Store className="w-4 h-4 shrink-0" />
          <span className="truncate">{work?.hub?.name ?? "Hub"}</span>
        </span>
        {work?.hub && !work.staff.preferredHubId && (
          <button type="button" onClick={() => chooseHub(null)} className="shrink-0 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-[#FC6B31] transition-colors">Change</button>
        )}
      </div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <ThemeToggle />
        <button type="button" onClick={logout} aria-label="Logout" className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-[#FC6B31] transition-colors">
          <LogOut className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}
