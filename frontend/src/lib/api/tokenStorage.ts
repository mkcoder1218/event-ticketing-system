import type { AuthTokens, AuthTokenStore } from '../../types/api';

const ACCESS_TOKEN_KEY = 'ets_access_token';
const REFRESH_TOKEN_KEY = 'ets_refresh_token';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or SSR/restricted environment errors.
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore restricted environment errors.
  }
}

export const authTokenStore: AuthTokenStore = {
  getAccessToken: () => readStorage(ACCESS_TOKEN_KEY),
  getRefreshToken: () => readStorage(REFRESH_TOKEN_KEY),
  setTokens: (tokens: AuthTokens) => {
    writeStorage(ACCESS_TOKEN_KEY, tokens.access);
    if (tokens.refresh !== undefined) {
      writeStorage(REFRESH_TOKEN_KEY, tokens.refresh);
    }
  },
  clearTokens: () => {
    removeStorage(ACCESS_TOKEN_KEY);
    removeStorage(REFRESH_TOKEN_KEY);
  },
};
