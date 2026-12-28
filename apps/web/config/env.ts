// The only place that reads process.env in the web app. Server-only settings: no NEXT_PUBLIC_ prefix,
// because the browser never calls the API directly.

const DEFAULT_API_URL = "http://localhost:4000";

function isUrl(value: string) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function loadApiUrl(): string {
  const value = process.env.API_URL || DEFAULT_API_URL;
  if (!isUrl(value)) {
    throw new Error("Invalid web settings: API_URL must be a URL");
  }
  // Callers append paths that start with "/".
  return value.replace(/\/+$/, "");
}

export const env = {
  API_URL: loadApiUrl(),
  IS_PRODUCTION: process.env.NODE_ENV === "production",
};
