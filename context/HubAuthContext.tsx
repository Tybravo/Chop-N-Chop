"use client";

import { createContext, useCallback, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLoad } from "@/hooks/useLoad";
import { hubSession } from "@/lib/api/hubApiClient";
import { authService } from "@/services/hub/auth.service";
import { hubService } from "@/services/hub/hub.service";
import { Hub, HubStaff } from "@/types/hub";

const CHOSEN_HUB = "hub_chosen_id";

interface Work {
  staff: HubStaff;
  hubs: Hub[];
  /** Null until somebody without a fixed hub has chosen one. */
  hub: Hub | null;
}

interface HubAuthContextType {
  work: Work | null;
  /** Set when the account couldn't be loaded, for example without a connection. */
  error: string;
  isLoading: boolean;
  login: (token: string, refreshToken: string) => Promise<void>;
  logout: () => void;
  /** Null shows the list of hubs again. */
  chooseHub: (hubId: string | null) => Promise<void>;
  refresh: () => Promise<void>;
}

const HubAuthContext = createContext<HubAuthContextType | undefined>(undefined);

// "false" means signed out, so it differs from "not loaded yet"
const loadWork = async (): Promise<Work | false> => {
  if (!hubSession.exists()) return false;
  const [staff, hubs] = await Promise.all([authService.getProfile(), hubService.getHubs()]);
  const hub = hubs.find(({ id }) => id === (staff.preferredHubId || localStorage.getItem(CHOSEN_HUB))) ?? null;
  if (staff.preferredHubId && !hub) throw new Error("Your hub is closed at the moment. Please ask operations.");
  return { staff, hubs, hub };
};

export function HubAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data, error, isLoading, reload } = useLoad(loadWork);

  const login = useCallback(async (token: string, refreshToken: string) => {
    hubSession.save(token, refreshToken);
    await reload();
    router.replace("/hub/receive");
  }, [reload, router]);

  const logout = useCallback(() => {
    const token = hubSession.accessToken();
    hubSession.clear();
    void reload();
    router.replace("/hub/login");
    if (token) authService.logout(token).catch((err) => console.warn("Logout error:", err));
  }, [reload, router]);

  // The device usually stays at the hub, so the choice outlives the session
  const chooseHub = useCallback(async (hubId: string | null) => {
    if (hubId) localStorage.setItem(CHOSEN_HUB, hubId);
    else localStorage.removeItem(CHOSEN_HUB);
    await reload();
  }, [reload]);

  // Signing out or changing the hub in one tab does the same in the others
  useEffect(() => {
    const onStorage = ({ key }: StorageEvent) => { if (key === hubSession.accessKey || key === CHOSEN_HUB) void reload(); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [reload]);

  return (
    <HubAuthContext.Provider value={{ work: data || null, error, isLoading, login, logout, chooseHub, refresh: reload }}>
      {children}
    </HubAuthContext.Provider>
  );
}

export function useHubAuth() {
  const context = useContext(HubAuthContext);
  if (context === undefined) {
    throw new Error("useHubAuth must be used within a HubAuthProvider");
  }
  return context;
}
