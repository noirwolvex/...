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
  icon: string;
  keyboardType?: "default" | "email-address";
  textContentType?: "name" | "emailAddress" | "password" | "newPassword";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  maxLength?: number;
  focused?: boolean;
  textAlign?: "left" | "right";
  onFocus?: () => void;
  onBlur?: () => void;
  onSubmitEditing?: () => void;
};

function AuthField({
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
  textAlign = "right",
  onFocus,
  onBlur,
  onSubmitEditing
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputShell, focused && styles.inputShellFocused]}>
        <View style={[styles.fieldIcon, focused && styles.fieldIconFocused]}>
          <Text style={[styles.fieldIconText, focused && styles.fieldIconTextFocused]}>
            {icon}
          </Text>
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A0AAB7"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          textContentType={textContentType}
          maxLength={maxLength}
          selectionColor={colors.red}
          style={[styles.input, { textAlign, writingDirection: textAlign === "left" ? "ltr" : "rtl" }]}
          textAlignVertical="center"
          returnKeyType={onSubmitEditing ? "done" : "next"}
          onSubmitEditing={onSubmitEditing}
          onFocus={onFocus}
          onBlur={onBlur}
          blurOnSubmit={Boolean(onSubmitEditing)}
        />
      </View>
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
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [tabWidth, setTabWidth] = useState(0);

  const brandEntry = useRef(new Animated.Value(0)).current;
  const heroEntry = useRef(new Animated.Value(0)).current;
  const cardEntry = useRef(new Animated.Value(0)).current;
  const ambientMotion = useRef(new Animated.Value(0)).current;
  const tabProgress = useRef(new Animated.Value(0)).current;
  const formTransition = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const isSignUp = mode === "sign-up";
  const tabItemWidth = Math.max(0, (tabWidth - 12) / 2);

  useEffect(() => {
    const entrance = Animated.stagger(115, [
      Animated.timing(brandEntry, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(heroEntry, {
        toValue: 1,
        duration: 720,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(cardEntry, {
        toValue: 1,
        duration: 760,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      })
    ]);

    const ambient = Animated.loop(
      Animated.sequence([
        Animated.timing(ambientMotion, {
          toValue: 1,
          duration: 6800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        }),
        Animated.timing(ambientMotion, {
          toValue: 0,
          duration: 6800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true
        })
      ])
    );

    entrance.start();
    ambient.start();
    return () => {
      entrance.stop();
      ambient.stop();
    };
  }, [ambientMotion, brandEntry, cardEntry, heroEntry]);

  useEffect(() => {
    const animation = Animated.spring(tabProgress, {
      toValue: isSignUp ? 1 : 0,
      damping: 19,
      stiffness: 190,
      mass: 0.8,
      useNativeDriver: true
    });
    animation.start();
    return () => animation.stop();
  }, [isSignUp, tabProgress]);

  useEffect(() => {
    formTransition.setValue(0);
    const animation = Animated.timing(formTransition, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    });
    animation.start();
    return () => animation.stop();
  }, [isSignUp, formTransition]);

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
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail)) {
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

  const brandOpacity = brandEntry;
  const heroOpacity = heroEntry;
  const cardOpacity = cardEntry;
  const ambientTranslate = ambientMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 24]
  });
  const tabTranslate = tabProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, tabItemWidth + 4]
  });
  const formOpacity = formTransition;
  const formTranslate = formTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0]
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <LinearGradient
        colors={["#F9FBFD", "#F1F6FA", "#F8F7F5"] as const}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        pointerEvents="none"
        style={[
          styles.ambientBlue,
          { transform: [{ translateY: ambientTranslate }, { translateX: ambientTranslate }] }
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ambientRed,
          { transform: [{ translateY: Animated.multiply(ambientTranslate, -1) }] }
        ]}
      />
      <View pointerEvents="none" style={styles.ambientGold} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <Animated.View
              style={[
                styles.header,
                {
                  opacity: brandOpacity,
                  transform: [{
                    translateY: brandEntry.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-14, 0]
                    })
                  }]
                }
              ]}
            >
              <BrandMark />
              <View style={styles.regionBadge}>
                <View style={styles.regionDot} />
                <Text style={styles.regionText}>BAHRAIN  ·  GCC</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.hero,
                {
                  opacity: heroOpacity,
                  transform: [{
                    translateY: heroEntry.interpolate({
                      inputRange: [0, 1],
                      outputRange: [18, 0]
                    })
                  }]
                }
              ]}
            >
              <View style={styles.eyebrowRow}>
                <View style={styles.eyebrowLine} />
                <Text style={styles.eyebrow}>YOUR SPACE. YOUR PEOPLE.</Text>
              </View>
              <Text style={styles.heroTitle}>
                {isSignUp ? "ابدأ حضورك." : "أهلاً بعودتك."}
              </Text>
              <Text style={styles.heroSubtitle}>
                {isSignUp
                  ? "أنشئ حسابك واكتشف مساحة تجمع اهتماماتك ومجتمعاتك."
                  : "تابع مجتمعاتك، وواصل من حيث توقفت."}
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.cardWrap,
                {
                  opacity: cardOpacity,
                  transform: [{
                    translateY: cardEntry.interpolate({
                      inputRange: [0, 1],
                      outputRange: [26, 0]
                    })
                  }, {
                    scale: cardEntry.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.975, 1]
                    })
                  }]
                }
              ]}
            >
              <View style={styles.cardAccent} />
              <View style={styles.card}>
                <View style={styles.cardHeading}>
                  <View>
                    <Text style={styles.cardKicker}>
                      {isSignUp ? "انضم إلى المجتمع" : "مساحتك بانتظارك"}
                    </Text>
                    <Text style={styles.cardTitle}>
                      {isSignUp ? "إنشاء حساب" : "تسجيل الدخول"}
                    </Text>
                  </View>
                  <View style={styles.cardIndex}>
                    <Text style={styles.cardIndexText}>{isSignUp ? "01" : "02"}</Text>
                  </View>
                </View>

                <View
                  style={styles.tabsTrack}
                  onLayout={(event) => setTabWidth(event.nativeEvent.layout.width)}
                >
                  {tabItemWidth > 0 && (
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.tabIndicator,
                        {
                          width: tabItemWidth,
                          transform: [{ translateX: tabTranslate }]
                        }
                      ]}
                    />
                  )}
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: !isSignUp }}
                    onPress={() => switchMode("sign-in")}
                    style={styles.tab}
                  >
                    <Text style={[styles.tabText, !isSignUp && styles.tabTextActive]}>
                      دخول
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isSignUp }}
                    onPress={() => switchMode("sign-up")}
                    style={styles.tab}
                  >
                    <Text style={[styles.tabText, isSignUp && styles.tabTextActive]}>
                      حساب جديد
                    </Text>
                  </Pressable>
                </View>

                <Animated.View
                  style={{
                    opacity: formOpacity,
                    transform: [{ translateY: formTranslate }]
                  }}
                >
                  {isSignUp && (
                    <View style={styles.formIntro}>
                      <View style={styles.formIntroIcon}>
                        <Text style={styles.formIntroIconText}>✦</Text>
                      </View>
                      <Text style={styles.formIntroText}>
                        ابدأ ببياناتك الأساسية، وأكمل إعداد ملفك بعد الدخول.
                      </Text>
                    </View>
                  )}

                  {isSignUp && (
                    <AuthField
                      label="الاسم الظاهر"
                      value={displayName}
                      onChangeText={setDisplayName}
                      placeholder="الاسم الذي سيظهر للآخرين"
                      icon="✦"
                      textContentType="name"
                      maxLength={40}
                      focused={focusedField === "name"}
                      onFocus={() => setFocusedField("name")}
                      onBlur={() => setFocusedField(null)}
                    />
                  )}

                  <AuthField
                    label="البريد الإلكتروني"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="name@example.com"
                    icon="@"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    textContentType="emailAddress"
                    maxLength={254}
                    textAlign="left"
                    focused={focusedField === "email"}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                  />

                  <View style={styles.field}>
                    <View style={styles.labelRow}>
                      <Text style={styles.fieldLabel}>كلمة المرور</Text>
                      {isSignUp && (
                        <Text style={styles.fieldHint}>8 أحرف على الأقل</Text>
                      )}
                    </View>
                    <View style={[
                      styles.inputShell,
                      focusedField === "password" && styles.inputShellFocused
                    ]}>
                      <View style={[
                        styles.fieldIcon,
                        focusedField === "password" && styles.fieldIconFocused
                      ]}>
                        <Text style={[
                          styles.fieldIconText,
                          focusedField === "password" && styles.fieldIconTextFocused
                        ]}>••</Text>
                      </View>
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="أدخل كلمة المرور"
                        placeholderTextColor="#A0AAB7"
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        textContentType={isSignUp ? "newPassword" : "password"}
                        maxLength={128}
                        selectionColor={colors.red}
                        style={[styles.input, styles.passwordInput]}
                        textAlign="left"
                        writingDirection="ltr"
                        textAlignVertical="center"
                        returnKeyType={isSignUp ? "next" : "done"}
                        onFocus={() => setFocusedField("password")}
                        onBlur={() => setFocusedField(null)}
                      />
                      <Pressable
                        onPress={() => setShowPassword((value) => !value)}
                        accessibilityRole="button"
                        accessibilityLabel={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                        hitSlop={8}
                        style={styles.visibilityButton}
                      >
                        <Text style={styles.showPassword}>
                          {showPassword ? "إخفاء" : "إظهار"}
                        </Text>
                      </Pressable>
                    </View>
                    {isSignUp && (
                      <View style={styles.passwordStrength}>
                        <View style={styles.strengthBars}>
                          {[1, 2, 3].map((level) => (
                            <View
                              key={level}
                              style={[
                                styles.strengthBar,
                                passwordScore >= level && (
                                  level === 1 ? styles.strengthLow :
                                  level === 2 ? styles.strengthMedium :
                                  styles.strengthHigh
                                )
                              ]}
                            />
                          ))}
                        </View>
                        <Text style={styles.strengthText}>
                          {password.length === 0
                            ? "اختر كلمة مرور يصعب تخمينها"
                            : passwordScore === 1
                              ? "مقبولة — أضف مزيداً من التنوع"
                              : passwordScore === 2
                                ? "جيدة"
                                : "قوية"}
                        </Text>
                      </View>
                    )}
                  </View>

                  {isSignUp && (
                    <>
                      <AuthField
                        label="تأكيد كلمة المرور"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="أعد كتابة كلمة المرور"
                        icon="✓"
                        textContentType="newPassword"
                        autoCapitalize="none"
                        maxLength={128}
                        textAlign="left"
                        focused={focusedField === "confirm"}
                        onFocus={() => setFocusedField("confirm")}
                        onBlur={() => setFocusedField(null)}
                        onSubmitEditing={submit}
                      />
                      <Pressable
                        onPress={() => setAcceptedTerms((value) => !value)}
                        style={styles.termsRow}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: acceptedTerms }}
                      >
                        <View style={[
                          styles.checkbox,
                          acceptedTerms && styles.checkboxChecked
                        ]}>
                          {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                        <Text style={styles.termsText}>
                          أوافق على شروط الاستخدام وسياسة الخصوصية.
                        </Text>
                      </Pressable>
                      <View style={styles.emailNote}>
                        <View style={styles.emailNoteDot} />
                        <Text style={styles.emailNoteText}>
                          لا تحتاج إلى رمز تحقق بالبريد في هذه المرحلة.
                        </Text>
                      </View>
                    </>
                  )}

                  {!isSignUp && (
                    <View style={styles.loginHintRow}>
                      <View style={styles.loginHintMark} />
                      <Text style={styles.loginHintText}>
                        استخدم البريد وكلمة المرور المرتبطين بحسابك.
                      </Text>
                    </View>
                  )}

                  {error.length > 0 && (
                    <View style={styles.errorBox} accessibilityRole="alert">
                      <View style={styles.errorMark}>
                        <Text style={styles.errorMarkText}>!</Text>
                      </View>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                    <Pressable
                      onPress={submit}
                      disabled={busy}
                      onPressIn={() => {
                        Animated.spring(buttonScale, {
                          toValue: 0.985,
                          useNativeDriver: true
                        }).start();
                      }}
                      onPressOut={() => {
                        Animated.spring(buttonScale, {
                          toValue: 1,
                          useNativeDriver: true
                        }).start();
                      }}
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
                          <View style={styles.loadingRow}>
                            <ActivityIndicator color="#FFFFFF" size="small" />
                            <Text style={styles.submitText}>جارٍ إتمام العملية...</Text>
                          </View>
                        ) : (
                          <>
                            <Text style={styles.submitText}>
                              {isSignUp ? "إنشاء حسابك الآن" : "الدخول إلى حسابك"}
                            </Text>
                            <Text style={styles.submitArrow}>←</Text>
                          </>
                        )}
                      </LinearGradient>
                    </Pressable>
                  </Animated.View>
                </Animated.View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchHint}>
                    {isSignUp ? "لديك حساب بالفعل؟" : "عضو جديد؟"}
                  </Text>
                  <Pressable
                    onPress={() => switchMode(isSignUp ? "sign-in" : "sign-up")}
                    disabled={busy}
                    hitSlop={8}
                  >
                    <Text style={styles.switchAction}>
                      {isSignUp ? "سجّل دخولك" : "أنشئ حساباً"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.footer,
                {
                  opacity: heroOpacity,
                  transform: [{ translateY: Animated.multiply(heroEntry.interpolate({
                    inputRange: [0, 1],
                    outputRange: [8, 0]
                  }), -1) }]
                }
              ]}
            >
              <View style={styles.footerRule} />
              <Text style={styles.footerText}>مساحة واحدة. فرص أكثر. مجتمع أقرب.</Text>
              <View style={styles.footerRule} />
            </Animated.View>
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
    paddingBottom: 26
  },
  content: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    flexGrow: 1,
    justifyContent: "center"
  },
  ambientBlue: {
    position: "absolute",
    top: 120,
    right: -130,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(120,182,215,0.13)"
  },
  ambientRed: {
    position: "absolute",
    bottom: 80,
    left: -135,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(201,85,96,0.075)"
  },
  ambientGold: {
    position: "absolute",
    top: "43%",
    left: "45%",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(200,169,107,0.055)"
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 34
  },
  regionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.07)",
    backgroundColor: "rgba(255,255,255,0.58)"
  },
  regionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold
  },
  regionText: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.3
  },
  hero: {
    alignItems: "flex-end",
    marginBottom: 22
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 12
  },
  eyebrowLine: {
    width: 24,
    height: 2,
    borderRadius: 2,
    backgroundColor: colors.gold
  },
  eyebrow: {
    color: colors.redDeep,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.7
  },
  heroTitle: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: "900",
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 42,
    marginBottom: 5
  },
  heroSubtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 21,
    textAlign: "right",
    writingDirection: "rtl",
    maxWidth: 330
  },
  cardWrap: {
    position: "relative",
    borderRadius: radii.large,
    shadowColor: "#172337",
    shadowOpacity: 0.12,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 16 },
    elevation: 5
  },
  cardAccent: {
    position: "absolute",
    top: 0,
    left: 26,
    right: 26,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: colors.gold,
    zIndex: 2
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.97)",
    borderRadius: radii.large,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.06)",
    gap: 17,
    overflow: "hidden"
  },
  cardHeading: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center"
  },
  cardKicker: {
    color: colors.redDeep,
    fontSize: 10,
    fontWeight: "800",
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 5
  },
  cardTitle: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: "900",
    textAlign: "right",
    writingDirection: "rtl"
  },
  cardIndex: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#F5F8FA",
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center"
  },
  cardIndexText: {
    color: colors.inkSoft,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1
  },
  tabsTrack: {
    flexDirection: "row",
    position: "relative",
    height: 48,
    padding: 4,
    gap: 4,
    borderRadius: 15,
    backgroundColor: "#F1F4F7"
  },
  tabIndicator: {
    position: "absolute",
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.045)",
    shadowColor: "#253347",
    shadowOpacity: 0.08,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1
  },
  tab: {
    flex: 1,
    zIndex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11
  },
  tabText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "800",
    writingDirection: "rtl"
  },
  tabTextActive: {
    color: colors.ink
  },
  formIntro: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    padding: 11,
    borderRadius: 13,
    backgroundColor: "#F7F9FB",
    borderWidth: 1,
    borderColor: "#EFF2F5",
    marginBottom: 2
  },
  formIntroIcon: {
    width: 25,
    height: 25,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.goldSoft
  },
  formIntroIconText: {
    color: colors.redDeep,
    fontSize: 13,
    fontWeight: "900"
  },
  formIntroText: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 17,
    textAlign: "right",
    writingDirection: "rtl"
  },
  field: {
    gap: 8,
    marginBottom: 14
  },
  labelRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between"
  },
  fieldLabel: {
    color: colors.inkSoft,
    fontSize: 11,
    fontWeight: "800",
    textAlign: "right",
    writingDirection: "rtl"
  },
  fieldHint: {
    color: "#98A2AF",
    fontSize: 9,
    fontWeight: "600"
  },
  inputShell: {
    flexDirection: "row-reverse",
    alignItems: "center",
    minHeight: 54,
    paddingHorizontal: 10,
    backgroundColor: "#FBFCFD",
    borderColor: "#E4E9EF",
    borderWidth: 1,
    borderRadius: 14
  },
  inputShellFocused: {
    borderColor: colors.babyBlueDeep,
    backgroundColor: "#FFFFFF",
    shadowColor: colors.babyBlueDeep,
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  fieldIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#F0F3F6",
    alignItems: "center",
    justifyContent: "center"
  },
  fieldIconFocused: {
    backgroundColor: "rgba(184,217,236,0.35)"
  },
  fieldIconText: {
    color: "#8995A4",
    fontSize: 12,
    fontWeight: "900"
  },
  fieldIconTextFocused: {
    color: colors.ink
  },
  input: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: colors.ink,
    fontSize: 13
  },
  passwordInput: {
    paddingLeft: 8
  },
  visibilityButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 5
  },
  showPassword: {
    color: colors.redDeep,
    fontSize: 10,
    fontWeight: "900"
  },
  passwordStrength: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 1
  },
  strengthBars: {
    flexDirection: "row",
    gap: 4
  },
  strengthBar: {
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#E7EBF0"
  },
  strengthLow: {
    backgroundColor: colors.red
  },
  strengthMedium: {
    backgroundColor: colors.gold
  },
  strengthHigh: {
    backgroundColor: colors.success
  },
  strengthText: {
    color: colors.muted,
    fontSize: 9,
    writingDirection: "rtl"
  },
  termsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginTop: -2,
    marginBottom: 12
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
    fontWeight: "900",
    lineHeight: 15
  },
  termsText: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    textAlign: "right",
    writingDirection: "rtl"
  },
  emailNote: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 7,
    marginBottom: 11,
    paddingHorizontal: 2
  },
  emailNoteDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold
  },
  emailNoteText: {
    color: "#8D98A6",
    fontSize: 9,
    writingDirection: "rtl"
  },
  loginHintRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginBottom: 14
  },
  loginHintMark: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.babyBlueDeep
  },
  loginHintText: {
    color: colors.muted,
    fontSize: 9,
    writingDirection: "rtl"
  },
  errorBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#FFF4F4",
    borderWidth: 1,
    borderColor: "#F3DADD",
    borderRadius: 12,
    padding: 11,
    marginBottom: 12
  },
  errorMark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#F7DDE0",
    alignItems: "center",
    justifyContent: "center"
  },
  errorMarkText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: "900"
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 10,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 17
  },
  submitButton: {
    borderRadius: 15,
    overflow: "hidden",
    marginTop: 3
  },
  submitPressed: {
    opacity: 0.92
  },
  submitDisabled: {
    opacity: 0.72
  },
  submitGradient: {
    minHeight: 55,
    paddingHorizontal: 18,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 12,
    writingDirection: "rtl"
  },
  submitArrow: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 16,
    fontWeight: "500"
  },
  loadingRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10
  },
  switchRow: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    paddingTop: 3
  },
  switchHint: {
    color: colors.muted,
    fontSize: 10
  },
  switchAction: {
    color: colors.redDeep,
    fontWeight: "900",
    fontSize: 10
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 22
  },
  footerRule: {
    width: 25,
    height: 1,
    backgroundColor: "rgba(117,128,146,0.25)"
  },
  footerText: {
    color: "#98A2AF",
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
    writingDirection: "rtl"
  }
});
