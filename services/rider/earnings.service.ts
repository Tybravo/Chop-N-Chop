import { riderApiClient } from "@/lib/api/riderApiClient";
import { Bank, RiderEarnings, Withdrawal } from "@/types/rider";

export const earningsService = {
  getEarnings: async (): Promise<RiderEarnings> => (await riderApiClient.get("/api/v1/riders/earnings")).data,

  /** Only riders who have earned something are sure to have a wallet to ask for. */
  getWithdrawals: async (): Promise<Withdrawal[]> => {
    const entries: Withdrawal[] = (await riderApiClient.get("/api/v1/wallet/transactions")).data.data;
    return entries.filter((entry) => entry.type.startsWith("WITHDRAWAL_"));
  },

  /** Takes the amount from the balance now. The bank gets it with the next payout. */
  requestWithdrawal: async (amount: number, pin: string) => { await riderApiClient.post("/api/v1/wallet/withdraw", { amount, pin }); },

  getBanks: async (): Promise<Bank[]> => (await riderApiClient.get("/api/v1/wallet/banks")).data.data,

  /** Returns the account holder's name as the bank knows it. */
  saveBankAccount: async (account: { bankName: string; bankCode: string; accountNumber: string; pin: string }): Promise<string> =>
    (await riderApiClient.put("/api/v1/wallet/bank-account", account)).data.data,
};
