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
  View,
  useWindowDimensions
} from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { AmbientGeometry } from "../components/AmbientGeometry";
import { BrandMark } from "../components/BrandMark";
import type { AuthMode } from "../auth/contracts";
import { fontFamilies, luxury, radii } from "../theme";

export type AuthFormValues = {
  mode: AuthMode;
  displayName?: string;
  email: string;
  password: string;
};

type Props = {
  onSubmit: (values: AuthFormValues) => Promise<void>;
};

type FormFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "email-address";
  textContentType?: "name" | "emailAddress" | "password" | "newPassword";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  maxLength?: number;
  focused?: boolean;
  direction?: "rtl" | "ltr";
  secureTextEntry?: boolean;
  trailing?: React.ReactNode;
  onFocus?: () => void;
  onBlur?: () => void;
  returnKeyType?: "next" | "done";
};

const useNativeDriver = Platform.OS !== "web";

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  textContentType,
  autoCapitalize = "sentences",
  maxLength,
  focused = false,
  direction = "rtl",
  secureTextEntry = false,
  trailing,
  onFocus,
  onBlur,
  returnKeyType = "next"
}: FormFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputShell, focused && styles.inputShellFocused]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="rgba(222,183,90,0.42)"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          textContentType={textContentType}
          maxLength={maxLength}
          secureTextEntry={secureTextEntry}
          selectionColor={luxury.goldBright}
          style={[
            styles.input,
            direction === "ltr" ? styles.inputLtr : styles.inputRtl
          ]}
          textAlign={direction === "ltr" ? "left" : "right"}
          textAlignVertical="center"
          returnKeyType={returnKeyType}
          onFocus={onFocus}
          onBlur={onBlur}
        />
        {trailing}
      </View>
    </View>
  );
}

