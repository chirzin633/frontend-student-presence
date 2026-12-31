const STORAGE_KEY = "ps_access_token";

export function getToken() {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setToken(nextToken) {
  try {
    if (nextToken) {
      sessionStorage.setItem(STORAGE_KEY, nextToken);
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
}

export function clearToken() {
  setToken(null);
}

export function isAuthenticated() {
  return Boolean(token);
}
