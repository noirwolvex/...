import * as SecureStore from "expo-secure-store";

const REFRESH_TOKEN_KEY = "social-platform.refresh-token.v1";

/**
 * Only the refresh token is persisted. Short-lived access tokens stay in memory.
 * expo-secure-store uses Keychain on iOS and Keystore-backed encrypted storage on Android.
 */
export async function readRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function saveRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

export async function clearRefreshToken(): Promise<void> {
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}