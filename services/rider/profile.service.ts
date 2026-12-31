import { riderApiClient } from "@/lib/api/riderApiClient";
import { RiderProfile, RiderStatus } from "@/types/rider";

export interface KycPayload {
  contactAddress: string;
  nextOfKinName: string;
  nextOfKinPhone: string;
  identityDocumentUrl: string;
  addressProofUrl: string;
  vehiclePlateNumber?: string;
  driversLicense?: string;
}

const upload = async (path: string, file: File) => {
  const form = new FormData();
  form.append("file", file);
  const res = await riderApiClient.post(path, form, { headers: { "Content-Type": "multipart/form-data" }, timeout: 120000 });
  return res.data;
};

export const profileService = {
  getProfile: async (): Promise<RiderProfile> => (await riderApiClient.get("/api/v1/riders/profile")).data,

  /** Switches between online and offline and returns the new status. */
  toggleOnline: async (): Promise<RiderStatus> => (await riderApiClient.patch("/api/v1/riders/me/status")).data,

  chooseZone: async (zoneId: string): Promise<RiderProfile> =>
    (await riderApiClient.patch("/api/v1/riders/profile/zone", { zoneId })).data,

  update: async (changes: { firstName: string; lastName: string; vehiclePlateNumber: string; driversLicense: string }) => {
    await riderApiClient.patch("/api/v1/riders/profile/update", changes);
  },

  uploadPicture: async (file: File) => { await upload("/api/v1/riders/profile/profile-picture", file); },

  uploadDocument: async (file: File): Promise<string> => (await upload("/api/v1/riders/profile/documents", file)).url,

  submitKyc: async (payload: KycPayload) => { await riderApiClient.post("/api/v1/riders/profile/kyc", payload); },
};
