"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useIsInsideApp } from "@/hooks/useInstallApp";

/** Landing pages are for people who haven't joined yet. In the installed app they lead on to the login. */
export function SkipLandingInApp({ to }: { to: string }) {
  const router = useRouter();
  const isInsideApp = useIsInsideApp();
  useEffect(() => { if (isInsideApp) router.replace(to); }, [isInsideApp, router, to]);
  return null;
}
