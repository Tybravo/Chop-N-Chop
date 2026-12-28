import { vendorApiClient } from "@/services/vendor/auth.service";

export interface Bank {
  name: string;
  code: string;
}

/** What the vendor sent in before. Empty until then. */
export interface VerificationDetails {
  kyc: { cacRegistrationNumber: string | null; identityDocumentUrl: string | null; addressProofUrl: string | null } | null;
  banking: { bankName: string | null; bankCode: string | null; accountNumber: string | null; accountName: string | null } | null;
}

export interface VerificationPayload {
  cacRegistrationNumber: string;
  identityDocumentUrl: string;
  addressProofUrl: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
}

const UPLOAD_TIMEOUT = 120_000;

export const kycService = {
  getForm: async (): Promise<{ details: VerificationDetails; banks: Bank[] }> => {
    const [profile, banks] = await Promise.all([
      vendorApiClient.get("/api/v1/vendors/me/profile"),
      vendorApiClient.get("/api/v1/wallet/banks"),
    ]);
    return { details: profile.data.data, banks: banks.data.data };
  },

  /** Returns the account holder's name as the bank knows it. */
  findAccountName: async (accountNumber: string, bankCode: string): Promise<string> =>
    (await vendorApiClient.get("/api/v1/wallet/verify-bank", { params: { accountNumber, bankCode } })).data.data,

  uploadDocument: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append("file", file);
    const headers = { "Content-Type": "multipart/form-data" };
    return (await vendorApiClient.post("/api/v1/vendors/me/documents", form, { headers, timeout: UPLOAD_TIMEOUT })).data.url;
  },

  submit: async (payload: VerificationPayload): Promise<void> => { await vendorApiClient.post("/api/v1/vendors/me/kyc", payload); },
};
