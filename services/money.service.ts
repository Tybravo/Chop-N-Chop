import { AxiosInstance } from "axios";
import { adminApiClient } from "@/lib/api/adminApiClient";
import { hubApiClient } from "@/lib/api/hubApiClient";
import { HeldPayout, MoneyApprover, PayoutRequest, PayoutResult, RefundCandidate, StaffRole, WaitingRefund } from "@/types/money";

const ORDERS = "/api/v1/admin/orders";
const WALLETS = "/api/v1/admin/wallets";
const APPROVERS = "/api/v1/admin/money-approvers";

/** The backend checks the permission on every one of these calls. */
const createMoneyService = (client: AxiosInstance) => ({
  mayApprove: async (): Promise<boolean> => (await client.get(`${APPROVERS}/me`)).data.data,

  getPayouts: async (): Promise<PayoutRequest[]> => (await client.get(`${WALLETS}/payouts`)).data.data,
  approvePayouts: async (withdrawalIds: string[]): Promise<PayoutResult> =>
    (await client.post(`${WALLETS}/process-payouts`, { withdrawalIds })).data.data,
  declinePayout: (id: string, reason: string) => client.post(`${WALLETS}/payouts/${id}/decline`, null, { params: { reason } }),

  getWaitingRefunds: async (): Promise<WaitingRefund[]> => (await client.get(`${ORDERS}/refund-problems`)).data,
  sendRefund: (id: string) => client.post(`${ORDERS}/refund-problems/${id}/retry`),
  markRefundSolved: (id: string, note: string) => client.post(`${ORDERS}/refund-problems/${id}/solved`, null, { params: { note } }),

  /** Without a hub, those of all hubs. */
  getCandidates: async (hubId?: string): Promise<RefundCandidate[]> => hubId
    ? (await client.get("/api/v1/hub/refunds", { params: { hubId } })).data.data
    : (await client.get(`${ORDERS}/refund-candidates`)).data,
  refundOrder: (orderId: string, reason: string) => client.post(`${ORDERS}/${orderId}/refund`, null, { params: { reason } }),
  recommend: (orderId: string, recommended: boolean, note: string) => client.post(`/api/v1/hub/refunds/${orderId}/review`, { recommended, note }),

  getHeldPayouts: async (): Promise<HeldPayout[]> => (await client.get(`${ORDERS}/held-payouts`)).data,
  decideHeldPayout: ({ orderId, vendorId }: HeldPayout, pay: boolean, reason: string) =>
    client.post(`${ORDERS}/${orderId}/held-payouts/${vendorId}`, null, { params: { pay, reason } }),
});

export type MoneyService = ReturnType<typeof createMoneyService>;

export const adminMoneyService = createMoneyService(adminApiClient);
export const hubMoneyService = createMoneyService(hubApiClient);

/** For super admins only. */
export const moneyApproverService = {
  getAll: async (): Promise<MoneyApprover[]> => (await adminApiClient.get(APPROVERS)).data.data,
  assign: (target: { role: StaffRole } | { userId: string }) => adminApiClient.post(APPROVERS, target),
  takeBack: (id: string) => adminApiClient.delete(`${APPROVERS}/${id}`),
};
