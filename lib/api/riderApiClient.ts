import { createPortalClient, toLogin } from "@/lib/api/portal-client";

export const { client: riderApiClient, session: riderSession } =
  createPortalClient({ accessKey: "rider_access_token", refreshKey: "rider_refresh_token", onExpired: toLogin("rider") });
