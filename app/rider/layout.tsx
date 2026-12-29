import type { Metadata } from "next";
import { RiderAuthProvider } from "@/context/RiderAuthContext";
import { appMetadata } from "@/lib/apps";

export const metadata: Metadata = { title: "Chop'n Chop Rider", ...appMetadata("rider", "CNC Rider") };

export default function RiderRootLayout({ children }: { children: React.ReactNode }) {
  return <RiderAuthProvider>{children}</RiderAuthProvider>;
}
