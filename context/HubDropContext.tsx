"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useLoad } from "@/hooks/useLoad";
import { lagosTime } from "@/services/customer/menu.service";
import { hubService } from "@/services/hub/hub.service";
import { HubDrop } from "@/types/hub";

interface HubDropContextType {
  drops: HubDrop[] | null;
  /** The drop that all screens show. */
  drop: HubDrop | undefined;
  choose: (dropId: string) => void;
  error: string;
  reload: () => Promise<void>;
}

const HubDropContext = createContext<HubDropContextType | undefined>(undefined);

/** Work starts when ordering closes, so the drop that closed last is the one at hand. */
const atHand = (drops: HubDrop[]) =>
  drops.findLast(({ closeTime }) => closeTime && lagosTime(closeTime) <= new Date()) ?? drops[0];

export function HubDropProvider({ children }: { children: React.ReactNode }) {
  const [chosen, setChosen] = useState("");
  const suggested = useRef("");

  const load = useCallback(async () => {
    const drops = await hubService.getTodaysDrops();
    // Kept while the page is open: the screens must not change to another drop under somebody's hands
    if (!drops.some(({ id }) => id === suggested.current)) suggested.current = atHand(drops)?.id ?? "";
    return { drops, suggested: suggested.current };
  }, []);
  const { data, error, reload } = useLoad(load, 60000);

  const find = (dropId?: string) => data?.drops.find(({ id }) => id === dropId);
  return (
    <HubDropContext.Provider value={{ drops: data?.drops ?? null, drop: find(chosen) ?? find(data?.suggested), choose: setChosen, error, reload }}>
      {children}
    </HubDropContext.Provider>
  );
}

export function useHubDrop() {
  const context = useContext(HubDropContext);
  if (context === undefined) {
    throw new Error("useHubDrop must be used within a HubDropProvider");
  }
  return context;
}
