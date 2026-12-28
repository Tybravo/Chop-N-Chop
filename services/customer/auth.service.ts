import { customerApiClient, customerSession } from "@/lib/api/customerApiClient";
import { toInternationalPhone } from "@/lib/phone";
import { useCartStore } from "@/store/useCartStore";
import { useOrderContext } from "@/store/useOrderContext";

interface SignedIn {
  access_token: string;
  refresh_token?: string | null;
  profilePictureUrl?: string | null;
}

interface SignUpDetails {
  fullName: string;
  phone: string;
  pin: string;
}

const post = async <T>(path: string, body: object): Promise<T> =>
  (await customerApiClient.post<T>(`/api/v1/auth/${path}`, body)).data;

function startSession({ access_token, refresh_token, profilePictureUrl }: SignedIn) {
  // Whoever used this device before may have left a picture
  customerSession.clear();
  customerSession.save(access_token, refresh_token);
  if (profilePictureUrl) localStorage.setItem("chopnchop_avatar", profilePictureUrl);
}

export const authService = {
  check: (email: string) => post<{ exists: boolean; hasPin: boolean }>("check", { email }),

  /** Emails a code. Sends nothing while an earlier code still works, so offer resendCode too. */
  sendCode: (email: string) => post<string>("start", { email }),
  resendCode: (email: string) => post<string>("resend", { email }),

  signInWithCode: async (email: string, otp: string) => startSession(await post<SignedIn>("verify", { email, otp })),
  signInWithPin: async (email: string, pin: string) => startSession(await post<SignedIn>("login/pin", { email, pin })),
  signInWithGoogle: async (idToken: string) => startSession(await post<SignedIn>("google", { idToken })),

  requestPinReset: (email: string) => post<unknown>("recovery/initiate", { email }),
  resetPin: async (email: string, otp: string, newPin: string) =>
    startSession(await post<SignedIn>("recovery/reset", { email, otp, newPin, confirmPin: newPin })),

  /** For a new customer who has just confirmed their email. Safe to repeat. */
  saveSignUpDetails: async ({ fullName, phone, pin }: SignUpDetails) => {
    const [firstName, ...others] = fullName.trim().split(/\s+/);
    await customerApiClient.put("/api/v1/user/profile", { firstName, lastName: others.join(" "), phone: toInternationalPhone(phone) });
    await authService.createPin(pin);
  },

  hasPin: async (): Promise<boolean> => {
    const { data } = await customerApiClient.get<{ email: string }>("/api/v1/user/profile");
    return (await authService.check(data.email)).hasPin;
  },
  createPin: (pin: string) => post<string>("pin/set", { pin }),
  changePin: (oldPin: string, newPin: string) => customerApiClient.put("/api/v1/auth/change-pin", { oldPin, newPin }),

  /** Forgets the customer on this device at once, and ends the session on the server. */
  signOut: () => {
    const accessToken = customerSession.accessToken();
    const refreshToken = customerSession.refreshToken();
    customerSession.clear();
    useCartStore.getState().clearCart();
    useOrderContext.getState().setDeliveryAddress("");
    localStorage.removeItem("chopnchop_active_cart_id");
    customerApiClient
      .post("/api/v1/auth/logout", { refreshToken }, { headers: { Authorization: `Bearer ${accessToken}` } })
      .catch(() => {}); // Offline: the tokens are gone from this device either way
  },
};
