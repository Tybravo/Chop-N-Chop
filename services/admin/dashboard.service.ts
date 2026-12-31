import { adminApiClient } from "@/lib/api/adminApiClient";
import type { AdminCustomer, AdminOrder, AdminOverview, AdminPayment, Page } from "@/types/admin";

const OVERVIEW = "/api/v1/admin/overview";
const PAGE_SIZE = 20;

const getPage = async <T>(url: string, page: number, params = {}): Promise<Page<T>> =>
  (await adminApiClient.get(url, { params: { page, size: PAGE_SIZE, ...params } })).data;

/** All lists start with the newest. Pages count from 0. */
export const dashboardService = {
  getOverview: async (): Promise<AdminOverview> => (await adminApiClient.get(OVERVIEW)).data,
  /** `search` is part of an order number. */
  getOrders: (page: number, search?: string) => getPage<AdminOrder>("/api/v1/admin/orders", page, { brand: "CHOP_N_CHOP", search }),
  getCustomers: (page: number) => getPage<AdminCustomer>(`${OVERVIEW}/customers`, page),
  getPayments: (page: number) => getPage<AdminPayment>(`${OVERVIEW}/payments`, page),
};
