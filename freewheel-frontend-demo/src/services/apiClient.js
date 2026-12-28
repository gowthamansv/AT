/**
 * Centralised API request client for the Freewheel Factory .NET backend.
 * Reads VITE_API_BASE_URL from environment configuration (never hardcodes production URLs).
 */

export class ApiError extends Error {
  constructor(message, { status = 0, code = "API_ERROR", detail = null, errors = null, retryAfter = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.errors = errors;
    this.retryAfter = retryAfter;
  }
}

let unauthorizedHandler = null;
let tokenProvider = () => null;

export function configureApiClient({ getToken, onUnauthorized }) {
  if (typeof getToken === "function") tokenProvider = getToken;
  if (typeof onUnauthorized === "function") unauthorizedHandler = onUnauthorized;
}

export function getApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL || "").trim();
  return raw.replace(/\/+$/, "");
}

export function isApiConfigured() {
  return Boolean(getApiBaseUrl());
}

function buildUrl(path) {
  const base = getApiBaseUrl();
  if (!base) {
    throw new ApiError(
      "API server URL is not configured. Set VITE_API_BASE_URL in your environment configuration.",
      { status: 0, code: "API_NOT_CONFIGURED" }
    );
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

async function parseErrorResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  const message =
    payload?.error?.message ||
    payload?.detail ||
    payload?.message ||
    payload?.title ||
    (response.status === 429
      ? "Too many requests. Please wait a moment and try again."
      : response.status === 401
        ? "Your session has expired or you are not authorized."
        : response.status === 403
          ? "You do not have permission to access this resource."
          : response.status >= 500
            ? "The server encountered an error. Please try again shortly."
            : "Request failed. Please verify your details and try again.");

  const retryAfter = response.headers.get("Retry-After");
  return new ApiError(message, {
    status: response.status,
    code: payload?.error?.code || payload?.errorCode || payload?.code || `HTTP_${response.status}`,
    detail: payload?.detail || payload?.error?.message || null,
    errors: payload?.error?.details || payload?.errors || null,
    retryAfter: retryAfter || null,
  });
}

export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    body = undefined,
    headers = {},
    auth = false,
    signal = undefined,
    skipUnauthorizedHandler = false,
  } = options;

  const url = buildUrl(path);
  const requestHeaders = { ...headers };

  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = tokenProvider();
    if (!token) {
      if (!skipUnauthorizedHandler && unauthorizedHandler) unauthorizedHandler();
      throw new ApiError("Authentication required. Please sign in.", {
        status: 401,
        code: "TOKEN_MISSING",
      });
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new ApiError(
      "Unable to reach the workshop server. Please check your connection and try again.",
      { status: 0, code: "NETWORK_ERROR" }
    );
  }

  if (!response.ok) {
    const apiErr = await parseErrorResponse(response);
    if (auth && response.status === 401 && !skipUnauthorizedHandler && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw apiErr;
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export async function apiDownloadBlob(path, { auth = true, signal } = {}) {
  const url = buildUrl(path);
  const headers = {};
  if (auth) {
    const token = tokenProvider();
    if (!token) {
      if (unauthorizedHandler) unauthorizedHandler();
      throw new ApiError("Authentication required. Please sign in.", {
        status: 401,
        code: "TOKEN_MISSING",
      });
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, { method: "GET", headers, signal });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new ApiError("Unable to download document right now.", {
      status: 0,
      code: "NETWORK_ERROR",
    });
  }

  if (!response.ok) {
    const apiErr = await parseErrorResponse(response);
    if (auth && response.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw apiErr;
  }

  return response.blob();
}
