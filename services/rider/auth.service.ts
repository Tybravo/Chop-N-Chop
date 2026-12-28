import { riderApiClient } from "@/lib/api/riderApiClient";
import { formatApiError } from "@/lib/format-error";
import { VehicleType } from "@/types/rider";

interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  pin: string;
  vehicleType: VehicleType;
}

async function send<T>(request: Promise<{ data: T }>, fallback: string): Promise<T> {
  try {
    return (await request).data;
  } catch (error: unknown) {
    throw new Error(formatApiError(error, fallback));
  }
}

export const authService = {
  /** Checks the PIN. The backend then emails a code for verifyOtp. */
  login: (email: string, pin: string) =>
    send(riderApiClient.post("/api/v1/auth/riders/login-init", { email, pin }), "Invalid credentials"),

  verifyOtp: async (email: string, otp: string): Promise<{ token: string; refreshToken: string }> => {
    const data = await send<{ access_token: string; refresh_token: string }>(
      riderApiClient.post("/api/v1/auth/riders/login-verify", { email, otp }), "Invalid OTP or expired");
    return { token: data.access_token, refreshToken: data.refresh_token };
  },

  register: (payload: RegisterPayload) =>
    send(riderApiClient.post("/api/v1/riders/apply", { ...payload, brand: "CHOP_N_CHOP" }), "Registration failed"),

  initiateRecovery: (email: string) =>
    send(riderApiClient.post("/api/v1/auth/riders/forgot-pin", { email }), "Failed to initiate PIN recovery"),

  resetPin: (payload: { email: string; otp: string; newPin: string }) =>
    send(riderApiClient.post("/api/v1/auth/riders/reset-pin", payload), "Failed to reset PIN"),

  changePin: (payload: { oldPin: string; newPin: string }) =>
    send(riderApiClient.patch("/api/v1/riders/profile/change-pin", payload), "Failed to update PIN"),

  logout: (token: string) =>
    send(riderApiClient.post("/api/v1/auth/riders/logout", null, { headers: { Authorization: `Bearer ${token}` } }), "Logout failed"),
};

/** Carries the email from the first step to the code step, without putting it in the address bar. */
export const pendingEmail = {
  get: () => (typeof window === "undefined" ? "" : sessionStorage.getItem("rider_pending_email") || ""),
  set: (email: string) => sessionStorage.setItem("rider_pending_email", email),
  clear: () => sessionStorage.removeItem("rider_pending_email"),
};
