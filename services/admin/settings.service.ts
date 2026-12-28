import { adminApiClient } from "@/lib/api/adminApiClient";

const SETTINGS = "/api/v1/admin/settings";

/** The backend has more settings, but these are the ones it acts on. */
export interface PlatformSettings {
  scheduledOrdersEnabled: boolean;
  dynamicSurgePricing: boolean;
}

export const settingsService = {
  get: async (): Promise<PlatformSettings> => (await adminApiClient.get(`${SETTINGS}/CHOP_N_CHOP`)).data,

  /** The backend replaces all settings at once, so the others are sent back as they are now. */
  change: async (change: Partial<PlatformSettings>): Promise<void> => {
    await adminApiClient.put(SETTINGS, { ...(await settingsService.get()), ...change });
  },
};
