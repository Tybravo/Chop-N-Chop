"use client";

import { HubAuthProvider } from "@/context/HubAuthContext";

export default function HubRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HubAuthProvider>{children}</HubAuthProvider>;
}
