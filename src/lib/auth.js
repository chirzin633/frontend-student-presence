let token = null;

export function getToken() {
  return token;
}

export function setToken(nextToken) {
  token = nextToken;
}

export function clearToken() {
  token = null;
}

export function isAuthenticated() {
  return Boolean(token);
}
