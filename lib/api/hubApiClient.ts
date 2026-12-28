import { createPortalClient, toLogin } from "@/lib/api/portal-client";

export const { client: hubApiClient, session: hubSession } =
  createPortalClient({ accessKey: "hub_access_token", refreshKey: "hub_refresh_token", onExpired: toLogin("hub") });
