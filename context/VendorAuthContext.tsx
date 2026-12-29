"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useRefresh } from "@/hooks/useRefresh";
import { VendorProfile } from "@/types/vendor";
import { authService } from "@/services/vendor/auth.service";
import { vendorService } from "@/services/vendor/vendor.service";

interface VendorAuthContextType {
  user: VendorProfile | null;
  login: (user: VendorProfile, token: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<VendorProfile>) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** The profile couldn't be loaded, for example without a connection. */
  isUnreachable: boolean;
  retry: () => Promise<void>;
}

const VendorAuthContext = createContext<VendorAuthContextType | undefined>(undefined);

export function VendorAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<VendorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Without a connection the token is still good, so the vendor stays signed in and the next try follows by itself
  const [isUnreachable, setIsUnreachable] = useState(false);

  // The profile is never kept on the device. It comes from the backend with the saved token.
  const loadProfile = useCallback(async () => {
    const hasToken = () => !!localStorage.getItem("vendor_access_token");
    try {
      const profile = hasToken() ? await vendorService.getProfile() : null;
      setUser(profile);
      setIsUnreachable(false);
    } catch (error) {
      console.warn("Couldn't load the vendor's profile", error);
      setIsUnreachable(hasToken()); // The API client removes a token that the backend refuses
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { void Promise.resolve().then(loadProfile); }, [loadProfile]);
  useRefresh(() => isUnreachable && loadProfile(), isUnreachable ? 5000 : null);

  useEffect(() => {
    if (!isLoading) {
      const isAuthRoute = pathname.startsWith("/vendor/login") || 
                          pathname.startsWith("/vendor/register") || 
                          pathname.startsWith("/vendor/verify-otp");
      
      const isDashboardRoute = /^\/vendor\/[^/]+\/./.test(pathname);

      if (!user && !isUnreachable && isDashboardRoute) {
        router.push("/vendor/login");
      }

      if (user && isAuthRoute) {
        // Redirect to their specific vendor dashboard using their email
        // Or if the URL already has a vendor email, use it.
        const vendorEmail = user.email.replace(/[@.]/g, "_"); // Simple slugification for demo
        router.push(`/vendor/${vendorEmail}/dashboard`);
      }
    }
  }, [user, isLoading, isUnreachable, pathname, router]);

  const login = (userData: VendorProfile, token: string) => {
    setUser(userData);
    // Token only — the vendor profile itself is never persisted.
    localStorage.setItem("vendor_access_token", token);
    
    const vendorEmail = userData.email.replace(/[@.]/g, "_");
    router.push(`/vendor/${vendorEmail}/dashboard`);
  };

  const updateUser = (updates: Partial<VendorProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
  };

  // Keep vendor status (approval / suspension) in sync with the
  // backend so the dashboard and header reflect admin actions automatically.
  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    const syncStatus = async () => {
      try {
        const status = await vendorService.getStatus();
        if (cancelled) return;

        setUser((current) => {
          if (!current) return current;

          const changed =
            current.vendorStatus !== status.vendorStatus ||
            current.kycStatus !== status.kycStatus ||
            current.kycCompleted !== status.kycCompleted;

          if (!changed) return current;
          return {
            ...current,
            vendorStatus: status.vendorStatus,
            kycStatus: status.kycStatus,
            kycCompleted: status.kycCompleted,
          };
        });
      } catch (error) {
        console.warn("Vendor status sync failed:", error);
      }

      // Also refresh profile periodically to keep logo/image in sync
      try {
        const profile = await vendorService.getProfile();
        if (cancelled) return;
        setUser((current) => {
          if (!current) return current;
          if (current.logoUrl === profile.logoUrl) return current;
          return { ...current, logoUrl: profile.logoUrl };
        });
      } catch (error) {
        console.warn("Vendor profile sync failed:", error);
      }
    };

    syncStatus();
    const intervalId = setInterval(syncStatus, 30000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const logout = async () => {
    setUser(null);
    // Only the token is ever stored; the profile never lives in localStorage.
    localStorage.removeItem("vendor_access_token");
    router.push("/vendor/login");

    try {
      await authService.logout();
    } catch (error) {
      console.warn("Logout error:", error);
    }
  };

  return (
    <VendorAuthContext.Provider value={{ user, login, logout, updateUser, isAuthenticated: !!user, isLoading, isUnreachable, retry: loadProfile }}>
      {children}
    </VendorAuthContext.Provider>
  );
}

export function useVendorAuth() {
  const context = useContext(VendorAuthContext);
  if (context === undefined) {
    throw new Error("useVendorAuth must be used within a VendorAuthProvider");
  }
  return context;
}
