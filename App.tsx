import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthScreen, type AuthFormValues } from "./src/screens/AuthScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { IntroScreen } from "./src/screens/IntroScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { VerifyEmailScreen } from "./src/screens/VerifyEmailScreen";
import {
  AuthApiError,
  getCurrentAccount,
  refreshSession,
  resendVerification,
  revokeSession,
  saveCurrentProfile,
  signIn,
  signUp,
  verifyEmail
} from "./src/auth/authApi";
import type {
  AuthSession,
  CurrentAccountResponse,
  AuthUser,
  SaveProfileInput,
  UserProfile
} from "./src/auth/contracts";
import {
  clearRefreshToken,
  readRefreshToken,
  saveRefreshToken
} from "./src/auth/sessionStorage";
import { colors } from "./src/theme";

type SessionStatus = "checking" | "signed-out" | "signed-in" | "unavailable";
type PendingRegistration = {
  email: string;
  displayName: string;
  password: string;
};

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "تعذر التحقق من الجلسة. حاول مرة أخرى.";
}

function SessionUnavailable({
  message,
  onRetry
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <SafeAreaView style={styles.retryRoot} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={styles.retryCard}>
        <View style={styles.retryIcon}>
          <Text style={styles.retryIconText}>!</Text>
        </View>
        <Text style={styles.retryTitle}>تعذر التحقق من جلستك</Text>
        <Text style={styles.retryBody}>{message}</Text>
        <Text style={styles.retryHint}>
          لم نحذف جلسة حسابك. أعد الاتصال بالإنترنت ثم حاول مجدداً.
        </Text>
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
        >
          <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>("checking");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [introFinished, setIntroFinished] = useState(false);
  const [restoreError, setRestoreError] = useState("");
  const [pendingRegistration, setPendingRegistration] = useState<PendingRegistration | null>(null);
  const [verificationNotice, setVerificationNotice] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);

  const establishSession = useCallback(async (session: AuthSession) => {
    try {
      await saveRefreshToken(session.refreshToken);
    } catch {
      await revokeSession(session.refreshToken).catch(() => undefined);
      await clearRefreshToken().catch(() => undefined);
      throw new Error("تعذر حفظ جلسة الدخول على هذا الجهاز. حاول تسجيل الدخول مرة أخرى.");
    }
    setAccessToken(session.accessToken);

    try {
      const account = await getCurrentAccount(session.accessToken);
      setUser(account.user);
      setProfile(account.profile);
      setEditingProfile(false);
      setSessionStatus("signed-in");
      setRestoreError("");
    } catch (error) {
      setRestoreError(errorMessage(error));
      setSessionStatus("unavailable");
    }
  }, []);

  const restoreExistingSession = useCallback(async () => {
    setSessionStatus("checking");
    setRestoreError("");

    try {
      const storedRefreshToken = await readRefreshToken();
      if (!storedRefreshToken) {
        setUser(null);
        setProfile(null);
        setAccessToken(null);
        setSessionStatus("signed-out");
        return;
      }

      const session = await refreshSession(storedRefreshToken);
      await establishSession(session);
    } catch (error) {
      if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
        await clearRefreshToken().catch(() => undefined);
        setAccessToken(null);
        setUser(null);
        setProfile(null);
        setSessionStatus("signed-out");
        return;
      }

      setRestoreError(errorMessage(error));
      setSessionStatus("unavailable");
    }
  }, [establishSession]);

  useEffect(() => {
    void restoreExistingSession();
  }, [restoreExistingSession]);

  const handleAuthentication = useCallback(async (values: AuthFormValues) => {
    if (values.mode === "sign-up") {
      const registration = await signUp({ email: values.email });
      setVerificationNotice(registration.message);
      setPendingRegistration({
        email: values.email.trim().toLowerCase(),
        displayName: values.displayName?.trim() ?? "",
        password: values.password
      });
      return;
    }

    const session = await signIn({
      email: values.email,
      password: values.password
    });
    await establishSession(session);
  }, [establishSession]);

  const handleVerifyEmail = useCallback(async (code: string) => {
    if (!pendingRegistration) {
      throw new Error("انتهت خطوة التسجيل. أعد إدخال بيانات حسابك.");
    }

    const session = await verifyEmail({
      email: pendingRegistration.email,
      code,
      displayName: pendingRegistration.displayName,
      password: pendingRegistration.password,
      acceptedTerms: true
    });

    await establishSession(session);
    setPendingRegistration(null);
    setVerificationNotice("");
  }, [establishSession, pendingRegistration]);

  const handleResendVerification = useCallback(async () => {
    if (!pendingRegistration) {
      throw new Error("انتهت خطوة التسجيل. أعد إدخال بيانات حسابك.");
    }
    const result = await resendVerification(pendingRegistration.email);
    return result.message;
  }, [pendingRegistration]);

  const handleSaveProfile = useCallback(async (input: SaveProfileInput) => {
    let token = accessToken;
    if (!token) {
      throw new Error("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
    }

    let account: CurrentAccountResponse;
    try {
      account = await saveCurrentProfile(token, input);
    } catch (error) {
      if (!(error instanceof AuthApiError) || error.status !== 401) {
        throw error;
      }

      const storedRefreshToken = await readRefreshToken();
      if (!storedRefreshToken) {
        throw new Error("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
      }

      let refreshed: AuthSession;
      try {
        refreshed = await refreshSession(storedRefreshToken);
      } catch (refreshError) {
        if (refreshError instanceof AuthApiError && (refreshError.status === 401 || refreshError.status === 403)) {
          await clearRefreshToken().catch(() => undefined);
          setAccessToken(null);
          setUser(null);
          setProfile(null);
          setEditingProfile(false);
          setSessionStatus("signed-out");
        }
        throw refreshError;
      }

      try {
        await saveRefreshToken(refreshed.refreshToken);
      } catch {
        await revokeSession(refreshed.refreshToken).catch(() => undefined);
        await clearRefreshToken().catch(() => undefined);
        setAccessToken(null);
        setUser(null);
        setProfile(null);
        setEditingProfile(false);
        setSessionStatus("signed-out");
        throw new Error("تعذر حفظ جلسة الدخول. سجّل الدخول مجدداً.");
      }
      token = refreshed.accessToken;
      setAccessToken(token);
      account = await saveCurrentProfile(token, input);
    }

    setUser(account.user);
    setProfile(account.profile);
    setEditingProfile(false);
  }, [accessToken]);

  const handleSignOut = useCallback(async () => {
    const refreshToken = await readRefreshToken().catch(() => null);
    if (refreshToken) {
      try {
        await revokeSession(refreshToken);
      } catch {
        // Local sign-out must still complete if the server is unavailable.
      }
    }

    await clearRefreshToken().catch(() => undefined);
    setAccessToken(null);
    setUser(null);
    setProfile(null);
    setEditingProfile(false);
    setSessionStatus("signed-out");
  }, []);

  const showingIntro = !introFinished || sessionStatus === "checking";
  const needsProfileSetup = !profile || !profile.onboardingCompleted;

  return (
    <>
      <StatusBar style={showingIntro ? "light" : "dark"} />
      {showingIntro ? (
        <IntroScreen
          onComplete={() => setIntroFinished(true)}
          checking={introFinished && sessionStatus === "checking"}
        />
      ) : sessionStatus === "unavailable" ? (
        <SessionUnavailable
          message={restoreError}
          onRetry={() => void restoreExistingSession()}
        />
      ) : pendingRegistration ? (
        <VerifyEmailScreen
          email={pendingRegistration.email}
          initialNotice={verificationNotice}
          onVerify={handleVerifyEmail}
          onResend={handleResendVerification}
          onBack={() => {
            setPendingRegistration(null);
            setVerificationNotice("");
          }}
        />
      ) : sessionStatus === "signed-in" && user && (needsProfileSetup || editingProfile) ? (
        <ProfileScreen
          key={needsProfileSetup ? "profile-setup" : "profile-edit"}
          initialDisplayName={user.displayName}
          initialProfile={profile}
          mode={needsProfileSetup ? "setup" : "edit"}
          onSave={handleSaveProfile}
          onCancel={needsProfileSetup ? undefined : () => setEditingProfile(false)}
        />
      ) : sessionStatus === "signed-in" && user && profile ? (
        <HomeScreen
          user={user}
          profile={profile}
          onEditProfile={() => setEditingProfile(true)}
          onSignOut={() => void handleSignOut()}
        />
      ) : (
        <AuthScreen onSubmit={handleAuthentication} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  retryRoot: {
    flex: 1,
    backgroundColor: colors.canvas,
    alignItems: "center",
    justifyContent: "center",
    padding: 24
  },
  retryCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.line
  },
  retryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF1F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18
  },
  retryIconText: {
    color: colors.danger,
    fontWeight: "900",
    fontSize: 22
  },
  retryTitle: {
    color: colors.ink,
    fontWeight: "800",
    fontSize: 19,
    textAlign: "center",
    writingDirection: "rtl",
    marginBottom: 10
  },
  retryBody: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    writingDirection: "rtl"
  },
  retryHint: {
    color: colors.success,
    fontSize: 11,
    lineHeight: 19,
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: 12
  },
  retryButton: {
    backgroundColor: colors.ink,
    borderRadius: 13,
    paddingVertical: 14,
    paddingHorizontal: 26,
    minWidth: 180,
    alignItems: "center",
    marginTop: 22
  },
  retryPressed: {
    opacity: 0.82
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
    writingDirection: "rtl"
  }
});
