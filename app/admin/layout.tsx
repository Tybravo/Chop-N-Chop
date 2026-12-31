import type { Metadata } from "next";
import { AdminAuthProvider } from "@/context/AdminAuthContext";

// The only place that mounts AdminAuthProvider: a second one would redirect too, and the two would send people back and
// forth between login and dashboard. Not in the root layout, or the vendors' and riders' apps would load admin code.

/** Staff pages can't be installed as the customers' app. */
export const metadata: Metadata = { manifest: null };

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
