"use client";

import { createContext, useCallback, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RiderProfile } from "@/types/rider";
import { riderSession } from "@/lib/axios";
import { useLoad } from "@/hooks/useLoad";
import { authService } from "@/services/rider/auth.service";
import { profileService } from "@/services/rider/profile.service";

interface RiderAuthContextType {
  rider: RiderProfile | null;
  /** Set when the profile couldn't be loaded, for example without a connection. */
  error: string;
  isLoading: boolean;
  login: (token: string, refreshToken: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const RiderAuthContext = createContext<RiderAuthContextType | undefined>(undefined);

// "false" means signed out, so it differs from "not loaded yet"
const loadRider = async (): Promise<RiderProfile | false> => (riderSession.exists() ? profileService.getProfile() : false);

export function RiderAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // Reloading keeps the status in step with approvals and new assignments
  const { data, error, isLoading, reload } = useLoad(loadRider, 30000);

  const login = useCallback(async (token: string, refreshToken: string) => {
    riderSession.save(token, refreshToken);
    await reload();
    router.replace("/rider/home");
  }, [reload, router]);

  const logout = useCallback(() => {
    const token = localStorage.getItem("rider_access_token");
    riderSession.clear();
    void reload();
    router.replace("/rider/login");
    if (token) authService.logout(token).catch((err) => console.warn("Logout error:", err));
  }, [reload, router]);

  // Signing out in one tab signs out the others
  useEffect(() => {
    const onStorage = (event: StorageEvent) => { if (event.key === "rider_access_token") void reload(); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [reload]);

  return (
    <RiderAuthContext.Provider value={{ rider: data || null, error, isLoading, login, logout, refresh: reload }}>
      {children}
    </RiderAuthContext.Provider>
  );
}

export function useRiderAuth() {
  const context = useContext(RiderAuthContext);
  if (context === undefined) {
    throw new Error("useRiderAuth must be used within a RiderAuthProvider");
  }
  return context;
}
