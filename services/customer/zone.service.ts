import { customerApiClient } from "@/lib/api/customerApiClient";
import axios from "axios";
import type { Coordinates } from "@/lib/map-location";

export interface ResolvedZone {
  zoneId: string;
  zoneName: string;
  hubId?: string;
  deliveryFee: number;
  estimatedDeliveryMinutes?: number;
  baseDeliveryFee?: number;
  id?: string;
  name?: string;
}

export interface Zone {
  id: string;
  name: string;
  code?: string;
  description?: string;
  hubId?: string;
  status?: string;
  baseDeliveryFee?: number;
  estimatedDeliveryMinutes?: number;
  boundary?: unknown;
  boundaryWkt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const toResolvedZone = (zone: Zone) => ({
  zoneId: zone.id,
  zoneName: zone.name || zone.id,
  hubId: zone.hubId,
  deliveryFee: zone.baseDeliveryFee ?? 0,
  estimatedDeliveryMinutes: zone.estimatedDeliveryMinutes,
});

const publicApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://drive-thru-afia.onrender.com",
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "X-App-Brand": "CHOP_N_CHOP",
  },
});

export const zoneService = {
  async getHubLocation(hubId: string): Promise<Partial<Coordinates>> {
    return (await publicApiClient.get(`/api/v1/hubs/${hubId}`)).data;
  },

  async resolveLocation(latitude: number, longitude: number): Promise<ResolvedZone> {
    const response = await customerApiClient.post("/api/v1/zones/resolve", { latitude, longitude });
    const data = response.data as Partial<ResolvedZone> & Record<string, unknown>;
    return {
      zoneId: (data.zoneId as string) || (data.id as string),
      zoneName: (data.zoneName as string) || (data.name as string),
      deliveryFee: (data.deliveryFee as number) ?? (data.baseDeliveryFee as number) ?? 0,
      estimatedDeliveryMinutes: data.estimatedDeliveryMinutes as number | undefined,
      ...data,
    };
  },

  async getAllZones(): Promise<Zone[]> {
    try {
      const response = await publicApiClient.get("/api/v1/zones");
      return Array.isArray(response.data) ? response.data : response.data?.content || [];
    } catch {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || "https://drive-thru-afia.onrender.com"}/api/v1/zones`, {
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-App-Brand": "CHOP_N_CHOP",
          },
        });
        return Array.isArray(response.data) ? response.data : response.data?.content || [];
      } catch {
        // Do not attach auth for public endpoint - just return empty
        return [];
      }
    }
  },

  async getZoneById(zoneId: string): Promise<Zone> {
    const response = await customerApiClient.get(`/api/v1/zones/${zoneId}`);
    return response.data;
  },
};
