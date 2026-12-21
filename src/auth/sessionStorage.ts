import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const REFRESH_TOKEN_KEY = "social-platform.refresh-token.v1";

/**
 * Native platforms use the OS-backed Keychain/Keystore through SecureStore.
 *
 * Expo SecureStore is not available in web browsers. For browser development,
 * keep the refresh token in sessionStorage: it survives reloads in the current
 * tab but is cleared when that tab's browsing session ends.
 *
 * Browser sessionStorage is JavaScript-accessible and is not equivalent to
 * native secure storage. A production web deployment should use Secure,
 * HttpOnly, SameSite cookies managed by the API instead of this web fallback.
 */
function getBrowserSessionStorage(): Storage {
  if (typeof window === "undefined" || !window.sessionStorage) {
    throw new Error("تخزين الجلسة غير متاح في هذا المتصفح.");
  }

  return window.sessionStorage;
}

/** Only the refresh token is persisted. Short-lived access tokens stay in memory. */
export async function readRefreshToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return getBrowserSessionStorage().getItem(REFRESH_TOKEN_KEY);
  }

  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function saveRefreshToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    getBrowserSessionStorage().setItem(REFRESH_TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

export async function clearRefreshToken(): Promise<void> {
  if (Platform.OS === "web") {
    getBrowserSessionStorage().removeItem(REFRESH_TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
