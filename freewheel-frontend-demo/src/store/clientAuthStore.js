import { create } from "zustand";
import { configureApiClient } from "../services/apiClient";

const STORAGE_KEY = "fw_client_portal_session";
const cacheClearListeners = new Set();

export function onClientSessionClear(listener) {
  cacheClearListeners.add(listener);
  return () => cacheClearListeners.delete(listener);
}

function notifySessionClear() {
  for (const listener of cacheClearListeners) {
    try {
      listener();
    } catch {
      // ignore listener errors
    }
  }
}

function decodeJwtPayload(token) {
  try {
    const parts = String(token).split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

function isTokenExpired(token) {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return false;
  return Date.now() >= payload.exp * 1000;
}

function loadPersistedSession() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || isTokenExpired(parsed.token)) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      token: parsed.token,
      customerId: parsed.customerId || null,
      customerName: parsed.customerName || null,
    };
  } catch {
    return null;
  }
}

const initial = typeof window !== "undefined" ? loadPersistedSession() : null;

export const useClientAuthStore = create((set, get) => ({
  token: initial?.token || null,
  customerId: initial?.customerId || null,
  customerName: initial?.customerName || null,
  sessionExpiredMessage: null,

  isAuthenticated: () => {
    const token = get().token;
    if (!token) return false;
    if (isTokenExpired(token)) {
      get().clearSession("Your session has expired. Please sign in again.");
      return false;
    }
    return true;
  },

  setSession: ({ accessToken, customerId, customerName }) => {
    notifySessionClear();
    const next = {
      token: accessToken,
      customerId: customerId || null,
      customerName: customerName || null,
      sessionExpiredMessage: null,
    };
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          token: next.token,
          customerId: next.customerId,
          customerName: next.customerName,
        })
      );
    } catch {
      // sessionStorage may be unavailable in restricted contexts
    }
    set(next);
  },

  clearSession: (expiredMessage = null) => {
    notifySessionClear();
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    set({
      token: null,
      customerId: null,
      customerName: null,
      sessionExpiredMessage: expiredMessage,
    });
  },

  clearExpiredMessage: () => set({ sessionExpiredMessage: null }),
}));

configureApiClient({
  getToken: () => {
    const state = useClientAuthStore.getState();
    return state.isAuthenticated() ? state.token : null;
  },
  onUnauthorized: () => {
    useClientAuthStore
      .getState()
      .clearSession("Your session has expired. Please sign in again.");
  },
});
