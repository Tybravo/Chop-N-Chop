/** The apps people can put on their phone. Each one opens its own part of the site only. */
export type AppName = "customer" | "vendor" | "rider";

export const APP_TITLES: Record<AppName, string> = {
  customer: "Chop'n Chop app",
  vendor: "vendor app",
  rider: "rider app",
};

/** The app a page belongs to. Staff pages have none. */
export function appOf(pathname: string): AppName | null {
  const part = pathname.split("/")[1];
  if (part === "vendor" || part === "rider") return part;
  return part === "admin" || part === "hub" ? null : "customer";
}

/** Where the logo leads: the start of the part the visitor is in. */
export const homeOf = (pathname: string) => {
  const app = appOf(pathname);
  return app === "vendor" || app === "rider" ? `/${app}` : "/";
};

/** What a page of the app has to tell the browser. */
export const appMetadata = (app: AppName, title: string) => ({
  manifest: app === "customer" ? "/manifest.json" : `/${app}.json`,
  appleWebApp: { capable: true, statusBarStyle: "default" as const, title },
  icons: { icon: "/logo_icon.png", apple: `/icons/${app}-192.png` },
});
