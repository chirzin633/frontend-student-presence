const STORAGE_KEY = "ps_access_token";

let token = null;

try {
  token = sessionStorage.getItem(STORAGE_KEY);
} catch {
  token = null;
}

export function getToken() {
  return token;
}

export function setToken(next) {
  token = next;

  try {
    if (next) {
      sessionStorage.setItem(STORAGE_KEY, next);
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
