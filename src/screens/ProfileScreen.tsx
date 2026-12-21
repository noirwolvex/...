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
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { BrandMark } from "../components/BrandMark";
import type { SaveProfileInput, UserProfile } from "../auth/contracts";
import { fontFamilies, luxury } from "../theme";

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
    if (busy) return;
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
        colors={["#050609", "#0D1017", "#08090D"] as const}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.goldGlow} />
      <View pointerEvents="none" style={styles.blueBlackShade} />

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
            <BrandMark light />
            {onCancel ? (
              <Pressable
                onPress={onCancel}
                accessibilityRole="button"
                style={styles.backButton}
              >
                <Text style={styles.back}>رجوع</Text>
                <Text style={styles.backArrow}>↗</Text>
              </Pressable>
            ) : (
              <View style={styles.regionPill}>
                <View style={styles.regionDot} />
                <Text style={styles.region}>BAHRAIN  /  GCC</Text>
              </View>
            )}
          </View>

          <View style={styles.heading}>
            <Text style={styles.kicker}>
              {mode === "setup" ? "خطوتك الأولى" : "إدارة الحساب"}
            </Text>
            <Text style={styles.title}>
              {mode === "setup" ? "اصنع هويتك." : "ملفك، بطريقتك."}
            </Text>
            <Text style={styles.subtitle}>
              {mode === "setup"
                ? "عرّف المجتمع بك، وحدد كيف تريد أن تظهر للآخرين."
                : "حدّث معلوماتك وتفضيلات اللغة والخصوصية متى احتجت."}
            </Text>
          </View>

          <BlurView tint="dark" intensity={42} style={styles.card}>
            <LinearGradient
              colors={["rgba(255,255,255,0.085)", "rgba(255,255,255,0.025)"] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View pointerEvents="none" style={styles.cardTopLine} />
            <View style={styles.cardContent}>
              <View style={styles.profileIntro}>
                <View style={styles.avatar}>
                  <LinearGradient
                    colors={[luxury.goldPale, luxury.gold, luxury.goldDeep] as const}
                    style={styles.avatarGradient}
                  >
                    <Text style={styles.avatarLetter}>
                      {(displayName.trim()[0] ?? "W").toUpperCase()}
                    </Text>
                  </LinearGradient>
                  <View style={styles.avatarBadge}>
                    <Text style={styles.avatarBadgeText}>✦</Text>
                  </View>
                </View>
                <View style={styles.profileIntroCopy}>
                  <Text style={styles.profileIntroTitle}>هويتك في WOLVEX</Text>
                  <Text style={styles.profileIntroHint}>
                    الاسم واسم المستخدم هما أول ما يتعرّف به المجتمع عليك.
                  </Text>
                </View>
                <Text style={styles.stepMark}>01</Text>
              </View>

              <View style={styles.separator} />

              <View style={styles.field}>
                <Text style={styles.label}>الاسم الظاهر</Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="الاسم الذي يراه الآخرون"
                  placeholderTextColor="rgba(239,235,224,0.36)"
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
                  placeholderTextColor="rgba(239,235,224,0.36)"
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
                  placeholderTextColor="rgba(239,235,224,0.36)"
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
                  placeholderTextColor="rgba(239,235,224,0.36)"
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
                      <Text style={styles.privacyHint}>تكون معلوماتك ومشاركاتك محدودة الظهور.</Text>
                    </View>
                    <View style={[styles.radio, visibility === "private" && styles.radioActive]} />
                  </Pressable>
                </View>
              </View>

              {error.length > 0 && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorMark}>!</Text>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <Pressable
                onPress={submit}
                disabled={busy}
                accessibilityRole="button"
                accessibilityState={{ disabled: busy, busy }}
                style={({ pressed }) => [
                  styles.saveButton,
                  pressed && !busy && styles.savePressed,
                  busy && styles.saveDisabled
                ]}
              >
                <LinearGradient
                  colors={[luxury.goldPale, luxury.goldBright, luxury.gold, luxury.goldDeep] as const}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.saveGradient}
                >
                  {busy ? (
                    <ActivityIndicator color={luxury.background} />
                  ) : (
                    <>
                      <Text style={styles.saveText}>
                        {mode === "setup" ? "حفظ الهوية والمتابعة" : "حفظ التغييرات"}
                      </Text>
                      <Text style={styles.saveArrow}>↗</Text>
                    </>
                  )}
                </LinearGradient>
              </Pressable>

              <Text style={styles.cardFootnote}>يمكنك تحديث هذه المعلومات من إعدادات حسابك لاحقاً.</Text>
            </View>
          </BlurView>

          <View style={styles.footer}>
            <View style={styles.footerDot} />
            <Text style={styles.footerText}>WOLVEX SOCIAL  ·  BUILT FOR THE GCC</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: luxury.background
  },
  flex: {
    flex: 1
  },
  goldGlow: {
    position: "absolute",
    width: 440,
    height: 440,
    borderRadius: 220,
    top: -260,
    right: -100,
    backgroundColor: "rgba(201,164,95,0.12)"
  },
  blueBlackShade: {
    position: "absolute",
    width: 380,
    height: 380,
    borderRadius: 190,
    bottom: -250,
    left: -150,
    backgroundColor: "rgba(120,130,148,0.055)"
  },
  content: {
    width: "100%",
    maxWidth: 850,
    alignSelf: "center",
    paddingHorizontal: 26,
    paddingTop: 22,
    paddingBottom: 34
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 40
  },
  backButton: {
    minHeight: 40,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.22)",
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,255,255,0.04)"
  },
  back: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11
  },
  backArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 14
  },
  regionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.19)",
    paddingVertical: 9,
    paddingHorizontal: 13,
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  regionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.goldBright
  },
  region: {
    color: "rgba(242,221,169,0.72)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 1.4
  },
  heading: {
    alignItems: "flex-end",
    marginBottom: 24
  },
  kicker: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 12,
    marginBottom: 8
  },
  title: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 34,
    lineHeight: 48,
    textAlign: "right",
    writingDirection: "rtl"
  },
  subtitle: {
    color: "rgba(231,226,215,0.63)",
    fontFamily: fontFamilies.arabic,
    fontSize: 12,
    lineHeight: 23,
    textAlign: "right",
    writingDirection: "rtl",
    maxWidth: 590,
    marginTop: 7
  },
  card: {
    borderRadius: 26,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.22)",
    backgroundColor: "rgba(15,18,24,0.91)",
    shadowColor: "#000000",
    shadowOpacity: 0.38,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 20 },
    elevation: 12
  },
  cardTopLine: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 1,
    backgroundColor: "rgba(255,247,226,0.42)"
  },
  cardContent: {
    padding: 27
  },
  profileIntro: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 15
  },
  avatar: {
    width: 66,
    height: 66,
    borderRadius: 22,
    position: "relative"
  },
  avatarGradient: {
    flex: 1,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarLetter: {
    color: "#21190D",
    fontFamily: fontFamilies.arabicBold,
    fontSize: 29
  },
  avatarBadge: {
    position: "absolute",
    width: 21,
    height: 21,
    bottom: -4,
    left: -4,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: luxury.backgroundRaised,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: luxury.background
  },
  avatarBadgeText: {
    color: luxury.goldBright,
    fontSize: 10
  },
  profileIntroCopy: {
    flex: 1,
    gap: 5,
    alignItems: "flex-end"
  },
  profileIntroTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 14
  },
  profileIntroHint: {
    color: "rgba(231,226,215,0.58)",
    fontFamily: fontFamilies.arabic,
    fontSize: 10,
    lineHeight: 18,
    textAlign: "right",
    writingDirection: "rtl"
  },
  stepMark: {
    color: "rgba(242,221,169,0.56)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 12,
    letterSpacing: 1.2
  },
  separator: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)",
    marginVertical: 24
  },
  field: {
    marginBottom: 17
  },
  label: {
    color: "rgba(248,247,242,0.86)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 8
  },
  labelRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between"
  },
  ltrHint: {
    color: "rgba(242,221,169,0.60)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 9
  },
  counter: {
    color: "rgba(242,221,169,0.58)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 9
  },
  input: {
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.11)",
    backgroundColor: "rgba(0,0,0,0.27)",
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: luxury.white,
    fontFamily: fontFamilies.arabic,
    fontSize: 12,
    writingDirection: "rtl"
  },
  ltrInput: {
    fontFamily: fontFamilies.latinMedium,
    writingDirection: "ltr"
  },
  bioInput: {
    minHeight: 100,
    textAlignVertical: "top",
    lineHeight: 22
  },
  helper: {
    color: "rgba(231,226,215,0.42)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    lineHeight: 16,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 6
  },
  helperError: {
    color: luxury.danger
  },
  countryGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8
  },
  countryChip: {
    minWidth: "30%",
    flexGrow: 1,
    minHeight: 45,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    backgroundColor: "rgba(0,0,0,0.22)",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 9
  },
  countryChipActive: {
    borderColor: "rgba(242,221,169,0.48)",
    backgroundColor: "rgba(201,164,95,0.13)"
  },
  countryFlag: {
    fontSize: 14
  },
  countryText: {
    color: "rgba(231,226,215,0.66)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  countryTextActive: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicBold
  },
  segmentRow: {
    flexDirection: "row-reverse",
    gap: 8
  },
  segment: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(0,0,0,0.24)",
    alignItems: "center",
    justifyContent: "center"
  },
  segmentActive: {
    borderColor: "rgba(242,221,169,0.48)",
    backgroundColor: "rgba(201,164,95,0.13)"
  },
  segmentText: {
    color: "rgba(231,226,215,0.62)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11
  },
  segmentTextActive: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicBold
  },
  privacyOptions: {
    gap: 9
  },
  privacyOption: {
    minHeight: 70,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    backgroundColor: "rgba(0,0,0,0.22)"
  },
  privacyActive: {
    borderColor: "rgba(242,221,169,0.43)",
    backgroundColor: "rgba(201,164,95,0.10)"
  },
  privacyIcon: {
    color: luxury.goldBright,
    fontSize: 22,
    width: 25,
    textAlign: "center"
  },
  privacyCopy: {
    flex: 1,
    alignItems: "flex-end",
    gap: 3
  },
  privacyTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11
  },
  privacyTitleActive: {
    color: luxury.goldPale
  },
  privacyHint: {
    color: "rgba(231,226,215,0.52)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "right",
    writingDirection: "rtl"
  },
  radio: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.42)"
  },
  radioActive: {
    borderWidth: 5,
    borderColor: luxury.goldBright
  },
  errorBox: {
    flexDirection: "row-reverse",
    gap: 9,
    alignItems: "center",
    backgroundColor: "rgba(240,138,134,0.09)",
    borderWidth: 1,
    borderColor: "rgba(240,138,134,0.28)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 15
  },
  errorMark: {
    color: luxury.danger,
    fontFamily: fontFamilies.latinBold,
    fontSize: 14
  },
  errorText: {
    flex: 1,
    color: "#F3B5B1",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10,
    lineHeight: 17,
    textAlign: "right",
    writingDirection: "rtl"
  },
  saveButton: {
    borderRadius: 15,
    overflow: "hidden",
    marginTop: 5,
    shadowColor: luxury.gold,
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7
  },
  savePressed: {
    opacity: 0.91
  },
  saveDisabled: {
    opacity: 0.65
  },
  saveGradient: {
    minHeight: 57,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 11
  },
  saveText: {
    color: "#21190D",
    fontFamily: fontFamilies.arabicBold,
    fontSize: 12
  },
  saveArrow: {
    color: "#32230E",
    fontFamily: fontFamilies.latinBold,
    fontSize: 16
  },
  cardFootnote: {
    color: "rgba(231,226,215,0.36)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: 13
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 22
  },
  footerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: luxury.gold
  },
  footerText: {
    color: "rgba(231,226,215,0.30)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1.3
  }
});
