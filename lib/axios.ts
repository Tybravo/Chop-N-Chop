import axios from 'axios';

// ==========================================
// 1. General API Client (Customer / Public)
// ==========================================
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://api.chopnchop.com/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Brand': 'CHOP_N_CHOP',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      if (typeof config.headers.set === 'function') {
        config.headers.set('Authorization', `Bearer ${token}`);
      } else {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// ==========================================
// 2. Vendor API Client
// ==========================================
export const vendorApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://api.chopnchop.com/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Brand': 'CHOP_N_CHOP',
  },
});

vendorApiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const token = localStorage.getItem('vendor_access_token');
      if (token) {
        if (config.headers && typeof config.headers.set === 'function') {
          config.headers.set('Authorization', `Bearer ${token}`);
        } else {
          config.headers = config.headers || {};
          config.headers['Authorization'] = `Bearer ${token}`;
        }
      }
    } catch (error) {
      console.warn('Failed to read vendor token:', error);
    }
  }
  return config;
});

vendorApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('vendor_access_token');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// ==========================================
// 3. Admin API Client
// ==========================================
export const adminApiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://api.chopnchop.com/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Brand': 'CHOP_N_CHOP',
  },
});

adminApiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const token = localStorage.getItem('admin_access_token');
      if (token) {
        if (config.headers && typeof config.headers.set === 'function') {
          config.headers.set('Authorization', `Bearer ${token}`);
        } else {
          config.headers = config.headers || {};
          config.headers['Authorization'] = `Bearer ${token}`;
        }
      }
    } catch (error) {
      console.warn('Failed to read admin token:', error);
    }
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (error: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

adminApiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Some backends return 403 (instead of 401) for an expired/stale access token.
    // Treat both as a signal to attempt a single silent token refresh + retry.
    // This does NOT force a logout on a genuine permission 403: if the retried
    // request still fails, the _retry guard stops the loop and the error surfaces
    // to the page while the user stays logged in.
    const status = error.response?.status;
    if ((status === 401 || status === 403) && originalRequest && !originalRequest._retry) {
      if (error.response.data?.message?.includes('revoked')) {
        localStorage.clear();
        window.location.href = '/';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers && typeof originalRequest.headers.set === 'function') {
              originalRequest.headers.set('Authorization', `Bearer ${token}`);
            } else {
              originalRequest.headers = originalRequest.headers || {};
              originalRequest.headers['Authorization'] = `Bearer ${token}`;
            }
            return adminApiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;
      const refreshToken = localStorage.getItem('admin_refresh_token');

      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || 'https://api.chopnchop.com/v1'}/api/v1/auth/refresh`,
          { token: refreshToken },
          { headers: { 'X-App-Brand': 'CHOP_N_CHOP', 'Content-Type': 'application/json' } }
        );

        localStorage.setItem('admin_access_token', data.access_token || data.accessToken);
        if (data.refresh_token || data.refreshToken) {
          localStorage.setItem('admin_refresh_token', data.refresh_token || data.refreshToken);
        }

        processQueue(null, data.access_token || data.accessToken);

        if (originalRequest.headers && typeof originalRequest.headers.set === 'function') {
          originalRequest.headers.set('Authorization', `Bearer ${data.access_token || data.accessToken}`);
        } else {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers['Authorization'] = `Bearer ${data.access_token || data.accessToken}`;
        }
        
        return adminApiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Session can no longer be refreshed (expired/revoked). Only clear the
        // admin tokens so the auth layer / dashboard layout can route the user
        // to the login page naturally. Do NOT hard-redirect to '/' here: doing
        // so forces repeated full-page reloads that re-trigger the refresh
        // endpoint and cause the login<->dashboard loop.
        localStorage.removeItem('adminUser');
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ==========================================
// 4. Rider and Hub API Clients
// ==========================================
/** A client with its own session, so that somebody can be signed in to several portals at once. */
function createPortalClient(portal: 'rider' | 'hub') {
  const accessKey = `${portal}_access_token`;
  const refreshKey = `${portal}_refresh_token`;

  const session = {
    accessKey,
    accessToken: () => (typeof window === 'undefined' ? null : localStorage.getItem(accessKey)),
    exists: () => !!session.accessToken(),
    save: (accessToken: string, refreshToken?: string | null) => {
      localStorage.setItem(accessKey, accessToken);
      if (refreshToken) localStorage.setItem(refreshKey, refreshToken);
    },
    clear: () => {
      localStorage.removeItem(accessKey);
      localStorage.removeItem(refreshKey);
    },
  };

  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://api.chopnchop.com/v1',
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-App-Brand': 'CHOP_N_CHOP',
    },
  });

  client.interceptors.request.use((config) => {
    if (session.exists()) {
      config.headers.set('Authorization', `Bearer ${session.accessToken()}`);
    }
    return config;
  });

  // Requests that fail together share one refresh
  let refreshing: Promise<void> | null = null;

  const refresh = async () => {
    const { data } = await axios.post(
      `${client.defaults.baseURL}/api/v1/auth/refresh`,
      { token: localStorage.getItem(refreshKey) },
      { headers: { 'X-App-Brand': 'CHOP_N_CHOP' }, timeout: 30000 }
    );
    session.save(data.access_token, data.refresh_token);
  };

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const request = error.config;
      if (error.response?.status !== 401 || !request || request._retry || !session.exists()) {
        return Promise.reject(error);
      }
      request._retry = true;
      try {
        refreshing ??= refresh().finally(() => { refreshing = null; });
        await refreshing;
      } catch (refreshError) {
        // Without a connection the session may still be good; only a refusal ends it
        if (axios.isAxiosError(refreshError) && refreshError.response) {
          session.clear();
          window.location.href = `/${portal}/login`;
        }
        return Promise.reject(error);
      }
      return client(request);
    }
  );

  return { client, session };
}

export const { client: riderApiClient, session: riderSession } = createPortalClient('rider');
export const { client: hubApiClient, session: hubSession } = createPortalClient('hub');
