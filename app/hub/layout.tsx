import type { Metadata } from "next";
import { HubAuthProvider } from "@/context/HubAuthContext";

/** Staff pages can't be installed as the customers' app. */
export const metadata: Metadata = { manifest: null };

export default function HubRootLayout({ children }: { children: React.ReactNode }) {
  return <HubAuthProvider>{children}</HubAuthProvider>;
}
