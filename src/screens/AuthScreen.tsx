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
import { BrandMark } from "../components/BrandMark";
import type { AuthMode } from "../auth/contracts";
import { fontFamilies, luxury } from "../theme";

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
  icon: string;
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
  icon,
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
        <View style={[styles.inputIcon, focused && styles.inputIconFocused]}>
          <Text style={[styles.inputIconText, focused && styles.inputIconTextFocused]}>
            {icon}
          </Text>
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="rgba(239,235,224,0.34)"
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
  const isWide = width >= 1040;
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

  const brandEntry = useRef(new Animated.Value(0)).current;
  const heroEntry = useRef(new Animated.Value(0)).current;
  const panelEntry = useRef(new Animated.Value(0)).current;
  const ambientMotion = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const formMotion = useRef(new Animated.Value(1)).current;

  const isSignUp = mode === "sign-up";

  useEffect(() => {
    const entrance = Animated.stagger(145, [
      Animated.timing(brandEntry, {
        toValue: 1,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      }),
      Animated.timing(heroEntry, {
        toValue: 1,
        duration: 760,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      }),
      Animated.timing(panelEntry, {
        toValue: 1,
        duration: 760,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      })
    ]);

    const atmosphere = Animated.loop(
      Animated.sequence([
        Animated.timing(ambientMotion, {
          toValue: 1,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(ambientMotion, {
          toValue: 0,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );

    entrance.start();
    atmosphere.start();
    return () => {
      entrance.stop();
      atmosphere.stop();
    };
  }, [ambientMotion, brandEntry, heroEntry, panelEntry]);

  useEffect(() => {
    formMotion.setValue(0);
    const transition = Animated.timing(formMotion, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });
    transition.start();
    return () => transition.stop();
  }, [isSignUp, formMotion]);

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

  const driftY = ambientMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [-18, 20]
  });
  const driftX = ambientMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [12, -18]
  });
  const formOpacity = formMotion;
  const formTranslateY = formMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0]
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.root}>
        <LinearGradient
          colors={["#050609", "#0C0F15", "#08090D"] as const}
          start={{ x: 0.04, y: 0 }}
          end={{ x: 0.94, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.ambientGold, { transform: [{ translateY: driftY }, { translateX: driftX }] }]}
        />
        <Animated.View
          pointerEvents="none"
          style={[styles.ambientWhite, { transform: [{ translateY: Animated.multiply(driftY, -1) }] }]}
        />
        <View pointerEvents="none" style={styles.topRule} />
        <View pointerEvents="none" style={styles.sideRule} />

        <KeyboardAvoidingView
          style={styles.keyboardRoot}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              !isWide && styles.scrollContentCompact
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.layout, isWide ? styles.layoutWide : styles.layoutNarrow]}>
              <View style={[styles.brandAndForm, !isWide && styles.brandAndFormCompact]}>
                <Animated.View
                  style={[
                    styles.brandHeader,
                    {
                      opacity: brandEntry,
                      transform: [{
                        translateY: brandEntry.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-14, 0]
                        })
                      }]
                    }
                  ]}
                >
                  <BrandMark light />
                  <View style={styles.regionPill}>
                    <View style={styles.liveDot} />
                    <Text style={styles.regionText}>BAHRAIN  /  GCC</Text>
                  </View>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.glassShell,
                    {
                      opacity: panelEntry,
                      transform: [{
                        translateY: panelEntry.interpolate({
                          inputRange: [0, 1],
                          outputRange: [26, 0]
                        })
                      }, {
                        scale: panelEntry.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.985, 1]
                        })
                      }]
                    }
                  ]}
                >
                  <BlurView tint="dark" intensity={46} style={styles.glassPanel}>
                    <LinearGradient
                      colors={[
                        "rgba(255,255,255,0.105)",
                        "rgba(255,255,255,0.035)",
                        "rgba(255,255,255,0.012)"
                      ] as const}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View pointerEvents="none" style={styles.panelTopShine} />
                    <View pointerEvents="none" style={styles.panelGoldGlow} />

                    <View style={styles.panelContent}>
                      <View style={styles.panelHeadingRow}>
                        <View>
                          <Text style={styles.panelEyebrow}>
                            {isSignUp ? "مساحة جديدة · بداية جديدة" : "مرحباً بعودتك"}
                          </Text>
                          <Text style={styles.panelTitle}>
                            {isSignUp ? "أنشئ حسابك." : "سجّل دخولك."}
                          </Text>
                        </View>
                        <View style={styles.panelIndex}>
                          <Text style={styles.panelIndexText}>{isSignUp ? "02" : "01"}</Text>
                        </View>
                      </View>

                      <Text style={styles.panelSubtitle}>
                        {isSignUp
                          ? "ابدأ ببناء حضورك، واكتشف المجتمعات التي تشاركك اهتماماتك."
                          : "كل ما يهمك في مجتمعك، أصبح على بُعد خطوة واحدة."}
                      </Text>

                      <View style={styles.tabsTrack}>
                        <Pressable
                          accessibilityRole="tab"
                          accessibilityState={{ selected: !isSignUp }}
                          onPress={() => switchMode("sign-in")}
                          style={[styles.tab, !isSignUp && styles.tabActive]}
                        >
                          <Text style={[styles.tabText, !isSignUp && styles.tabTextActive]}>
                            تسجيل الدخول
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

                      <Animated.View
                        style={{
                          opacity: formOpacity,
                          transform: [{ translateY: formTranslateY }]
                        }}
                      >
                        {isSignUp && (
                          <FormField
                            label="الاسم الظاهر"
                            value={displayName}
                            onChangeText={setDisplayName}
                            placeholder="الاسم الذي سيعرفك به الآخرون"
                            icon="✦"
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
                          icon="@"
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
                          icon="••"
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
                                  ? "بانتظار الإدخال"
                                  : passwordScore === 1
                                    ? "جيدة"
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
                              icon="✓"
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
                                {acceptedTerms && <Text style={styles.checkboxTick}>✓</Text>}
                              </View>
                              <Text style={styles.termsText}>
                                أوافق على شروط الاستخدام وسياسة الخصوصية.
                              </Text>
                            </Pressable>
                          </>
                        )}

                        {error.length > 0 && (
                          <View style={styles.errorBanner}>
                            <Text style={styles.errorIcon}>!</Text>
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
                              toValue: 0.985,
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
                              colors={[luxury.goldPale, luxury.goldBright, luxury.gold, luxury.goldDeep] as const}
                              locations={[0, 0.26, 0.72, 1]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.submitGradient}
                            >
                              <View style={styles.submitShine} />
                              {busy ? (
                                <ActivityIndicator color={luxury.background} />
                              ) : (
                                <>
                                  <Text style={styles.submitText}>
                                    {isSignUp ? "إنشاء حسابك الآن" : "الدخول إلى حسابك"}
                                  </Text>
                                  <Text style={styles.submitArrow}>↗</Text>
                                </>
                              )}
                            </LinearGradient>
                          </Pressable>
                        </Animated.View>

                        <Text style={styles.securityNote}>
                          {isSignUp
                            ? "إنشاء الحساب مباشر في هذه المرحلة."
                            : "WOLVEX SOCIAL  ·  مساحة أقرب لما يهمك"}
                        </Text>
                      </Animated.View>
                    </View>
                  </BlurView>
                </Animated.View>

                <View style={styles.authFooter}>
                  <Text style={styles.authFooterText}>© WOLVEX SOCIAL</Text>
                  <View style={styles.footerDot} />
                  <Text style={styles.authFooterText}>BUILT FOR THE GCC</Text>
                </View>
              </View>

              <View style={[styles.visualColumn, !isWide && styles.visualColumnCompact]}>
                <Animated.View
                  style={[
                    styles.visualCopy,
                    {
                      opacity: heroEntry,
                      transform: [{
                        translateY: heroEntry.interpolate({
                          inputRange: [0, 1],
                          outputRange: [18, 0]
                        })
                      }]
                    }
                  ]}
                >
                  <View style={styles.visualEyebrow}>
                    <View style={styles.visualEyebrowLine} />
                    <Text style={styles.visualEyebrowText}>A SOCIAL SPACE, REIMAGINED</Text>
                  </View>
                  <Text style={[styles.visualTitle, !isWide && styles.visualTitleCompact]}>
                    مساحة تجمع
                    {"\n"}
                    <Text style={styles.visualTitleGold}>ما يهمّك.</Text>
                  </Text>
                  <Text style={styles.visualDescription}>
                    اكتشف مجتمعات جديدة، شارك اهتماماتك، واصنع علاقات تبدأ من الأشياء التي تجمعنا.
                  </Text>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.visualStage,
                    {
                      opacity: heroEntry,
                      transform: [{
                        translateY: heroEntry.interpolate({
                          inputRange: [0, 1],
                          outputRange: [24, 0]
                        })
                      }]
                    }
                  ]}
                >
                  <View pointerEvents="none" style={styles.stageHalo} />
                  <View pointerEvents="none" style={styles.stageOrbit} />
                  <View style={styles.stageFrame}>
                    <View style={styles.stageTopRow}>
                      <Text style={styles.stageSerial}>WX  /  001</Text>
                      <View style={styles.stageStatus}>
                        <View style={styles.stageStatusDot} />
                        <Text style={styles.stageStatusText}>CONNECTED</Text>
                      </View>
                    </View>
                    <View style={styles.stageMonogramArea}>
                      <Text style={styles.stageMonogram}>W</Text>
                      <View style={styles.stageMonogramRule} />
                      <Text style={styles.stageMonogramCaption}>WOLVEX SOCIAL</Text>
                    </View>
                    <View style={styles.stageBottomRow}>
                      <View>
                        <Text style={styles.stageBottomKicker}>YOUR PLACE</Text>
                        <Text style={styles.stageBottomValue}>Starts here.</Text>
                      </View>
                      <View style={styles.stageSpark}>
                        <Text style={styles.stageSparkText}>✦</Text>
                      </View>
                    </View>
                  </View>

                  <BlurView tint="dark" intensity={38} style={styles.floatCard}>
                    <View style={styles.floatIcon}>
                      <Text style={styles.floatIconText}>✦</Text>
                    </View>
                    <View style={styles.floatCopy}>
                      <Text style={styles.floatLabel}>FROM BAHRAIN</Text>
                      <Text style={styles.floatValue}>To the whole GCC</Text>
                    </View>
                    <View style={styles.floatAccent} />
                  </BlurView>
                </Animated.View>

                <View style={styles.visualFooter}>
                  <View style={styles.visualFooterItem}>
                    <Text style={styles.visualFooterNumber}>01</Text>
                    <Text style={styles.visualFooterLabel}>مجتمعات</Text>
                  </View>
                  <View style={styles.visualFooterDivider} />
                  <View style={styles.visualFooterItem}>
                    <Text style={styles.visualFooterNumber}>02</Text>
                    <Text style={styles.visualFooterLabel}>اهتمامات</Text>
                  </View>
                  <View style={styles.visualFooterDivider} />
                  <View style={styles.visualFooterItem}>
                    <Text style={styles.visualFooterNumber}>03</Text>
                    <Text style={styles.visualFooterLabel}>علاقات</Text>
                  </View>
                </View>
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
    paddingHorizontal: 34,
    paddingVertical: 30
  },
  scrollContentCompact: {
    paddingHorizontal: 18,
    paddingVertical: 18
  },
  topRule: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 1,
    backgroundColor: "rgba(242,221,169,0.25)"
  },
  sideRule: {
    position: "absolute",
    top: "13%",
    bottom: "13%",
    left: 28,
    width: 1,
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  ambientGold: {
    position: "absolute",
    width: 560,
    height: 560,
    borderRadius: 280,
    backgroundColor: "rgba(181,133,62,0.13)",
    top: -240,
    right: -190
  },
  ambientWhite: {
    position: "absolute",
    width: 390,
    height: 390,
    borderRadius: 195,
    backgroundColor: "rgba(245,239,224,0.045)",
    bottom: -210,
    left: -150
  },
  layout: {
    width: "100%",
    maxWidth: 1320,
    alignItems: "center",
    gap: 66
  },
  layoutWide: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 740
  },
  layoutNarrow: {
    flexDirection: "column-reverse",
    gap: 28
  },
  brandAndForm: {
    width: "100%",
    maxWidth: 510,
    gap: 24,
    flexShrink: 0
  },
  brandAndFormCompact: {
    maxWidth: 560,
    gap: 16
  },
  brandHeader: {
    minHeight: 56,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between"
  },
  regionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.20)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.9,
    shadowRadius: 7
  },
  regionText: {
    color: "rgba(242,221,169,0.78)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 1.5
  },
  glassShell: {
    borderRadius: 28,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 26 },
    shadowOpacity: 0.48,
    shadowRadius: 38,
    elevation: 18
  },
  glassPanel: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.23)",
    backgroundColor: "rgba(13,15,20,0.90)",
    overflow: "hidden"
  },
  panelTopShine: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(255,247,226,0.38)"
  },
  panelGoldGlow: {
    position: "absolute",
    top: -130,
    right: -100,
    width: 260,
    height: 220,
    borderRadius: 150,
    backgroundColor: "rgba(201,164,95,0.055)"
  },
  panelContent: {
    paddingHorizontal: 34,
    paddingVertical: 32
  },
  panelHeadingRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  panelEyebrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 12,
    marginBottom: 8,
    textAlign: "right",
    writingDirection: "rtl"
  },
  panelTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 31,
    lineHeight: 44,
    textAlign: "right",
    writingDirection: "rtl"
  },
  panelIndex: {
    width: 47,
    height: 47,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.25)",
    backgroundColor: "rgba(201,164,95,0.09)",
    alignItems: "center",
    justifyContent: "center"
  },
  panelIndexText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 13,
    letterSpacing: 1
  },
  panelSubtitle: {
    color: "rgba(231,226,215,0.70)",
    fontFamily: fontFamilies.arabic,
    fontSize: 12,
    lineHeight: 23,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 10,
    marginBottom: 24
  },
  tabsTrack: {
    minHeight: 53,
    flexDirection: "row",
    borderRadius: 16,
    padding: 4,
    marginBottom: 22,
    backgroundColor: "rgba(0,0,0,0.30)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.065)"
  },
  tab: {
    flex: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8
  },
  tabActive: {
    backgroundColor: "rgba(201,164,95,0.16)",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.18)"
  },
  tabText: {
    color: "rgba(231,226,215,0.58)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 12
  },
  tabTextActive: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicBold
  },
  field: {
    marginBottom: 15
  },
  fieldLabel: {
    color: "rgba(248,247,242,0.86)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 8
  },
  inputShell: {
    minHeight: 57,
    flexDirection: "row-reverse",
    alignItems: "center",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(0,0,0,0.27)",
    paddingHorizontal: 10
  },
  inputShellFocused: {
    borderColor: "rgba(242,221,169,0.58)",
    backgroundColor: "rgba(201,164,95,0.055)",
    shadowColor: luxury.gold,
    shadowOpacity: 0.13,
    shadowRadius: 10,
    elevation: 2
  },
  inputIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.045)"
  },
  inputIconFocused: {
    backgroundColor: "rgba(201,164,95,0.15)",
    borderColor: "rgba(242,221,169,0.20)"
  },
  inputIconText: {
    color: "rgba(242,221,169,0.72)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 12,
    fontWeight: "800"
  },
  inputIconTextFocused: {
    color: luxury.goldPale
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 54,
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: luxury.white,
    fontSize: 13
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
    paddingHorizontal: 8,
    paddingVertical: 8
  },
  visibilityText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 10
  },
  strengthMeta: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: -3,
    marginBottom: 8
  },
  strengthCaption: {
    color: "rgba(231,226,215,0.58)",
    fontFamily: fontFamilies.arabic,
    fontSize: 10
  },
  strengthLabel: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 10
  },
  strengthTrack: {
    flexDirection: "row-reverse",
    gap: 6,
    marginBottom: 18
  },
  strengthSegment: {
    flex: 1,
    height: 4,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.10)"
  },
  strengthSegmentActive: {
    backgroundColor: luxury.gold
  },
  termsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginTop: 2,
    marginBottom: 17
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.38)",
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxChecked: {
    backgroundColor: luxury.gold,
    borderColor: luxury.gold
  },
  checkboxTick: {
    color: luxury.background,
    fontFamily: fontFamilies.latinBold,
    fontSize: 12
  },
  termsText: {
    flex: 1,
    color: "rgba(231,226,215,0.70)",
    fontFamily: fontFamilies.arabic,
    fontSize: 10,
    textAlign: "right",
    writingDirection: "rtl"
  },
  errorBanner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    padding: 11,
    marginBottom: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(240,138,134,0.28)",
    backgroundColor: "rgba(240,138,134,0.09)"
  },
  errorIcon: {
    color: luxury.danger,
    fontFamily: fontFamilies.latinBold,
    fontSize: 13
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
  submitButton: {
    marginTop: 3,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: luxury.gold,
    shadowOpacity: 0.27,
    shadowRadius: 17,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8
  },
  submitPressed: {
    opacity: 0.94
  },
  submitDisabled: {
    opacity: 0.68
  },
  submitGradient: {
    minHeight: 58,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 13
  },
  submitShine: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 24,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.82)"
  },
  submitText: {
    color: "#21190D",
    fontFamily: fontFamilies.arabicBold,
    fontSize: 13
  },
  submitArrow: {
    color: "#32230E",
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 17
  },
  securityNote: {
    color: "rgba(231,226,215,0.42)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: 14
  },
  authFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  authFooterText: {
    color: "rgba(231,226,215,0.32)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1.3
  },
  footerDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(242,221,169,0.56)"
  },
  visualColumn: {
    flex: 1,
    width: "100%",
    maxWidth: 620,
    justifyContent: "center",
    paddingTop: 20,
    paddingBottom: 20
  },
  visualColumnCompact: {
    maxWidth: 600,
    paddingTop: 8,
    paddingBottom: 0
  },
  visualCopy: {
    alignItems: "flex-end",
    marginBottom: 28
  },
  visualEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 17
  },
  visualEyebrowLine: {
    width: 28,
    height: 1,
    backgroundColor: luxury.gold
  },
  visualEyebrowText: {
    color: "rgba(242,221,169,0.72)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 1.7
  },
  visualTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 48,
    lineHeight: 72,
    textAlign: "right",
    writingDirection: "rtl",
    letterSpacing: -0.5
  },
  visualTitleCompact: {
    fontSize: 34,
    lineHeight: 52
  },
  visualTitleGold: {
    color: luxury.goldBright
  },
  visualDescription: {
    color: "rgba(231,226,215,0.65)",
    fontFamily: fontFamilies.arabic,
    fontSize: 13,
    lineHeight: 26,
    textAlign: "right",
    writingDirection: "rtl",
    maxWidth: 470,
    marginTop: 8
  },
  visualStage: {
    width: "100%",
    maxWidth: 490,
    height: 310,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center"
  },
  stageHalo: {
    position: "absolute",
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: "rgba(201,164,95,0.09)",
    shadowColor: luxury.gold,
    shadowOpacity: 0.35,
    shadowRadius: 55
  },
  stageOrbit: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.17)",
    borderStyle: "dashed"
  },
  stageFrame: {
    width: "76%",
    maxWidth: 330,
    height: 255,
    borderRadius: 24,
    padding: 22,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.28)",
    backgroundColor: "rgba(255,255,255,0.045)",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOpacity: 0.42,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 20 },
    elevation: 10
  },
  stageTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  stageSerial: {
    color: "rgba(242,221,169,0.70)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 1.3
  },
  stageStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  stageStatusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: luxury.goldBright
  },
  stageStatusText: {
    color: "rgba(248,247,242,0.48)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1
  },
  stageMonogramArea: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: -8
  },
  stageMonogram: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 118,
    lineHeight: 132,
    letterSpacing: -12,
    textShadowColor: "rgba(242,221,169,0.35)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 23
  },
  stageMonogramRule: {
    width: 72,
    height: 1,
    backgroundColor: "rgba(242,221,169,0.55)",
    marginTop: -2,
    marginBottom: 9
  },
  stageMonogramCaption: {
    color: "rgba(248,247,242,0.56)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 3
  },
  stageBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end"
  },
  stageBottomKicker: {
    color: "rgba(242,221,169,0.60)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1.6
  },
  stageBottomValue: {
    color: luxury.white,
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 15,
    marginTop: 3
  },
  stageSpark: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.28)",
    backgroundColor: "rgba(201,164,95,0.10)"
  },
  stageSparkText: {
    color: luxury.goldBright,
    fontSize: 16
  },
  floatCard: {
    position: "absolute",
    bottom: 2,
    right: "2%",
    minWidth: 205,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.23)",
    backgroundColor: "rgba(18,21,28,0.90)",
    overflow: "hidden"
  },
  floatIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(201,164,95,0.15)"
  },
  floatIconText: {
    color: luxury.goldBright,
    fontSize: 16
  },
  floatCopy: {
    gap: 2
  },
  floatLabel: {
    color: "rgba(242,221,169,0.63)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1.1
  },
  floatValue: {
    color: luxury.white,
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 11
  },
  floatAccent: {
    position: "absolute",
    right: 0,
    top: 10,
    bottom: 10,
    width: 2,
    backgroundColor: luxury.gold
  },
  visualFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 20,
    marginTop: 14,
    alignSelf: "flex-end"
  },
  visualFooterItem: {
    alignItems: "flex-end",
    gap: 3
  },
  visualFooterNumber: {
    color: "rgba(242,221,169,0.74)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    letterSpacing: 1
  },
  visualFooterLabel: {
    color: "rgba(231,226,215,0.55)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9
  },
  visualFooterDivider: {
    width: 1,
    height: 27,
    backgroundColor: "rgba(255,255,255,0.11)"
  }
});
