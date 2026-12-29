import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { type AppName, appOf } from "@/lib/apps";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window { installPrompt?: { event: InstallPrompt; manifest: string } }
}

const isInsideApp = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** iPhones, iPads and Firefox on Android can install the app too, but only from their own menu. */
function menuOf(): "ios" | "firefox" | null {
  const { userAgent, maxTouchPoints } = navigator;
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return "ios";
  return /Android.*Firefox/.test(userAgent) ? "firefox" : null;
}

type Way = "prompt" | "ios" | "firefox" | null;

const manifestOf = (app: AppName) => (app === "customer" ? "/manifest.json" : `/${app}.json`);

function wayFor(app: AppName | null): Way {
  if (!app || isInsideApp()) return null;
  // An offer for another part of the site would install the wrong app
  return window.installPrompt?.manifest === manifestOf(app) ? "prompt" : menuOf();
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("installchange", onChange);
  return () => window.removeEventListener("installchange", onChange);
};

/** Browsers use the first manifest of a page. After a very early click on a link, the previous page's one can still be there. */
function putManifestFirst(app: AppName) {
  const links = [...document.querySelectorAll('link[rel="manifest"]')];
  const right = links.find((link) => link.getAttribute("href") === manifestOf(app));
  if (right && right !== links[0]) document.head.prepend(right);
}

/** How the visitor can get the app of the page they are on. `way` is null when they have it or can't install it. */
export function useInstallApp() {
  const app = appOf(usePathname());
  const way = useSyncExternalStore<Way>(subscribe, () => wayFor(app), () => null);

  useEffect(() => {
    if (!app) return;
    putManifestFirst(app);
    const observer = new MutationObserver(() => putManifestFirst(app));
    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, [app]);

  /** Opens the browser's own dialog. */
  const install = async () => {
    const offer = window.installPrompt?.event;
    if (!offer) return;
    await offer.prompt();
    await offer.userChoice;
    // An offer can be used once. The browser sends a new one if the visitor said no
    window.installPrompt = undefined;
    window.dispatchEvent(new Event("installchange"));
  };

  return { app, way, install };
}

export const useIsInsideApp = () => useSyncExternalStore(() => () => {}, isInsideApp, () => false);
