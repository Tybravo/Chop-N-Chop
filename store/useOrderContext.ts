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
  deliveryWindow: string | null;
  isGatewayComplete: boolean;
  resolvedZone: ResolvedZone | null;
  deliveryAddress: string;

  // Actions
  setLocation: (location: string) => void;
  setDeliveryWindow: (windowId: string) => void;
  confirmGateway: () => void;
  resetContext: () => void;
  setResolvedZone: (zone: ResolvedZone | null) => void;
  setDeliveryAddress: (address: string) => void;
}

export const useOrderContext = create<OrderContextState>()(
  persist(
    (set) => ({
      location: null,
      deliveryWindow: null,
      isGatewayComplete: false,
      resolvedZone: null,
      deliveryAddress: '',

      setLocation: (location) => set({ location }),
      setDeliveryWindow: (windowId) => set({ deliveryWindow: windowId }),
      
      confirmGateway: () => set({ isGatewayComplete: true }),
      
      resetContext: () => set({ 
        location: null, 
        deliveryWindow: null, 
        isGatewayComplete: false,
        resolvedZone: null,
      }),
      setResolvedZone: (zone) => set({ resolvedZone: zone }),
      setDeliveryAddress: (deliveryAddress) => set({ deliveryAddress }),
    }),
    {
      name: 'chopnchop-context', // Key used in localStorage
    }
  )
);