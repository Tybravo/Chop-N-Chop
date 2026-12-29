import { hubApiClient } from "@/lib/api/hubApiClient";
import { formatApiError } from "@/lib/format-error";
import { HubStaff } from "@/types/hub";

const HUB_ROLES = ["HUB_STAFF", "ADMIN", "ORG_ADMIN", "SUPER_ADMIN"];

async function send<T>(request: Promise<{ data: T }>, fallback: string): Promise<T> {
  try {
    return (await request).data;
  } catch (error: unknown) {
    throw new Error(formatApiError(error, fallback));
  }
}

/** Hub staff sign in like all other staff. */
export const authService = {
  /** Checks the PIN. The backend then emails a code for verifyOtp. */
  login: (email: string, pin: string) =>
    send(hubApiClient.post("/api/v1/admin/auth/login-init", { emailOrUsername: email, pin }), "Invalid credentials"),

  verifyOtp: async (email: string, otp: string): Promise<{ token: string; refreshToken: string }> => {
    const data = await send<{ access_token: string; refresh_token: string; role: string }>(
      hubApiClient.post("/api/v1/admin/auth/login-verify", { email, otp }), "Invalid OTP or expired");
    if (!HUB_ROLES.includes(data.role)) throw new Error("This account has no access to the hub.");
    return { token: data.access_token, refreshToken: data.refresh_token };
  },

  getProfile: async (): Promise<HubStaff> => (await hubApiClient.get("/api/v1/user/profile")).data,

  logout: (token: string) =>
    send(hubApiClient.post("/api/v1/admin/auth/logout", null, { headers: { Authorization: `Bearer ${token}` } }), "Logout failed"),
};

/** Carries the email from the first step to the code step, without putting it in the address bar. */
export const pendingEmail = {
  get: () => (typeof window === "undefined" ? "" : sessionStorage.getItem("hub_pending_email") || ""),
  set: (email: string) => sessionStorage.setItem("hub_pending_email", email),
  clear: () => sessionStorage.removeItem("hub_pending_email"),
};
