import { PayoutRecord, VendorWallet, WalletLedgerEntry } from "@/types/vendor";
import { vendorApiClient } from "@/services/vendor/auth.service";
import { formatApiError } from "@/lib/format-error";

const PAYOUT_STATUS: Record<string, PayoutRecord["status"]> = {
  WITHDRAWAL_REQUESTED: "PENDING",
  WITHDRAWAL_PROCESSING: "PENDING",
  WITHDRAWAL_COMPLETED: "COMPLETED",
  WITHDRAWAL_FAILED: "FAILED",
};

export const payoutService = {
  /** GET /api/v1/wallet/me — the signed-in vendor's balances. */
  getWallet: async (): Promise<VendorWallet> => {
    try {
      const response = await vendorApiClient.get("/api/v1/wallet/me");
      return response.data.data;
    } catch (error) {
      throw new Error(formatApiError(error, "Failed to load your wallet."));
    }
  },

  /** GET /api/v1/vendor/wallet/history — only the withdrawal entries. */
  getPayouts: async (): Promise<PayoutRecord[]> => {
    try {
      const response = await vendorApiClient.get("/api/v1/vendor/wallet/history");
      const entries: WalletLedgerEntry[] = response.data?.data ?? [];
      return entries
        .filter((entry) => entry.type in PAYOUT_STATUS)
        .map((entry) => ({
          id: entry.id,
          // Withdrawals are stored as negative movements.
          amount: Math.abs(entry.amount),
          status: PAYOUT_STATUS[entry.type],
          date: entry.createdAt,
          reference: entry.referenceId,
        }));
    } catch (error) {
      throw new Error(formatApiError(error, "Failed to load your payout history."));
    }
  },
};
