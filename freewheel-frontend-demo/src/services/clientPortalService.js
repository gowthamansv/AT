import { apiDownloadBlob, apiRequest } from "./apiClient";
import { onClientSessionClear, useClientAuthStore } from "../store/clientAuthStore";

const CACHE_TTL_MS = 30_000;
const responseCache = new Map();

export function clearClientPortalCache() {
  responseCache.clear();
}

export function invalidateClientCachePrefix(prefix) {
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
}

onClientSessionClear(clearClientPortalCache);

async function cachedGet(key, path, { signal, force = false } = {}) {
  const customerId = useClientAuthStore.getState().customerId || "anon";
  const cacheKey = `${customerId}:${key}`;
  if (!force) {
    const entry = responseCache.get(cacheKey);
    if (entry && Date.now() - entry.ts < CACHE_TTL_MS) {
      return entry.data;
    }
  }
  const data = await apiRequest(path, { method: "GET", auth: true, signal });
  responseCache.set(cacheKey, { data, ts: Date.now() });
  return data;
}

export const clientPortalService = {
  requestOtp(phone, channel = "SMS", signal) {
    return apiRequest("/api/client/auth/request-otp", {
      method: "POST",
      body: { phone, channel },
      signal,
    });
  },

  async verifyOtp(phone, otp, signal) {
    const res = await apiRequest("/api/client/auth/verify-otp", {
      method: "POST",
      body: { phone, otp },
      signal,
    });
    useClientAuthStore.getState().setSession(res);
    return res;
  },

  async logout() {
    try {
      await apiRequest("/api/client/auth/logout", {
        method: "POST",
        body: {},
        auth: true,
        skipUnauthorizedHandler: true,
      });
    } finally {
      useClientAuthStore.getState().clearSession(null);
    }
  },

  getDashboard: (opts) => cachedGet("dashboard", "/api/client/dashboard", opts),
  getProfile: (opts) => cachedGet("profile", "/api/client/profile", opts),
  getBicycles: (opts) => cachedGet("bicycles", "/api/client/bicycles", opts),
  getServices: (opts) => cachedGet("services", "/api/client/services", opts),
  getServiceHistory: (opts) => cachedGet("history", "/api/client/service-history", opts),
  getInvoices: (opts) => cachedGet("invoices", "/api/client/invoices", opts),
  getPayments: (opts) => cachedGet("payments", "/api/client/payments", opts),
  getAppointments: (opts) => cachedGet("appointments", "/api/client/appointments", opts),
  getNotifications: (opts) => cachedGet("notifications", "/api/client/notifications", opts),

  downloadInvoicePdf(invoiceId, signal) {
    return apiDownloadBlob(`/api/client/invoices/${encodeURIComponent(invoiceId)}/pdf`, {
      auth: true,
      signal,
    });
  },

  async createAppointment(payload, signal) {
    const res = await apiRequest("/api/client/appointments", {
      method: "POST",
      body: payload,
      auth: true,
      signal,
    });
    invalidateClientCachePrefix(`${useClientAuthStore.getState().customerId || "anon"}:appointments`);
    invalidateClientCachePrefix(`${useClientAuthStore.getState().customerId || "anon"}:dashboard`);
    return res;
  },

  async submitFeedback(payload, signal) {
    const res = await apiRequest("/api/client/feedback", {
      method: "POST",
      body: payload,
      auth: true,
      signal,
    });
    invalidateClientCachePrefix(`${useClientAuthStore.getState().customerId || "anon"}:history`);
    return res;
  },
};