export function AuthScreen({ onSubmit }: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 1020;
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const brandOpacity = useRef(new Animated.Value(0)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const panelOpacity = useRef(new Animated.Value(0)).current;
  const ambient = useRef(new Animated.Value(0)).current;
  const formOpacity = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const accentWidth = useRef(new Animated.Value(0)).current;

  const isSignUp = mode === "sign-up";

  useEffect(() => {
    const entrance = Animated.stagger(120, [
      Animated.timing(brandOpacity, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      }),
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 680,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      }),
      Animated.timing(panelOpacity, {
        toValue: 1,
        duration: 680,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      })
    ]);

    const line = Animated.timing(accentWidth, {
      toValue: 1,
      duration: 850,
      delay: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    });

    const atmosphere = Animated.loop(
      Animated.sequence([
        Animated.timing(ambient, {
          toValue: 1,
          duration: 7600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(ambient, {
          toValue: 0,
          duration: 7600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );

    entrance.start();
    line.start();
    atmosphere.start();

    return () => {
      entrance.stop();
      line.stop();
      atmosphere.stop();
    };
  }, [accentWidth, ambient, brandOpacity, heroOpacity, panelOpacity]);

  useEffect(() => {
    formOpacity.setValue(0);
    const transition = Animated.timing(formOpacity, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });
    transition.start();
    return () => transition.stop();
  }, [isSignUp, formOpacity]);

  const switchMode = (nextMode: AuthMode) => {
    if (busy || nextMode === mode) return;
    setMode(nextMode);
    setError("");
    setFocusedField(null);
  };

  const submit = async () => {
    if (busy) return;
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
      buttonScale.setValue(1);
    }
  };

  const passwordScore = password.length < 8
    ? 0
    : password.length >= 12 && /[A-Z]/.test(password) && /[0-9]/.test(password)
      ? 3
      : password.length >= 10
        ? 2
        : 1;

  const driftY = ambient.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 9]
  });
  const glowOpacity = ambient.interpolate({
    inputRange: [0, 1],
    outputRange: [0.035, 0.065]
  });
  const brandLift = brandOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0]
  });
  const heroLift = heroOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0]
  });
  const panelLift = panelOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0]
  });
  const accentLineWidth = accentWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 74]
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.root}>
        <LinearGradient
          colors={["#030205", "#09060A", "#030205"] as const}
          start={{ x: 0.05, y: 0 }}
          end={{ x: 0.96, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <AmbientGeometry />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ambientLight,
            { opacity: glowOpacity, transform: [{ translateY: driftY }] }
          ]}
        />
        <View pointerEvents="none" style={styles.topHairline} />

        <KeyboardAvoidingView
          style={styles.keyboardRoot}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.page}>
              <Animated.View
                style={[
                  styles.header,
                  { opacity: brandOpacity, transform: [{ translateY: brandLift }] }
                ]}
              >
                <BrandMark light />
                <View style={styles.headerMeta}>
                  <View style={styles.headerDot} />
                  <Text style={styles.headerMetaText}>BAHRAIN · GCC</Text>
                </View>
              </Animated.View>

              <View style={[styles.layout, isWide ? styles.layoutWide : styles.layoutNarrow]}>
                <Animated.View
                  style={[
                    styles.formColumn,
                    {
                      opacity: panelOpacity,
                      transform: [{ translateY: panelLift }]
                    }
                  ]}
                >
                  <BlurView tint="dark" intensity={18} style={styles.formPanel}>
                    <View pointerEvents="none" style={styles.panelEdge} />
                    <View style={styles.formPanelContent}>
                      <View style={styles.formHeading}>
                        <View style={styles.formHeadingCopy}>
                          <Text style={styles.formEyebrow}>
                            {isSignUp ? "حساب جديد" : "مرحباً بعودتك"}
                          </Text>
                          <Text style={styles.formTitle}>
                            {isSignUp ? "انضم إلى WOLVEX" : "تسجيل الدخول"}
                          </Text>
                        </View>
                        <Text style={styles.formCounter}>{isSignUp ? "02" : "01"}</Text>
                      </View>

                      <Text style={styles.formSubtitle}>
                        {isSignUp
                          ? "أنشئ حسابك وابدأ بالتواصل مع مجتمعك."
                          : "أدخل بيانات حسابك للعودة إلى مساحتك."}
                      </Text>

                      <View style={styles.tabs}>
                        <Pressable
                          accessibilityRole="tab"
                          accessibilityState={{ selected: !isSignUp }}
                          onPress={() => switchMode("sign-in")}
                          style={[styles.tab, !isSignUp && styles.tabActive]}
                        >
                          <Text style={[styles.tabText, !isSignUp && styles.tabTextActive]}>
                            الدخول
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="tab"
                          accessibilityState={{ selected: isSignUp }}
                          onPress={() => switchMode("sign-up")}
                          style={[styles.tab, isSignUp && styles.tabActive]}
                        >
                          <Text style={[styles.tabText, isSignUp && styles.tabTextActive]}>
                            إنشاء حساب
                          </Text>
                        </Pressable>
                      </View>

                      <Animated.View style={{ opacity: formOpacity }}>
                        {isSignUp && (
                          <FormField
                            label="الاسم الظاهر"
                            value={displayName}
                            onChangeText={setDisplayName}
                            placeholder="اكتب اسمك"
                            textContentType="name"
                            maxLength={40}
                            focused={focusedField === "name"}
                            onFocus={() => setFocusedField("name")}
                            onBlur={() => setFocusedField(null)}
                          />
                        )}

                        <FormField
                          label="البريد الإلكتروني"
                          value={email}
                          onChangeText={setEmail}
                          placeholder="name@example.com"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          textContentType="emailAddress"
                          maxLength={254}
                          direction="ltr"
                          focused={focusedField === "email"}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => setFocusedField(null)}
                        />

                        <FormField
                          label="كلمة المرور"
                          value={password}
                          onChangeText={setPassword}
                          placeholder="أدخل كلمة المرور"
                          autoCapitalize="none"
                          textContentType={isSignUp ? "newPassword" : "password"}
                          maxLength={128}
                          direction="ltr"
                          secureTextEntry={!showPassword}
                          focused={focusedField === "password"}
                          onFocus={() => setFocusedField("password")}
                          onBlur={() => setFocusedField(null)}
                          trailing={
                            <Pressable
                              onPress={() => setShowPassword((value) => !value)}
                              accessibilityRole="button"
                              accessibilityLabel={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                              hitSlop={8}
                              style={styles.visibilityButton}
                            >
                              <Text style={styles.visibilityText}>
                                {showPassword ? "إخفاء" : "إظهار"}
                              </Text>
                            </Pressable>
                          }
                        />

                        {isSignUp && (
                          <>
                            <View style={styles.strengthMeta}>
                              <Text style={styles.strengthCaption}>قوة كلمة المرور</Text>
                              <Text style={styles.strengthLabel}>
                                {password.length === 0
                                  ? "أدخل كلمة المرور"
                                  : passwordScore === 1
                                    ? "مقبولة"
                                    : passwordScore === 2
                                      ? "قوية"
                                      : "قوية جداً"}
                              </Text>
                            </View>
                            <View style={styles.strengthTrack}>
                              {[1, 2, 3].map((level) => (
                                <View
                                  key={level}
                                  style={[
                                    styles.strengthSegment,
                                    passwordScore >= level && styles.strengthSegmentActive
                                  ]}
                                />
                              ))}
                            </View>
                            <FormField
                              label="تأكيد كلمة المرور"
                              value={confirmPassword}
                              onChangeText={setConfirmPassword}
                              placeholder="أعد كتابة كلمة المرور"
                              autoCapitalize="none"
                              textContentType="newPassword"
                              maxLength={128}
                              direction="ltr"
                              secureTextEntry={!showPassword}
                              focused={focusedField === "confirm"}
                              onFocus={() => setFocusedField("confirm")}
                              onBlur={() => setFocusedField(null)}
                              returnKeyType="done"
                            />
                            <Pressable
                              accessibilityRole="checkbox"
                              accessibilityState={{ checked: acceptedTerms }}
                              onPress={() => setAcceptedTerms((value) => !value)}
                              style={styles.termsRow}
                              hitSlop={6}
                            >
                              <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
                                {acceptedTerms ? <View style={styles.checkboxInner} /> : null}
                              </View>
                              <Text style={styles.termsText}>
                                أوافق على شروط الاستخدام وسياسة الخصوصية.
                              </Text>
                            </Pressable>
                          </>
                        )}

                        {error.length > 0 && (
                          <View style={styles.errorBanner}>
                            <View style={styles.errorMark} />
                            <Text style={styles.errorText}>{error}</Text>
                          </View>
                        )}

                        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityState={{ disabled: busy, busy }}
                            disabled={busy}
                            onPress={submit}
                            onPressIn={() => Animated.spring(buttonScale, {
                              toValue: 0.99,
                              useNativeDriver
                            }).start()}
                            onPressOut={() => Animated.spring(buttonScale, {
                              toValue: 1,
                              useNativeDriver
                            }).start()}
                            style={({ pressed }) => [
                              styles.submitButton,
                              pressed && styles.submitPressed,
                              busy && styles.submitDisabled
                            ]}
                          >
                            <LinearGradient
                              colors={["#8A1D43", "#480B24"] as const}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.submitGradient}
                            >
                              {busy ? (
                                <ActivityIndicator color="#F2D477" />
                              ) : (
                                <Text style={styles.submitText}>
                                  {isSignUp ? "إنشاء الحساب" : "متابعة إلى حسابي"}
                                </Text>
                              )}
                            </LinearGradient>
                          </Pressable>
                        </Animated.View>

                        <Text style={styles.securityNote}>
                          {isSignUp
                            ? "يمكنك إكمال إعداد ملفك الشخصي بعد إنشاء الحساب."
                            : "WOLVEX SOCIAL  ·  BAHRAIN"}
                        </Text>
                      </Animated.View>
                    </View>
                  </BlurView>

                <View style={styles.formFooter}>
                  <Text style={styles.formFooterText}>© WOLVEX SOCIAL</Text>
                  <View style={styles.footerSeparator} />
                  <Text style={styles.formFooterText}>YOUR SPACE, YOUR PEOPLE</Text>
                </View>
              </Animated.View>

              <Animated.View
                style={[
                  styles.visualColumn,
                  {
                    opacity: heroOpacity,
                    transform: [{ translateY: heroLift }]
                  }
                ]}
              >
                <View style={styles.visualEyebrow}>
                  <Text style={styles.visualEyebrowText}>A COMMUNITY THAT FEELS CLOSER</Text>
                  <View style={styles.visualEyebrowRule} />
                </View>

                <Text style={[styles.visualTitle, !isWide && styles.visualTitleCompact]}>
                  العلاقات تبدأ
                  {"\n"}
                  <Text style={styles.visualTitleAccent}>من الأشياء التي تجمعنا.</Text>
                </Text>

                <Animated.View style={[styles.visualAccent, { width: accentLineWidth }]} />

                <Text style={styles.visualDescription}>
                  مساحة خليجية تجمع الاهتمامات والأشخاص؛ شارك ما تحب، واكتشف مجتمعاً يشبهك.
                </Text>

                <View style={[styles.valuesRow, !isWide && styles.valuesRowCompact]}>
                  <View style={styles.valueItem}>
                    <Text style={styles.valueIndex}>01</Text>
                    <Text style={styles.valueLabel}>اكتشف</Text>
                  </View>
                  <View style={styles.valueDivider} />
                  <View style={styles.valueItem}>
                    <Text style={styles.valueIndex}>02</Text>
                    <Text style={styles.valueLabel}>شارك</Text>
                  </View>
                  <View style={styles.valueDivider} />
                  <View style={styles.valueItem}>
                    <Text style={styles.valueIndex}>03</Text>
                    <Text style={styles.valueLabel}>تواصل</Text>
                  </View>
                </View>

                <View style={[styles.visualBottom, !isWide && styles.visualBottomCompact]}>
                  <Text style={styles.visualBottomText}>من البحرين، إلى الخليج.</Text>
                  <View style={styles.visualBottomRule} />
                  <Text style={styles.visualBottomIndex}>WX / 001</Text>
                </View>
              </Animated.View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: luxury.background
  },
  root: {
    flex: 1,
    backgroundColor: luxury.background,
    overflow: "hidden"
  },
  keyboardRoot: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 26
  },
  ambientLight: {
    position: "absolute",
    width: 620,
    height: 280,
    borderRadius: 140,
    top: -210,
    right: "10%",
    backgroundColor: "rgba(113,17,48,0.48)"
  },
  topHairline: {
    position: "absolute",
    top: 0,
    left: 32,
    right: 32,
    height: 1,
    backgroundColor: "rgba(237,199,99,0.24)"
  },
  page: {
    width: "100%",
    maxWidth: 1220,
    alignSelf: "center"
  },
  header: {
    minHeight: 58,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 42
  },
  headerMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9
  },
  headerDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: luxury.gold
  },
  headerMetaText: {
    color: "rgba(224,188,101,0.50)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 9,
    letterSpacing: 1.7
  },
  layout: {
    width: "100%",
    alignItems: "center",
    gap: 76
  },
  layoutWide: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 640
  },
  layoutNarrow: {
    flexDirection: "column",
    gap: 38
  },
  formColumn: {
    width: "100%",
    maxWidth: 440,
    flexShrink: 0,
    gap: 20
  },
  formPanel: {
    borderRadius: radii.xlarge,
    borderWidth: 1,
    borderColor: "rgba(237,199,99,0.19)",
    backgroundColor: "rgba(9,6,10,0.94)",
    overflow: "hidden"
  },
  panelEdge: {
    position: "absolute",
    top: 0,
    left: 26,
    right: 26,
    height: 1,
    backgroundColor: "rgba(233,221,190,0.34)"
  },
  formPanelContent: {
    paddingHorizontal: 28,
    paddingTop: 29,
    paddingBottom: 25
  },
  formHeading: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12
  },
  formHeadingCopy: {
    alignItems: "flex-end",
    flex: 1
  },
  formEyebrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11,
    marginBottom: 7
  },
  formTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 25,
    lineHeight: 37,
    textAlign: "right",
    writingDirection: "rtl"
  },
  formCounter: {
    color: "rgba(237,199,99,0.60)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    paddingTop: 6
  },
  formSubtitle: {
    color: "rgba(224,188,101,0.62)",
    fontFamily: fontFamilies.arabic,
    fontSize: 11,
    lineHeight: 21,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 9,
    marginBottom: 22
  },
  tabs: {
    minHeight: 46,
    flexDirection: "row-reverse",
    padding: 3,
    borderRadius: radii.medium,
    backgroundColor: "rgba(5,7,10,0.66)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.065)",
    marginBottom: 23
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9
  },
  tabActive: {
    backgroundColor: "rgba(185,154,98,0.15)",
    borderWidth: 1,
    borderColor: "rgba(237,199,99,0.22)"
  },
  tabText: {
    color: "rgba(224,188,101,0.54)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11
  },
  tabTextActive: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicSemiBold
  },
  field: {
    marginBottom: 16
  },
  fieldLabel: {
    color: "rgba(241,211,132,0.82)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 8
  },
  inputShell: {
    minHeight: 53,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.105)",
    backgroundColor: "rgba(5,7,10,0.42)",
    paddingHorizontal: 13
  },
  inputShellFocused: {
    borderColor: "rgba(237,199,99,0.62)",
    backgroundColor: "rgba(185,154,98,0.055)"
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 51,
    color: luxury.white,
    fontSize: 12,
    paddingVertical: 0
  },
  inputLtr: {
    fontFamily: fontFamilies.latinMedium,
    writingDirection: "ltr"
  },
  inputRtl: {
    fontFamily: fontFamilies.arabic,
    writingDirection: "rtl"
  },
  visibilityButton: {
    paddingHorizontal: 6,
    paddingVertical: 8,
    marginLeft: 2
  },
  visibilityText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  strengthMeta: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: -4,
    marginBottom: 8
  },
  strengthCaption: {
    color: "rgba(224,188,101,0.53)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9
  },
  strengthLabel: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9
  },
  strengthTrack: {
    flexDirection: "row-reverse",
    gap: 5,
    marginBottom: 16
  },
  strengthSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.10)"
  },
  strengthSegmentActive: {
    backgroundColor: luxury.gold
  },
  termsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    marginTop: -1,
    marginBottom: 17
  },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(237,199,99,0.52)",
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxChecked: {
    backgroundColor: luxury.gold,
    borderColor: luxury.gold
  },
  checkboxInner: {
    width: 7,
    height: 7,
    borderRadius: 2,
    backgroundColor: "#17140F"
  },
  termsText: {
    flex: 1,
    color: "rgba(224,188,101,0.66)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "right",
    writingDirection: "rtl"
  },
  errorBanner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    paddingVertical: 10,
    paddingHorizontal: 11,
    marginBottom: 14,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "rgba(224,127,121,0.28)",
    backgroundColor: "rgba(224,127,121,0.075)"
  },
  errorMark: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.danger
  },
  errorText: {
    flex: 1,
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10,
    lineHeight: 17,
    textAlign: "right",
    writingDirection: "rtl"
  },
  submitButton: {
    borderRadius: 9,
    overflow: "hidden",
    marginTop: 3
  },
  submitPressed: {
    opacity: 0.91
  },
  submitDisabled: {
    opacity: 0.62
  },
  submitGradient: {
    minHeight: 51,
    alignItems: "center",
    justifyContent: "center"
  },
  submitText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 12
  },
  securityNote: {
    color: "rgba(224,188,101,0.39)",
    fontFamily: fontFamilies.arabic,
    fontSize: 8,
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: 13
  },
  formFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  formFooterText: {
    color: "rgba(224,188,101,0.30)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 7,
    letterSpacing: 1
  },
  footerSeparator: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(237,199,99,0.62)"
  },
  visualColumn: {
    flex: 1,
    minWidth: 0,
    maxWidth: 620,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingVertical: 20
  },
  visualColumnCompact: {
    paddingVertical: 0
  },
  visualEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 23
  },
  visualEyebrowText: {
    color: "rgba(237,199,99,0.72)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 8,
    letterSpacing: 1.6
  },
  visualEyebrowRule: {
    width: 27,
    height: 1,
    backgroundColor: luxury.gold
  },
  visualTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 48,
    lineHeight: 76,
    textAlign: "right",
    writingDirection: "rtl"
  },
  visualTitleCompact: {
    fontSize: 35,
    lineHeight: 56
  },
  visualTitleAccent: {
    color: luxury.goldBright
  },
  visualAccent: {
    height: 2,
    backgroundColor: luxury.gold,
    marginTop: 22,
    marginBottom: 19,
    alignSelf: "flex-end"
  },
  visualDescription: {
    color: "rgba(224,188,101,0.65)",
    fontFamily: fontFamilies.arabic,
    fontSize: 13,
    lineHeight: 27,
    textAlign: "right",
    writingDirection: "rtl",
    maxWidth: 470
  },
  valuesRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 22,
    marginTop: 43
  },
  valuesRowCompact: {
    marginTop: 26
  },
  valueItem: {
    alignItems: "flex-end",
    gap: 6
  },
  valueIndex: {
    color: "rgba(237,199,99,0.68)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 9,
    letterSpacing: 1.1
  },
  valueLabel: {
    color: "rgba(241,211,132,0.78)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11
  },
  valueDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.12)"
  },
  visualBottom: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 13,
    marginTop: 75
  },
  visualBottomCompact: {
    marginTop: 32
  },
  visualBottomText: {
    color: "rgba(224,188,101,0.40)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  visualBottomRule: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)"
  },
  visualBottomIndex: {
    color: "rgba(237,199,99,0.52)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 8,
    letterSpacing: 1
  }
});
