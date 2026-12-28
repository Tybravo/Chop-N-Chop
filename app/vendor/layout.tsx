import type { Metadata } from "next";
import { VendorAuthProvider } from "@/context/VendorAuthContext";
import { appMetadata } from "@/lib/apps";

export const metadata: Metadata = { title: "Chop'n Chop Vendor", ...appMetadata("vendor", "CNC Vendor") };

export default function VendorRootLayout({ children }: { children: React.ReactNode }) {
  return <VendorAuthProvider>{children}</VendorAuthProvider>;
}
