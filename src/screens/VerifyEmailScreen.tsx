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
import { colors, radii } from "../theme";

type Props = {
  email: string;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBack: () => void;
  initialNotice?: string;
};

export function VerifyEmailScreen({
  email,
  onVerify,
  onResend,
  onBack,
  initialNotice = ""
}: Props) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(initialNotice);

  const verify = async () => {
    setError("");
    setNotice("");
    if (!/^\d{6}$/.test(code)) {
      setError("أدخل رمز التحقق المكوّن من 6 أرقام.");
      return;
    }

    setBusy(true);
    try {
      await onVerify(code);
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "تعذر التحقق من الرمز. حاول مرة أخرى."
      );
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError("");
    setNotice("");
    setResending(true);
    try {
      await onResend();
      setNotice("تم إرسال طلب رمز جديد. تحقق من بريدك الوارد.");
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "تعذر إرسال رمز جديد. حاول لاحقاً."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <LinearGradient
        colors={["#F8FAFC", "#F3F7FA", "#F8F8F7"] as const}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.blueGlow} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <BrandMark />
            <Text style={styles.region}>BAHRAIN  •  GCC</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Text style={styles.envelope}>✉</Text>
              <View style={styles.iconCheck}>
                <Text style={styles.iconCheckText}>✓</Text>
              </View>
            </View>
            <Text style={styles.kicker}>خطوة واحدة فقط</Text>
            <Text style={styles.title}>تأكد من بريدك الإلكتروني</Text>
            <Text style={styles.body}>
              أرسلنا رمزاً مكوّناً من 6 أرقام إلى البريد التالي:
            </Text>
            <Text style={styles.email}>{email}</Text>

            <View style={styles.field}>
              <Text style={styles.label}>رمز التحقق</Text>
              <TextInput
                value={code}
                onChangeText={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="000000"
                placeholderTextColor="#A3ACB8"
                selectionColor={colors.red}
                style={styles.codeInput}
                textAlign="center"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                accessibilityLabel="رمز التحقق المكوّن من ستة أرقام"
              />
              <Text style={styles.helper}>صلاحية الرمز 15 دقيقة.</Text>
            </View>

            {error ? (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
            {notice ? (
              <View style={styles.noticeBox} accessibilityRole="status">
                <Text style={styles.noticeText}>{notice}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={verify}
              disabled={busy || code.length !== 6}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                pressed && !busy && styles.buttonPressed,
                (busy || code.length !== 6) && styles.buttonDisabled
              ]}
            >
              <LinearGradient
                colors={[colors.red, colors.redDeep] as const}
                style={styles.buttonGradient}
              >
                {busy ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>تأكيد البريد وإنشاء الجلسة</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable onPress={resend} disabled={resending} style={styles.resend}>
              {resending ? (
                <ActivityIndicator color={colors.redDeep} size="small" />
              ) : (
                <Text style={styles.resendText}>لم يصلك الرمز؟ أعد إرساله</Text>
              )}
            </Pressable>
          </View>

          <Pressable onPress={onBack} style={styles.back}>
            <Text style={styles.backText}>العودة إلى تسجيل الدخول</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 22,
    paddingVertical: 28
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
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30
  },
  region: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.large,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.055)",
    shadowColor: "#253347",
    shadowOpacity: 0.07,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(184,217,236,0.32)",
    marginBottom: 20
  },
  envelope: { fontSize: 29, color: colors.ink },
  iconCheck: {
    position: "absolute",
    right: -2,
    bottom: -1,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center"
  },
  iconCheckText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
  kicker: {
    color: colors.redDeep,
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 8,
    writingDirection: "rtl"
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    writingDirection: "rtl",
    marginBottom: 10
  },
  body: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    writingDirection: "rtl"
  },
  email: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 7,
    marginBottom: 24
  },
  field: { width: "100%", gap: 8 },
  label: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
    writingDirection: "rtl"
  },
  codeInput: {
    width: "100%",
    minHeight: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FAFBFC",
    color: colors.ink,
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: 9
  },
  helper: {
    color: colors.muted,
    fontSize: 10,
    textAlign: "right",
    writingDirection: "rtl"
  },
  errorBox: {
    width: "100%",
    backgroundColor: "#FFF1F1",
    borderWidth: 1,
    borderColor: "#F2D5D7",
    borderRadius: 12,
    padding: 10,
    marginTop: 14
  },
  errorText: {
    color: colors.danger,
    fontSize: 11,
    lineHeight: 18,
    textAlign: "right",
    writingDirection: "rtl"
  },
  noticeBox: {
    width: "100%",
    backgroundColor: "#EFF7F4",
    borderWidth: 1,
    borderColor: "#D5E9E1",
    borderRadius: 12,
    padding: 10,
    marginTop: 14
  },
  noticeText: {
    color: colors.success,
    fontSize: 11,
    lineHeight: 18,
    textAlign: "right",
    writingDirection: "rtl"
  },
  button: { width: "100%", borderRadius: 14, overflow: "hidden", marginTop: 20 },
  buttonPressed: { opacity: 0.88 },
  buttonDisabled: { opacity: 0.6 },
  buttonGradient: {
    minHeight: 51,
    alignItems: "center",
    justifyContent: "center"
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
    writingDirection: "rtl"
  },
  resend: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5
  },
  resendText: {
    color: colors.redDeep,
    fontSize: 11,
    fontWeight: "800",
    writingDirection: "rtl"
  },
  back: { alignSelf: "center", marginTop: 20, padding: 10 },
  backText: {
    color: colors.muted,
    fontWeight: "700",
    fontSize: 11,
    writingDirection: "rtl"
  }
});