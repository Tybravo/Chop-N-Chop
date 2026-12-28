"use client";

import { RiderAuthProvider } from "@/context/RiderAuthContext";

export default function RiderRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RiderAuthProvider>{children}</RiderAuthProvider>;
}
