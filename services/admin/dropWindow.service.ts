import { adminApiClient } from "@/lib/axios";
import {
  ConfigureDropWindowRequest,
  DeliveryTime,
  DropWindowResponse,
  DropWindowType,
  NewDeliveryTime,
} from "@/types/admin";
import { formatApiError } from "@/lib/format-error";

const WINDOWS = "/api/v1/admin/drops/windows";
const deliveryTimes = (menuId: string) => `/api/v1/admin/drops/menus/${menuId}/delivery-windows`;

export const dropWindowService = {
  /**
   * Configure a structural delivery window container via
   * POST /api/v1/admin/drops/windows.
   */
  configureWindow: async (
    payload: ConfigureDropWindowRequest
  ): Promise<DropWindowResponse> => {
    try {
      const response = await adminApiClient.post(WINDOWS, payload);
      return response.data?.data || response.data;
    } catch (error) {
      throw new Error(formatApiError(error, "Failed to configure drop window"));
    }
  },

  /** List all configured drop windows via GET /api/v1/admin/drops/windows. */
  getDropWindows: async (): Promise<DropWindowResponse[]> => {
    try {
      const response = await adminApiClient.get(WINDOWS);
      return response.data?.data ?? [];
    } catch (error) {
      throw new Error(formatApiError(error, "Failed to fetch drop windows"));
    }
  },

  updateWindow: async (windowId: string, payload: ConfigureDropWindowRequest): Promise<void> => {
    await adminApiClient.put(`${WINDOWS}/${windowId}`, payload);
  },

  /** Stops new orders; orders already placed go on. */
  suspendWindow: async (windowId: string): Promise<void> => {
    await adminApiClient.patch(`${WINDOWS}/${windowId}/suspend`);
  },

  reactivateWindow: async (windowId: string): Promise<void> => {
    await adminApiClient.patch(`${WINDOWS}/${windowId}/reactivate`);
  },

  /** Refused once customers have ordered from it. */
  deleteWindow: async (windowId: string): Promise<void> => {
    await adminApiClient.delete(`${WINDOWS}/${windowId}`);
  },

  getDeliveryTimes: async (menuId: string): Promise<DeliveryTime[]> =>
    (await adminApiClient.get(deliveryTimes(menuId))).data.data,

  addDeliveryTime: async (menuId: string, payload: NewDeliveryTime): Promise<void> => {
    await adminApiClient.post(deliveryTimes(menuId), payload);
  },

  removeDeliveryTime: async (menuId: string, timeId: string): Promise<void> => {
    await adminApiClient.delete(`${deliveryTimes(menuId)}/${timeId}`);
  },

  /**
   * Type guard helper so UI chips can mark up selected window types safely.
   */
  isWindowType: (value: unknown): value is DropWindowType =>
    ["BREAKFAST", "LUNCH", "DINNER", "ALL_DAY"].includes(String(value)),
};