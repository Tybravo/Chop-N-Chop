import { createPortalClient } from "@/lib/api/portal-client";

export const { client: customerApiClient, session: customerSession } = createPortalClient({
  accessKey: "chopnchop_token",
  refreshKey: "chopnchop_refresh",
  // The session keys are from older versions
  otherKeys: ["chopnchop_avatar", "chopnchop_session", "chopnchop-session"],
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://drive-thru-afia.onrender.com",
  timeout: 0,
  // Every page also works for guests. Checkout says so itself, to keep what was typed.
  onExpired: () => {
    if (!window.location.pathname.startsWith("/customer/checkout")) window.location.reload();
  },
});
