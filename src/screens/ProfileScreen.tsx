import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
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
import { fontFamilies, luxury, radii } from "../theme";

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

const useNativeDriver = Platform.OS !== "web";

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
  const entry = useRef(new Animated.Value(0)).current;

  const normalizedUsername = username.trim().toLowerCase();
  const usernameValid = /^[a-z0-9_]{3,24}$/.test(normalizedUsername);

  useEffect(() => {
    const animation = Animated.timing(entry, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });
    animation.start();
    return () => animation.stop();
  }, [entry]);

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

  const entryY = entry.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0]
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#030205", "#09060A", "#030205"] as const}
        style={StyleSheet.absoluteFill}
      />
      <AmbientGeometry />
      <View pointerEvents="none" style={styles.topRule} />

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
              <Pressable onPress={onCancel} accessibilityRole="button" style={styles.backButton}>
                <Text style={styles.backText}>رجوع</Text>
              </Pressable>
            ) : (
              <View style={styles.regionMeta}>
                <View style={styles.regionDot} />
                <Text style={styles.regionText}>BAHRAIN · GCC</Text>
              </View>
            )}
          </View>

          <Animated.View style={{ opacity: entry, transform: [{ translateY: entryY }] }}>
            <View style={styles.heading}>
              <Text style={styles.kicker}>
                {mode === "setup" ? "الخطوة التالية" : "إعدادات الحساب"}
              </Text>
              <Text style={styles.title}>
                {mode === "setup" ? "عرّفنا بك." : "حدّث معلوماتك."}
              </Text>
              <Text style={styles.subtitle}>
                {mode === "setup"
                  ? "اختر اسماً واسم مستخدم، ثم أكمل معلومات ملفك الشخصي."
                  : "يمكنك تعديل معلوماتك وتفضيلاتك في أي وقت."}
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLetter}>
                    {(displayName.trim()[0] ?? "W").toUpperCase()}
                  </Text>
                </View>
                <View style={styles.cardHeaderCopy}>
                  <Text style={styles.cardHeaderTitle}>ملفك الشخصي</Text>
                  <Text style={styles.cardHeaderSubtitle}>
                    المعلومات التي تختار مشاركتها مع المجتمع.
                  </Text>
                </View>
                <Text style={styles.cardStep}>01 / 03</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.fieldsGrid}>
                <View style={styles.field}>
                  <Text style={styles.label}>الاسم الظاهر</Text>
                  <TextInput
                    value={displayName}
                    onChangeText={setDisplayName}
                    placeholder="الاسم الذي يراه الآخرون"
                    placeholderTextColor="rgba(224,188,101,0.36)"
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
                    placeholderTextColor="rgba(224,188,101,0.36)"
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
                    placeholder="اكتب نبذة قصيرة عن اهتماماتك..."
                    placeholderTextColor="rgba(224,188,101,0.36)"
                    multiline
                    maxLength={160}
                    style={[styles.input, styles.bioInput]}
                    textAlign="right"
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>الدولة</Text>
                  <View style={styles.countryGrid}>
                    {countries.map((country) => {
                      const selected = countryCode === country.code;
                      return (
                        <Pressable
                          key={country.code}
                          onPress={() => setCountryCode(country.code)}
                          accessibilityRole="radio"
                          accessibilityState={{ selected }}
                          style={[styles.countryOption, selected && styles.countryOptionActive]}
                        >
                          <Text style={styles.countryFlag}>{country.flag}</Text>
                          <Text style={[styles.countryText, selected && styles.countryTextActive]}>
                            {country.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>المدينة</Text>
                  <TextInput
                    value={city}
                    onChangeText={setCity}
                    placeholder="مثلاً: المحرق أو المنامة"
                    placeholderTextColor="rgba(224,188,101,0.36)"
                    maxLength={64}
                    style={styles.input}
                    textAlign="right"
                    returnKeyType="done"
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>لغة المنصة</Text>
                  <View style={styles.choiceRow}>
                    <Pressable
                      onPress={() => setLanguage("ar")}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: language === "ar" }}
                      style={[styles.choice, language === "ar" && styles.choiceActive]}
                    >
                      <Text style={[styles.choiceText, language === "ar" && styles.choiceTextActive]}>
                        العربية
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setLanguage("en")}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: language === "en" }}
                      style={[styles.choice, language === "en" && styles.choiceActive]}
                    >
                      <Text style={[styles.choiceText, language === "en" && styles.choiceTextActive]}>
                        English
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>خصوصية الحساب</Text>
                  <View style={styles.privacyRow}>
                    <Pressable
                      onPress={() => setVisibility("public")}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: visibility === "public" }}
                      style={[styles.privacyOption, visibility === "public" && styles.privacyOptionActive]}
                    >
                      <Text style={[styles.privacyTitle, visibility === "public" && styles.privacyTitleActive]}>
                        عام
                      </Text>
                      <Text style={styles.privacyDescription}>ملفك ومحتواك العام متاحان للجميع.</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setVisibility("private")}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: visibility === "private" }}
                      style={[styles.privacyOption, visibility === "private" && styles.privacyOptionActive]}
                    >
                      <Text style={[styles.privacyTitle, visibility === "private" && styles.privacyTitleActive]}>
                        خاص
                      </Text>
                      <Text style={styles.privacyDescription}>تتحكم بمن يمكنه رؤية ملفك.</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {error.length > 0 && (
                <View style={styles.errorBox}>
                  <View style={styles.errorDot} />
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
                {busy ? (
                  <ActivityIndicator color="#F2D477" />
                ) : (
                  <Text style={styles.saveText}>
                    {mode === "setup" ? "حفظ ومتابعة" : "حفظ التغييرات"}
                  </Text>
                )}
              </Pressable>
            </View>
          </Animated.View>

          <Text style={styles.footer}>WOLVEX SOCIAL · YOUR SPACE, YOUR PEOPLE</Text>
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
  topRule: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(237,199,99,0.24)"
  },
  content: {
    width: "100%",
    maxWidth: 900,
    alignSelf: "center",
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 34
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 43
  },
  regionMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  regionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: luxury.gold
  },
  regionText: {
    color: "rgba(224,188,101,0.47)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 8,
    letterSpacing: 1.4
  },
  backButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 15,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(237,199,99,0.23)",
    backgroundColor: "rgba(255,255,255,0.025)"
  },
  backText: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  heading: {
    alignItems: "flex-end",
    marginBottom: 24
  },
  kicker: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11,
    marginBottom: 7
  },
  title: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 32,
    lineHeight: 47,
    textAlign: "right",
    writingDirection: "rtl"
  },
  subtitle: {
    color: "rgba(224,188,101,0.63)",
    fontFamily: fontFamilies.arabic,
    fontSize: 12,
    lineHeight: 23,
    textAlign: "right",
    writingDirection: "rtl",
    maxWidth: 620,
    marginTop: 6
  },
  card: {
    borderRadius: radii.xlarge,
    borderWidth: 1,
    borderColor: "rgba(237,199,99,0.20)",
    backgroundColor: "rgba(11,7,12,0.95)",
    padding: 28
  },
  cardHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: luxury.maroon,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarLetter: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 22
  },
  cardHeaderCopy: {
    flex: 1,
    alignItems: "flex-end",
    gap: 5
  },
  cardHeaderTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 13
  },
  cardHeaderSubtitle: {
    color: "rgba(224,188,101,0.49)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "right",
    writingDirection: "rtl"
  },
  cardStep: {
    color: "rgba(237,199,99,0.56)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 9,
    letterSpacing: 1
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.085)",
    marginVertical: 24
  },
  fieldsGrid: {
    gap: 17
  },
  field: {
    gap: 8
  },
  label: {
    color: "rgba(241,211,132,0.84)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 10,
    textAlign: "right",
    writingDirection: "rtl"
  },
  labelRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between"
  },
  ltrHint: {
    color: "rgba(237,199,99,0.60)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 9
  },
  counter: {
    color: "rgba(237,199,99,0.56)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 8
  },
  input: {
    minHeight: 52,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.105)",
    backgroundColor: "rgba(5,7,10,0.40)",
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: luxury.white,
    fontFamily: fontFamilies.arabic,
    fontSize: 11,
    writingDirection: "rtl"
  },
  ltrInput: {
    fontFamily: fontFamilies.latinMedium,
    writingDirection: "ltr"
  },
  bioInput: {
    minHeight: 92,
    textAlignVertical: "top",
    lineHeight: 21
  },
  helper: {
    color: "rgba(224,188,101,0.40)",
    fontFamily: fontFamilies.arabic,
    fontSize: 8,
    lineHeight: 15,
    textAlign: "right",
    writingDirection: "rtl"
  },
  helperError: {
    color: luxury.danger
  },
  countryGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8
  },
  countryOption: {
    flexGrow: 1,
    flexBasis: "30%",
    minHeight: 43,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.095)",
    backgroundColor: "rgba(5,7,10,0.32)"
  },
  countryOptionActive: {
    borderColor: "rgba(237,199,99,0.50)",
    backgroundColor: "rgba(117,19,52,0.20)"
  },
  countryFlag: {
    fontSize: 13
  },
  countryText: {
    color: "rgba(224,188,101,0.68)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9
  },
  countryTextActive: {
    color: luxury.goldPale
  },
  choiceRow: {
    flexDirection: "row-reverse",
    gap: 8
  },
  choice: {
    flex: 1,
    minHeight: 43,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.095)",
    backgroundColor: "rgba(5,7,10,0.32)"
  },
  choiceActive: {
    borderColor: "rgba(237,199,99,0.50)",
    backgroundColor: "rgba(185,154,98,0.11)"
  },
  choiceText: {
    color: "rgba(224,188,101,0.65)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  choiceTextActive: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicSemiBold
  },
  privacyRow: {
    flexDirection: "row-reverse",
    gap: 9
  },
  privacyOption: {
    flex: 1,
    minHeight: 72,
    justifyContent: "center",
    gap: 5,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.095)",
    backgroundColor: "rgba(5,7,10,0.32)",
    paddingHorizontal: 13,
    paddingVertical: 10
  },
  privacyOptionActive: {
    borderColor: "rgba(237,199,99,0.50)",
    backgroundColor: "rgba(185,154,98,0.11)"
  },
  privacyTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 10,
    textAlign: "right"
  },
  privacyTitleActive: {
    color: luxury.goldPale
  },
  privacyDescription: {
    color: "rgba(224,188,101,0.48)",
    fontFamily: fontFamilies.arabic,
    fontSize: 8,
    lineHeight: 14,
    textAlign: "right",
    writingDirection: "rtl"
  },
  errorBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    backgroundColor: "rgba(117,19,52,0.20)",
    borderWidth: 1,
    borderColor: "rgba(179,59,97,0.42)",
    borderRadius: radii.small,
    padding: 11,
    marginTop: 18
  },
  errorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.danger
  },
  errorText: {
    flex: 1,
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9,
    lineHeight: 16,
    textAlign: "right",
    writingDirection: "rtl"
  },
  saveButton: {
    minHeight: 51,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.small,
    backgroundColor: luxury.maroon,
    marginTop: 23
  },
  savePressed: {
    opacity: 0.83
  },
  saveDisabled: {
    opacity: 0.62
  },
  saveText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 11
  },
  footer: {
    color: "rgba(224,188,101,0.28)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 7,
    letterSpacing: 1.4,
    textAlign: "center",
    marginTop: 22
  }
});
