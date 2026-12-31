import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ResolvedZone {
  zoneId: string;
  zoneName: string;
  /** Missing on zones saved by older versions. */
  hubId?: string;
  deliveryFee: number;
  estimatedDeliveryMinutes?: number;
  latitude?: number;
  longitude?: number;
}

interface OrderContextState {
  // State
  location: string | null;
  /** The ID of a delivery slot, or of a drop without slots. It may be over by now: see useDeliveryWindows. */
  deliveryWindow: string | null;
  resolvedZone: ResolvedZone | null;
  deliveryAddress: string;

  // Actions
  setLocation: (location: string) => void;
  setDeliveryWindow: (windowId: string) => void;
  setResolvedZone: (zone: ResolvedZone | null) => void;
  setDeliveryAddress: (address: string) => void;
}

export const useOrderContext = create<OrderContextState>()(
  persist(
    (set) => ({
      location: null,
      deliveryWindow: null,
      resolvedZone: null,
      deliveryAddress: '',

      setLocation: (location) => set({ location }),
      setDeliveryWindow: (windowId) => set({ deliveryWindow: windowId }),
      setResolvedZone: (zone) => set({ resolvedZone: zone }),
      setDeliveryAddress: (deliveryAddress) => set({ deliveryAddress }),
    }),
    {
      name: 'chopnchop-context', // Key used in localStorage
    }
  )
);