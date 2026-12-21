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
import { StatusBar } from "expo-status-bar";
import { AmbientGeometry } from "../components/AmbientGeometry";
import { BrandMark } from "../components/BrandMark";
import type { SaveProfileInput, UserProfile } from "../auth/contracts";
import { colors, fontFamilies, luxury, radii } from "../theme";

type Props = {
  initialDisplayName: string;
  initialProfile: UserProfile | null;
  mode: "setup" | "edit";
  onSave: (input: SaveProfileInput) => Promise<void>;
  onCancel?: () => void;
};

const countries = [
  { code: "BH", label: "البحرين", flag: "🇧🇭" },
  { code: "SA", label: "السعودية", flag: "🇸🇦" },
  { code: "KW", label: "الكويت", flag: "🇰🇼" },
  { code: "AE", label: "الإمارات", flag: "🇦🇪" },
  { code: "QA", label: "قطر", flag: "🇶🇦" },
  { code: "OM", label: "عُمان", flag: "🇴🇲" }
] as const;

export function ProfileScreen({
  initialDisplayName,
  initialProfile,
  mode,
  onSave,
  onCancel
}: Props) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [countryCode, setCountryCode] = useState(initialProfile?.countryCode ?? "BH");
  const [city, setCity] = useState(initialProfile?.city ?? "");
  const [language, setLanguage] = useState<"ar" | "en">(
    initialProfile?.preferredLanguage ?? "ar"
  );
  const [visibility, setVisibility] = useState<"public" | "private">(
    initialProfile?.accountVisibility ?? "public"
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);

  const normalizedUsername = username.trim().toLowerCase();
  const usernameValid = /^[a-z0-9_]{3,24}$/.test(normalizedUsername);

  const submit = async () => {
    setError("");

    if (displayName.trim().length < 2) {
      setError("اكتب اسماً ظاهراً يتكون من حرفين على الأقل.");
      return;
    }
    if (!usernameValid) {
      setUsernameTouched(true);
      setError("اسم المستخدم يجب أن يحتوي على 3 إلى 24 حرفاً إنجليزياً أو رقماً أو شرطة سفلية.");
      return;
    }
    if (bio.trim().length > 160) {
      setError("النبذة التعريفية يجب ألا تتجاوز 160 حرفاً.");
      return;
    }
    if (!countries.some((country) => country.code === countryCode)) {
      setError("اختر دولة من القائمة.");
      return;
    }

    setBusy(true);
    try {
      await onSave({
        username: normalizedUsername,
        displayName: displayName.trim(),
        bio: bio.trim(),
        countryCode,
        city: city.trim(),
        preferredLanguage: language,
        accountVisibility: visibility
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "تعذر حفظ الملف الشخصي. حاول مرة أخرى."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#030205", "#08060A", "#030205"] as const}
        style={StyleSheet.absoluteFill}
      />
      <AmbientGeometry />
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
            {onCancel ? (
              <Pressable onPress={onCancel} accessibilityRole="button">
                <Text style={styles.back}>رجوع</Text>
              </Pressable>
            ) : (
              <Text style={styles.region}>BAHRAIN  •  GCC</Text>
            )}
          </View>

          <View style={styles.heading}>
            <View style={styles.headingAccent} />
            <Text style={styles.kicker}>
              {mode === "setup" ? "مرحباً بك في مجتمعك" : "إعدادات حسابك"}
            </Text>
            <Text style={styles.title}>
              {mode === "setup" ? "لنجهّز ملفك الشخصي." : "عدّل ملفك الشخصي."}
            </Text>
            <Text style={styles.subtitle}>
              {mode === "setup"
                ? "اختر اسماً يعبّر عنك، وحدد موقعك وطريقة ظهور حسابك للآخرين."
                : "حدّث معلوماتك وتفضيلات الخصوصية واللغة في أي وقت."}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.avatarArea}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>
                  {(displayName.trim()[0] ?? "؟").toUpperCase()}
                </Text>
                <View style={styles.avatarBadge}>
                  <Text style={styles.avatarBadgeText}>✦</Text>
                </View>
              </View>
              <Text style={styles.avatarTitle}>ملفك يبدأ بهويتك</Text>
              <Text style={styles.avatarHint}>إضافة الصورة الشخصية ستكون متاحة في خطوة إدارة الوسائط.</Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.field}>
              <Text style={styles.label}>الاسم الظاهر</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="الاسم الذي يراه الآخرون"
                placeholderTextColor="rgba(224,188,101,0.58)"
                autoCapitalize="words"
                maxLength={40}
                style={styles.input}
                textAlign="right"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>اسم المستخدم</Text>
                <Text style={styles.ltrHint}>@username</Text>
              </View>
              <TextInput
                value={username}
                onChangeText={(value) => setUsername(value.replace(/\s/g, "").toLowerCase())}
                onBlur={() => setUsernameTouched(true)}
                placeholder="your_name"
                placeholderTextColor="#A3ACB8"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={24}
                style={[styles.input, styles.ltrInput]}
                textAlign="left"
                returnKeyType="next"
              />
              <Text style={[
                styles.helper,
                usernameTouched && username.length > 0 && !usernameValid && styles.helperError
              ]}>
                من 3 إلى 24 حرفاً: a-z و0-9 والشرطة السفلية فقط.
              </Text>
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>نبذة عنك</Text>
                <Text style={styles.counter}>{bio.length}/160</Text>
              </View>
              <TextInput
                value={bio}
                onChangeText={setBio}
                placeholder="شارك المجتمع شيئاً بسيطاً عنك..."
                placeholderTextColor="#A3ACB8"
                multiline
                maxLength={160}
                style={[styles.input, styles.bioInput]}
                textAlign="right"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>الدولة</Text>
              <View style={styles.countryGrid}>
                {countries.map((country) => (
                  <Pressable
                    key={country.code}
                    onPress={() => setCountryCode(country.code)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: countryCode === country.code }}
                    style={[
                      styles.countryChip,
                      countryCode === country.code && styles.countryChipActive
                    ]}
                  >
                    <Text style={styles.countryFlag}>{country.flag}</Text>
                    <Text style={[
                      styles.countryText,
                      countryCode === country.code && styles.countryTextActive
                    ]}>
                      {country.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>المدينة</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="مثلاً: المحرق، المنامة، الرياض..."
                placeholderTextColor="#A3ACB8"
                maxLength={64}
                style={styles.input}
                textAlign="right"
                returnKeyType="done"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>لغة المنصة المفضلة</Text>
              <View style={styles.segmentRow}>
                <Pressable
                  onPress={() => setLanguage("ar")}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: language === "ar" }}
                  style={[styles.segment, language === "ar" && styles.segmentActive]}
                >
                  <Text style={[styles.segmentText, language === "ar" && styles.segmentTextActive]}>
                    العربية
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setLanguage("en")}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: language === "en" }}
                  style={[styles.segment, language === "en" && styles.segmentActive]}
                >
                  <Text style={[styles.segmentText, language === "en" && styles.segmentTextActive]}>
                    English
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>خصوصية الحساب</Text>
              <View style={styles.privacyOptions}>
                <Pressable
                  onPress={() => setVisibility("public")}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: visibility === "public" }}
                  style={[styles.privacyOption, visibility === "public" && styles.privacyActive]}
                >
                  <Text style={styles.privacyIcon}>◎</Text>
                  <View style={styles.privacyCopy}>
                    <Text style={[styles.privacyTitle, visibility === "public" && styles.privacyTitleActive]}>
                      حساب عام
                    </Text>
                    <Text style={styles.privacyHint}>يمكن للجميع رؤية ملفك ومحتواك العام.</Text>
                  </View>
                  <View style={[styles.radio, visibility === "public" && styles.radioActive]} />
                </Pressable>
                <Pressable
                  onPress={() => setVisibility("private")}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: visibility === "private" }}
                  style={[styles.privacyOption, visibility === "private" && styles.privacyActive]}
                >
                  <Text style={styles.privacyIcon}>◇</Text>
                  <View style={styles.privacyCopy}>
                    <Text style={[styles.privacyTitle, visibility === "private" && styles.privacyTitleActive]}>
                      حساب خاص
                    </Text>
                    <Text style={styles.privacyHint}>تحتاج طلبات المتابعة إلى موافقتك.</Text>
                  </View>
                  <View style={[styles.radio, visibility === "private" && styles.radioActive]} />
                </Pressable>
              </View>
            </View>

            {error ? (
              <View style={styles.errorBox} accessibilityRole="alert">
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={submit}
              disabled={busy}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.saveButton,
                pressed && !busy && styles.savePressed,
                busy && styles.saveDisabled
              ]}
            >
              <LinearGradient
                colors={[luxury.maroon, luxury.maroonDeep] as const}
                style={styles.saveGradient}
              >
                {busy ? (
                  <ActivityIndicator color="#F2D477" />
                ) : (
                  <Text style={styles.saveText}>
                    {mode === "setup" ? "حفظ الملف والدخول إلى المنصة" : "حفظ التغييرات"}
                  </Text>
                )}
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerDot} />
            <Text style={styles.footerText}>مساحتك، هويتك، واختياراتك.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  content: { flexGrow: 1, width: "100%", maxWidth: 980, alignSelf: "center", paddingHorizontal: 28, paddingTop: 24, paddingBottom: 38 },
  blueGlow: {
    position: "absolute",
    top: 110,
    right: -130,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(184,217,236,0.24)"
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 36
  },
  region: { color: colors.muted, fontFamily: fontFamilies.latinBold, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  back: { color: colors.ink, fontFamily: fontFamilies.arabicSemiBold, fontSize: 12, fontWeight: "800", padding: 8 },
  heading: { alignItems: "flex-end", marginBottom: 20 },
  headingAccent: { width: 36, height: 3, borderRadius: 3, backgroundColor: colors.gold, marginBottom: 13 },
  kicker: { color: colors.gold, fontFamily: fontFamilies.arabicSemiBold, fontSize: 12, fontWeight: "800", marginBottom: 7, writingDirection: "rtl" },
  title: { color: colors.ink, fontFamily: fontFamilies.arabicBold, fontSize: 31, lineHeight: 46, fontWeight: "800", textAlign: "right", writingDirection: "rtl", marginBottom: 8 },
  subtitle: { color: colors.muted, fontFamily: fontFamilies.arabic, fontSize: 14, lineHeight: 26, textAlign: "right", writingDirection: "rtl" },
  card: {
    backgroundColor: "rgba(13,8,15,0.94)",
    borderRadius: radii.xlarge,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(242,212,119,0.22)",
    shadowColor: "#000000",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
    gap: 18
  },
  avatarArea: { alignItems: "center", paddingVertical: 4 },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(131,27,66,0.42)",
    borderWidth: 2,
    borderColor: "rgba(242,212,119,0.72)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10
  },
  avatarLetter: { color: colors.ink, fontSize: 29, fontWeight: "800" },
  avatarBadge: {
    position: "absolute",
    right: -2,
    bottom: -1,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center"
  },
  avatarBadgeText: { color: luxury.background, fontSize: 12, fontWeight: "900" },
  avatarTitle: { color: colors.inkSoft, fontSize: 12, fontWeight: "800" },
  avatarHint: { color: colors.muted, fontSize: 9, marginTop: 4, textAlign: "center" },
  separator: { height: 1, backgroundColor: colors.line },
  field: { gap: 8 },
  labelRow: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  label: { color: colors.inkSoft, fontFamily: fontFamilies.arabicSemiBold, fontSize: 13, fontWeight: "800", textAlign: "right", writingDirection: "rtl" },
  ltrHint: { color: colors.goldBright, fontFamily: fontFamilies.latinSemiBold, fontSize: 11, fontWeight: "800" },
  counter: { color: colors.muted, fontFamily: fontFamilies.latinMedium, fontSize: 11 },
  input: {
    minHeight: 54,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 13,
    color: colors.ink,
    fontSize: 14,
    fontFamily: fontFamilies.arabic,
    textAlign: "right"
  },
  ltrInput: { textAlign: "left", letterSpacing: 0.5 },
  bioInput: { minHeight: 104, paddingTop: 14, textAlignVertical: "top" },
  helper: { color: colors.muted, fontFamily: fontFamilies.arabic, fontSize: 11, textAlign: "right" },
  helperError: { color: colors.danger },
  countryGrid: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 7 },
  countryChip: {
    flexGrow: 1,
    minWidth: "29%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: colors.line
  },
  countryChipActive: { backgroundColor: "rgba(131,27,66,0.22)", borderColor: colors.gold },
  countryFlag: { fontSize: 14 },
  countryText: { color: colors.inkSoft, fontFamily: fontFamilies.arabicMedium, fontSize: 12, fontWeight: "700" },
  countryTextActive: { color: colors.ink, fontWeight: "900" },
  segmentRow: { flexDirection: "row", gap: 8 },
  segment: {
    flex: 1,
    minHeight: 45,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.035)",
    alignItems: "center",
    justifyContent: "center"
  },
  segmentActive: { backgroundColor: "rgba(200,169,107,0.15)", borderColor: colors.gold },
  segmentText: { color: colors.muted, fontFamily: fontFamilies.arabicMedium, fontSize: 12, fontWeight: "700" },
  segmentTextActive: { color: colors.ink, fontWeight: "900" },
  privacyOptions: { gap: 8 },
  privacyOption: {
    minHeight: 68,
    padding: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.035)",
    gap: 10
  },
  privacyActive: { borderColor: colors.babyBlueDeep, backgroundColor: "rgba(131,27,66,0.18)" },
  privacyIcon: { color: colors.redDeep, fontSize: 22, width: 26, textAlign: "center" },
  privacyCopy: { flex: 1, gap: 4 },
  privacyTitle: { color: colors.inkSoft, fontFamily: fontFamilies.arabicSemiBold, textAlign: "right", fontSize: 13, fontWeight: "800" },
  privacyTitleActive: { color: colors.ink },
  privacyHint: { color: colors.muted, fontFamily: fontFamilies.arabic, textAlign: "right", fontSize: 11, lineHeight: 18 },
  radio: { width: 17, height: 17, borderRadius: 9, borderWidth: 1.4, borderColor: "rgba(255,255,255,0.56)" },
  radioActive: { borderWidth: 5, borderColor: colors.babyBlueDeep },
  errorBox: { backgroundColor: "rgba(131,27,66,0.20)", borderWidth: 1, borderColor: "rgba(179,59,97,0.55)", borderRadius: 12, padding: 11 },
  errorText: { color: luxury.goldBright, fontFamily: fontFamilies.arabicMedium, fontSize: 12, lineHeight: 21, textAlign: "right", writingDirection: "rtl" },
  saveButton: { borderRadius: 14, overflow: "hidden", marginTop: 2 },
  savePressed: { opacity: 0.88 },
  saveDisabled: { opacity: 0.7 },
  saveGradient: { minHeight: 58, alignItems: "center", justifyContent: "center" },
  saveText: { color: luxury.goldBright, fontFamily: fontFamilies.arabicBold, fontWeight: "800", fontSize: 13, writingDirection: "rtl" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 19 },
  footerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
  footerText: { color: colors.inkSoft, fontFamily: fontFamilies.arabicMedium, fontSize: 11, fontWeight: "600", writingDirection: "rtl" }
});