import axios, { type CreateAxiosDefaults } from 'axios';

interface PortalOptions extends CreateAxiosDefaults {
  accessKey: string;
  refreshKey: string;
  /** Other things this device keeps about the signed-in person. */
  otherKeys?: string[];
  /** Called when the backend no longer accepts the session. */
  onExpired: () => void;
}

/** Also true shortly before the end, so that the request still arrives in time. */
function hasExpired(token: string): boolean {
  try {
    const { exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return exp * 1000 < Date.now() + 30_000;
  } catch {
    return false;
  }
}

/** A client with its own session, so that somebody can be signed in to several portals at once. */
export function createPortalClient({ accessKey, refreshKey, otherKeys = [], onExpired, ...defaults }: PortalOptions) {
  const read = (key: string) => (typeof window === 'undefined' ? null : localStorage.getItem(key));

  const session = {
    accessKey,
    accessToken: () => read(accessKey),
    refreshToken: () => read(refreshKey),
    exists: () => !!session.accessToken(),
    save: (accessToken: string, refreshToken?: string | null) => {
      localStorage.setItem(accessKey, accessToken);
      if (refreshToken) localStorage.setItem(refreshKey, refreshToken);
    },
    clear: () => [accessKey, refreshKey, ...otherKeys].forEach((key) => localStorage.removeItem(key)),
  };

  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://api.chopnchop.com/v1',
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-App-Brand': 'CHOP_N_CHOP',
    },
    ...defaults,
  });

  const refresh = async (usedToken: string) => {
    // Another request or tab may have renewed or ended the session in the meantime
    if (session.accessToken() !== usedToken) return;
    try {
      const { data } = await axios.post(
        `${client.defaults.baseURL}/api/v1/auth/refresh`,
        { token: session.refreshToken() },
        { headers: { 'X-App-Brand': 'CHOP_N_CHOP' }, timeout: 30000 }
      );
      if (session.accessToken() === usedToken) session.save(data.access_token, data.refresh_token);
    } catch (error) {
      // Without a connection, or when the server has a problem, the session may still be good
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      if (status === 400 || status === 401 || status === 403) {
        session.clear();
        onExpired();
      }
      throw error;
    }
  };

  // Each refresh token works once, so all requests and tabs renew one after the other
  let queue: Promise<unknown> = Promise.resolve();
  const renew = async (usedToken: string): Promise<void> => {
    if (navigator.locks) {
      await navigator.locks.request(refreshKey, () => refresh(usedToken));
      return;
    }
    const turn = queue.then(() => refresh(usedToken));
    queue = turn.catch(() => {});
    await turn;
  };

  client.interceptors.request.use(async (config) => {
    const token = session.accessToken();
    // Pages that are open to guests don't refuse an expired token, they treat the person as a guest
    if (token && hasExpired(token)) await renew(token).catch(() => {});
    if (session.exists()) {
      config.headers.set('Authorization', `Bearer ${session.accessToken()}`);
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const request = error.config;
      if (error.response?.status !== 401 || !request || request._retry || !session.exists()) {
        return Promise.reject(error);
      }
      request._retry = true;
      try {
        await renew(String(request.headers.Authorization ?? '').replace('Bearer ', ''));
      } catch (refreshError) {
        // Only an ended session means "sign in again"
        return Promise.reject(session.exists() ? refreshError : error);
      }
      return client(request);
    }
  );

  return { client, session };
}

/** For staff, vendors and riders, who can't do anything without signing in. */
export const toLogin = (portal: string) => () => { window.location.href = `/${portal}/login`; };
