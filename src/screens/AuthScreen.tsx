import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandMark } from "../components/BrandMark";
import type { AuthMode } from "../auth/contracts";
import { colors, radii } from "../theme";

export type AuthFormValues = {
  mode: AuthMode;
  displayName?: string;
  email: string;
  password: string;
};

type Props = {
  onSubmit: (values: AuthFormValues) => Promise<void>;
};

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "email-address";
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  textContentType?: "name" | "emailAddress" | "password" | "newPassword";
  maxLength?: number;
};

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  secureTextEntry = false,
  autoCapitalize = "sentences",
  textContentType,
  maxLength
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#A3ACB8"
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        textContentType={textContentType}
        maxLength={maxLength}
        selectionColor={colors.red}
        style={styles.input}
        textAlign="right"
        returnKeyType="next"
      />
    </View>
  );
}

export function AuthScreen({ onSubmit }: Props) {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isSignUp = mode === "sign-up";

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError("");
  };

  const submit = async () => {
    setError("");

    if (isSignUp && displayName.trim().length < 2) {
      setError("اكتب الاسم الذي سيظهر في ملفك الشخصي.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("يرجى إدخال بريد إلكتروني صحيح.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError("يجب أن تتكون كلمة المرور من 8 إلى 128 حرفاً.");
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين.");
      return;
    }

    if (isSignUp && !acceptedTerms) {
      setError("يرجى الموافقة على الشروط وسياسة الخصوصية للمتابعة.");
      return;
    }

    setBusy(true);
    try {
      await onSubmit({
        mode,
        displayName: displayName.trim(),
        email: normalizedEmail,
        password
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "تعذر إكمال العملية. حاول مرة أخرى."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <LinearGradient
        colors={["#F8FAFC", "#F3F7FA", "#F8F8F7"] as const}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.blueGlow} />
      <View style={styles.goldGlow} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <BrandMark />
            <Text style={styles.headerCaption}>من البحرين، إلى الخليج</Text>
          </View>

          <View style={styles.intro}>
            <View style={styles.introLine} />
            <Text style={styles.kicker}>مساحتك الرقمية الجديدة</Text>
            <Text style={styles.title}>
              {isSignUp ? "ابدأ حكايتك هنا." : "أهلاً بعودتك."}
            </Text>
            <Text style={styles.subtitle}>
              {isSignUp
                ? "أنشئ حسابك وانضم إلى مجتمع يجمع اهتماماتك ومواهبك."
                : "سجّل دخولك وتابع عالمك من المكان الذي تركته."}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardTabs}>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: !isSignUp }}
                onPress={() => switchMode("sign-in")}
                style={[styles.tab, !isSignUp && styles.activeTab]}
              >
                <Text style={[styles.tabText, !isSignUp && styles.activeTabText]}>
                  تسجيل الدخول
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: isSignUp }}
                onPress={() => switchMode("sign-up")}
                style={[styles.tab, isSignUp && styles.activeTab]}
              >
                <Text style={[styles.tabText, isSignUp && styles.activeTabText]}>
                  إنشاء حساب
                </Text>
              </Pressable>
            </View>

            {isSignUp && (
              <Field
                label="الاسم الظاهر"
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="كيف سيعرفك المجتمع؟"
                textContentType="name"
                maxLength={40}
              />
            )}

            <Field
              label="البريد الإلكتروني"
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              maxLength={254}
              keyboardType="email-address"
              autoCapitalize="none"
              textContentType="emailAddress"
            />

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>كلمة المرور</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="8 أحرف على الأقل"
                  placeholderTextColor="#A3ACB8"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType={isSignUp ? "newPassword" : "password"}
                  maxLength={128}
                  selectionColor={colors.red}
                  style={[styles.input, styles.passwordInput]}
                  textAlign="right"
                />
                <Pressable
                  onPress={() => setShowPassword((value) => !value)}
                  accessibilityRole="button"
                  hitSlop={8}
                >
                  <Text style={styles.showPassword}>
                    {showPassword ? "إخفاء" : "إظهار"}
                  </Text>
                </Pressable>
              </View>
            </View>

            {isSignUp && (
              <>
                <Field
                  label="تأكيد كلمة المرور"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="أعد كتابة كلمة المرور"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  textContentType="newPassword"
                  maxLength={128}
                />
                <Pressable
                  onPress={() => setAcceptedTerms((value) => !value)}
                  style={styles.termsRow}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: acceptedTerms }}
                >
                  <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
                    {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={styles.termsText}>
                    أوافق على الشروط وسياسة الخصوصية.
                  </Text>
                </Pressable>
              </>
            )}

            {error.length > 0 && (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Pressable
              onPress={submit}
              disabled={busy}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.submitButton,
                pressed && !busy && styles.submitPressed,
                busy && styles.submitDisabled
              ]}
            >
              <LinearGradient
                colors={[colors.red, colors.redDeep] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.submitGradient}
              >
                {busy ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitText}>
                    {isSignUp ? "إنشاء حساب جديد" : "تسجيل الدخول"}
                  </Text>
                )}
              </LinearGradient>
            </Pressable>

            <View style={styles.switchRow}>
              <Text style={styles.switchHint}>
                {isSignUp ? "لديك حساب بالفعل؟" : "ما عندك حساب؟"}
              </Text>
              <Pressable onPress={() => switchMode(isSignUp ? "sign-in" : "sign-up")}>
                <Text style={styles.switchAction}>
                  {isSignUp ? "سجّل دخولك" : "أنشئ حساباً"}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerDot} />
            <Text style={styles.footerText}>تجربة واحدة. مجتمع متصل.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas
  },
  flex: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 28,
    justifyContent: "center"
  },
  blueGlow: {
    position: "absolute",
    top: 90,
    right: -115,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "rgba(184,217,236,0.24)"
  },
  goldGlow: {
    position: "absolute",
    bottom: 35,
    left: -100,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(200,169,107,0.12)"
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 34
  },
  headerCaption: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "600",
    writingDirection: "rtl"
  },
  intro: {
    alignItems: "flex-end",
    marginBottom: 22
  },
  introLine: {
    width: 38,
    height: 3,
    borderRadius: 3,
    backgroundColor: colors.gold,
    marginBottom: 14
  },
  kicker: {
    color: colors.redDeep,
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 8,
    writingDirection: "rtl"
  },
  title: {
    color: colors.ink,
    fontSize: 29,
    fontWeight: "800",
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 8
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 22,
    textAlign: "right",
    writingDirection: "rtl",
    maxWidth: 310
  },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radii.large,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.055)",
    shadowColor: "#253347",
    shadowOpacity: 0.07,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
    gap: 15
  },
  cardTabs: {
    flexDirection: "row",
    backgroundColor: "#F2F5F8",
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginBottom: 3
  },
  tab: {
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center"
  },
  activeTab: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#1D2A3A",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1
  },
  tabText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    writingDirection: "rtl"
  },
  activeTabText: {
    color: colors.ink
  },
  field: {
    gap: 8
  },
  fieldLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
    writingDirection: "rtl"
  },
  input: {
    minHeight: 50,
    backgroundColor: "#FAFBFC",
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 13,
    textAlign: "right",
    writingDirection: "rtl"
  },
  passwordRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    borderColor: colors.line,
    backgroundColor: "#FAFBFC",
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    minHeight: 50
  },
  passwordInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: "transparent",
    paddingHorizontal: 2
  },
  showPassword: {
    color: colors.redDeep,
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 4
  },
  termsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    paddingTop: 2
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 6,
    borderWidth: 1.3,
    borderColor: "#C6CED8",
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxChecked: {
    backgroundColor: colors.red,
    borderColor: colors.red
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 15
  },
  termsText: {
    color: colors.muted,
    fontSize: 11,
    writingDirection: "rtl"
  },
  errorBox: {
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#F2D5D7",
    borderRadius: 12,
    padding: 11
  },
  errorText: {
    color: colors.danger,
    fontSize: 11,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 18
  },
  submitButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 2
  },
  submitPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }]
  },
  submitDisabled: {
    opacity: 0.7
  },
  submitGradient: {
    minHeight: 51,
    alignItems: "center",
    justifyContent: "center"
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
    writingDirection: "rtl"
  },
  switchRow: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    paddingTop: 2
  },
  switchHint: {
    color: colors.muted,
    fontSize: 11
  },
  switchAction: {
    color: colors.redDeep,
    fontWeight: "800",
    fontSize: 11
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 22
  },
  footerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold
  },
  footerText: {
    color: "#9AA4B1",
    fontSize: 10,
    fontWeight: "600",
    writingDirection: "rtl"
  }
});