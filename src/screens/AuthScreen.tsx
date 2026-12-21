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
import { BlurTargetView, BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { AmbientGeometry } from "../components/AmbientGeometry";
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
        <View style={[styles.inputGlyph, focused && styles.inputGlyphFocused]}>
          <Text style={[styles.inputGlyphText, focused && styles.inputGlyphTextFocused]}>
            {icon}
          </Text>
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="rgba(224,188,101,0.58)"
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
  const isWide = width >= 980;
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

  const backgroundRef = useRef<React.ElementRef<typeof View> | null>(null);
  const brandEntry = useRef(new Animated.Value(0)).current;
  const heroEntry = useRef(new Animated.Value(0)).current;
  const panelEntry = useRef(new Animated.Value(0)).current;
  const ambientMotion = useRef(new Animated.Value(0)).current;
  const ringRotation = useRef(new Animated.Value(0)).current;
  const tabProgress = useRef(new Animated.Value(0)).current;
  const formTransition = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const isSignUp = mode === "sign-up";
  const tabItemWidth = Math.max(0, (tabWidth - 10) / 2);

  useEffect(() => {
    const entrance = Animated.stagger(130, [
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
        duration: 820,
        easing: Easing.out(Easing.cubic),
        useNativeDriver
      })
    ]);
    const drift = Animated.loop(
      Animated.sequence([
        Animated.timing(ambientMotion, {
          toValue: 1,
          duration: 7200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(ambientMotion, {
          toValue: 0,
          duration: 7200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );
    const orbit = Animated.loop(
      Animated.timing(ringRotation, {
        toValue: 1,
        duration: 36000,
        easing: Easing.linear,
        useNativeDriver
      })
    );

    entrance.start();
    drift.start();
    orbit.start();
    return () => {
      entrance.stop();
      drift.stop();
      orbit.stop();
    };
  }, [ambientMotion, brandEntry, heroEntry, panelEntry, ringRotation]);

  useEffect(() => {
    const animation = Animated.spring(tabProgress, {
      toValue: isSignUp ? 1 : 0,
      damping: 20,
      stiffness: 175,
      mass: 0.82,
      useNativeDriver
    });
    animation.start();
    return () => animation.stop();
  }, [isSignUp, tabProgress]);

  useEffect(() => {
    formTransition.setValue(0);
    const animation = Animated.timing(formTransition, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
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

  const ambientY = ambientMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [-14, 22]
  });
  const ambientX = ambientMotion.interpolate({
    inputRange: [0, 1],
    outputRange: [20, -22]
  });
  const orbitAngle = ringRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });
  const reverseOrbitAngle = ringRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-360deg"]
  });
  const tabTranslate = tabProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -(tabItemWidth + 2)]
  });
  const formOpacity = formTransition;
  const formLift = formTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0]
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.root}>
        <BlurTargetView ref={backgroundRef} style={StyleSheet.absoluteFill}>
          <LinearGradient
            colors={["#030205", "#08060A", "#030205"] as const}
            start={{ x: 0.08, y: 0 }}
            end={{ x: 0.95, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View style={[
            styles.ambientGold,
            { transform: [{ translateY: ambientY }, { translateX: ambientX }] }
          ]} />
          <Animated.View style={[
            styles.ambientWhite,
            { transform: [{ translateY: Animated.multiply(ambientY, -1) }] }
          ]} />
          <View pointerEvents="none" style={styles.ambientGoldSmall} />
          <View pointerEvents="none" style={styles.backgroundGrid} />
        </BlurTargetView>

        <AmbientGeometry />
        <View pointerEvents="none" style={styles.edgeLight} />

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
            <View style={[
              styles.layout,
              isWide ? styles.layoutWide : styles.layoutNarrow
            ]}>
              <View style={[styles.authColumn, !isWide && styles.authColumnCompact]}>
                <Animated.View style={[
                  styles.brandHeader,
                  {
                    opacity: brandEntry,
                    transform: [{
                      translateY: brandEntry.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-16, 0]
                      })
                    }]
                  }
                ]}>
                  <BrandMark light />
                  <View style={styles.regionPill}>
                    <View style={styles.liveDot} />
                    <Text style={styles.regionText}>BAHRAIN  /  GCC</Text>
                  </View>
                </Animated.View>

                <Animated.View style={[
                  styles.glassShell,
                  {
                    opacity: panelEntry,
                    transform: [{
                      translateY: panelEntry.interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0]
                      })
                    }, {
                      scale: panelEntry.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.975, 1]
                      })
                    }]
                  }
                ]}>
                  <BlurView
                    tint="dark"
                    intensity={68}
                    blurTarget={Platform.OS === "android" ? backgroundRef : undefined}
                    blurMethod={Platform.OS === "android" ? "dimezisBlurViewSdk31Plus" : undefined}
                    style={styles.glassPanel}
                  >
                    <LinearGradient
                      colors={[
                        "rgba(255,255,255,0.105)",
                        "rgba(255,255,255,0.035)",
                        "rgba(255,255,255,0.018)"
                      ] as const}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View pointerEvents="none" style={styles.glassTopEdge} />
                    <View pointerEvents="none" style={styles.glassGlow} />

                    <View style={styles.panelContent}>
                      <View style={styles.panelEyebrowRow}>
                        <Text style={styles.panelEyebrow}>
                          {isSignUp ? "CREATE YOUR PRESENCE" : "MEMBER ACCESS"}
                        </Text>
                        <View style={styles.panelEyebrowLine} />
                        <Text style={styles.panelIndex}>{isSignUp ? "01" : "02"}</Text>
                      </View>

                      <Text style={styles.panelTitle}>
                        {isSignUp ? "ابدأ قصتك." : "مرحباً بعودتك."}
                      </Text>
                      <Text style={styles.panelSubtitle}>
                        {isSignUp
                          ? "أنشئ حسابك وكن جزءاً من مساحة تجمع المجتمعات والاهتمامات."
                          : "مساحتك ومجتمعاتك في انتظارك. سجّل الدخول للمتابعة."}
                      </Text>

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
                          >
                            <LinearGradient
                              colors={["rgba(241,221,168,0.20)", "rgba(201,164,95,0.07)"] as const}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={StyleSheet.absoluteFill}
                            />
                            <View style={styles.tabIndicatorLine} />
                          </Animated.View>
                        )}
                        <Pressable
                          accessibilityRole="tab"
                          accessibilityState={{ selected: !isSignUp }}
                          onPress={() => switchMode("sign-in")}
                          style={styles.tab}
                        >
                          <Text style={[styles.tabText, !isSignUp && styles.tabTextActive]}>
                            تسجيل الدخول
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

                      <Animated.View style={{
                        opacity: formOpacity,
                        transform: [{ translateY: formLift }]
                      }}>
                        {isSignUp && (
                          <FormField
                            label="الاسم الظاهر"
                            value={displayName}
                            onChangeText={setDisplayName}
                            placeholder="كيف سيعرفك المجتمع؟"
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
                          returnKeyType="next"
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
                              <View style={[
                                styles.checkbox,
                                acceptedTerms && styles.checkboxChecked
                              ]}>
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
                              colors={[luxury.maroon, luxury.maroonDeep, "#260611"] as const}
                              locations={[0, 0.26, 0.72, 1]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.submitGradient}
                            >
                              <View style={styles.submitShine} />
                              {busy ? (
                                <ActivityIndicator color={luxury.goldBright} />
                              ) : (
                                <>
                                  <Text style={styles.submitText}>
                                    {isSignUp ? "إنشاء حسابك الآن" : "الدخول إلى مساحتك"}
                                  </Text>
                                  <Text style={styles.submitArrow}>↗</Text>
                                </>
                              )}
                            </LinearGradient>
                          </Pressable>
                        </Animated.View>

                        <Text style={styles.securityNote}>
                          {isSignUp
                            ? "إنشاء الحساب مباشر — لا يلزم تفعيل البريد في هذه المرحلة."
                            : "جلسة آمنة • بياناتك تبقى تحت سيطرتك"}
                        </Text>
                      </Animated.View>
                    </View>
                  </BlurView>
                </Animated.View>

                <View style={styles.authFooter}>
                  <Text style={styles.authFooterText}>© WOLVEX SOCIAL</Text>
                  <View style={styles.footerDivider} />
                  <Text style={styles.authFooterText}>BUILT FOR THE GCC</Text>
                </View>
              </View>

              <View style={[
                styles.visualColumn,
                !isWide && styles.visualColumnCompact
              ]}>
                <Animated.View style={[
                  styles.visualTopline,
                  {
                    opacity: heroEntry,
                    transform: [{
                      translateY: heroEntry.interpolate({
                        inputRange: [0, 1],
                        outputRange: [16, 0]
                      })
                    }]
                  }
                ]}>
                  <View style={styles.visualEyebrow}>
                    <View style={styles.visualEyebrowDot} />
                    <Text style={styles.visualEyebrowText}>A NEW SOCIAL STANDARD</Text>
                  </View>
                  <Text style={[styles.visualTitle, !isWide && styles.visualTitleCompact]}>
                    مكانك بين{"\n"}
                    <Text style={styles.visualTitleGold}>الأشخاص الذين يشبهونك.</Text>
                  </Text>
                  <Text style={styles.visualDescription}>
                    منصة خليجية بروح عالمية. اكتشف المجتمعات، شارك اهتماماتك، وابنِ علاقات لها معنى.
                  </Text>
                </Animated.View>

                <View style={[
                  styles.artStage,
                  !isWide && styles.artStageCompact
                ]}>
                  <Animated.View style={[
                    styles.artOuterOrbit,
                    { transform: [{ rotate: orbitAngle }] }
                  ]}>
                    <View style={styles.artOrbitDotTop} />
                    <View style={styles.artOrbitDotBottom} />
                    <View style={styles.artOrbitDotSide} />
                  </Animated.View>
                  <Animated.View style={[
                    styles.artInnerOrbit,
                    { transform: [{ rotate: reverseOrbitAngle }] }
                  ]}>
                    <View style={styles.artInnerDot} />
                  </Animated.View>
                  <View style={styles.artGlow} />
                  <LinearGradient
                    colors={["rgba(241,221,168,0.20)", "rgba(201,164,95,0.06)", "rgba(255,255,255,0.02)"] as const}
                    start={{ x: 0.1, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={styles.artCore}
                  >
                    <View style={styles.artCoreInset}>
                      <BrandMark light compact />
                      <Text style={styles.artCoreWord}>WX</Text>
                      <View style={styles.artCoreRule} />
                      <Text style={styles.artCoreCaption}>CONNECT  /  CREATE  /  BELONG</Text>
                    </View>
                  </LinearGradient>

                  <BlurView
                    tint="dark"
                    intensity={55}
                    blurTarget={Platform.OS === "android" ? backgroundRef : undefined}
                    blurMethod={Platform.OS === "android" ? "dimezisBlurViewSdk31Plus" : undefined}
                    style={[styles.floatingGlass, styles.floatingGlassTop]}
                  >
                    <View style={styles.floatingIcon}>
                      <Text style={styles.floatingIconText}>✦</Text>
                    </View>
                    <View>
                      <Text style={styles.floatingLabel}>YOUR COMMUNITY</Text>
                      <Text style={styles.floatingValue}>Find your circle</Text>
                    </View>
                  </BlurView>

                  <BlurView
                    tint="dark"
                    intensity={55}
                    blurTarget={Platform.OS === "android" ? backgroundRef : undefined}
                    blurMethod={Platform.OS === "android" ? "dimezisBlurViewSdk31Plus" : undefined}
                    style={[styles.floatingGlass, styles.floatingGlassBottom]}
                  >
                    <View style={styles.onlineIndicator} />
                    <View>
                      <Text style={styles.floatingLabel}>CONNECTED</Text>
                      <Text style={styles.floatingValue}>Across the GCC</Text>
                    </View>
                  </BlurView>
                </View>

                <View style={styles.visualFooter}>
                  <Text style={styles.visualFooterBig}>01</Text>
                  <View style={styles.visualFooterCopy}>
                    <Text style={styles.visualFooterTitle}>BE PART OF SOMETHING CLOSER</Text>
                    <Text style={styles.visualFooterText}>من البحرين، إلى الخليج، ثم إلى العالم.</Text>
                  </View>
                  <View style={styles.visualFooterStar}>
                    <Text style={styles.visualFooterStarText}>✦</Text>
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
    paddingHorizontal: 28,
    paddingVertical: 26
  },
  scrollContentCompact: {
    paddingHorizontal: 18,
    paddingVertical: 18
  },
  backgroundGrid: {
    position: "absolute",\n    top: 0,\n    right: 0,\n    bottom: 0,\n    left: 0,
    opacity: 0.16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(255,255,255,0.025)"
  },
  edgeLight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(241,221,168,0.30)"
  },
  ambientGold: {
    position: "absolute",
    width: 520,
    height: 520,
    borderRadius: 260,
    backgroundColor: "rgba(169,124,54,0.15)",
    top: -190,
    right: -120
  },
  ambientWhite: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: "rgba(233,222,195,0.055)",
    bottom: -170,
    left: -140
  },
  ambientGoldSmall: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(201,164,95,0.065)",
    top: "42%",
    left: "34%"
  },
  layout: {
    width: "100%",
    maxWidth: 1240,
    alignItems: "center",
    gap: 56
  },
  layoutWide: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    minHeight: 710
  },
  layoutNarrow: {
    flexDirection: "column-reverse",
    gap: 24
  },
  authColumn: {
    flex: 1,
    width: "100%",
    maxWidth: 490,
    gap: 22
  },
  authColumnCompact: {
    maxWidth: 520,
    gap: 16
  },
  brandHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52
  },
  regionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.17)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.8,
    shadowRadius: 6
  },
  regionText: {
    color: "rgba(241,221,168,0.76)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4
  },
  glassShell: {
    borderRadius: 30,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.42,
    shadowRadius: 34,
    elevation: 18
  },
  glassPanel: {
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(248,235,203,0.22)",
    backgroundColor: "rgba(9,6,10,0.92)",
    overflow: "hidden"
  },
  glassTopEdge: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 1,
    backgroundColor: "rgba(255,248,227,0.45)"
  },
  glassGlow: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    top: -180,
    right: -70,
    backgroundColor: "rgba(201,164,95,0.14)"
  },
  panelContent: {
    paddingHorizontal: 30,
    paddingTop: 30,
    paddingBottom: 26,
    gap: 15
  },
  panelEyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9
  },
  panelEyebrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8
  },
  panelEyebrowLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(241,221,168,0.22)"
  },
  panelIndex: {
    color: "rgba(241,221,168,0.48)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2
  },
  panelTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 33,
    lineHeight: 48,
    fontWeight: "700",
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 1
  },
  panelSubtitle: {
    color: "rgba(224,188,101,0.82)",
    fontFamily: fontFamilies.arabic,
    fontSize: 13,
    lineHeight: 24,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: -8
  },
  tabsTrack: {
    height: 49,
    padding: 4,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.075)",
    backgroundColor: "rgba(0,0,0,0.25)",
    flexDirection: "row-reverse",
    position: "relative",
    marginBottom: 3
  },
  tabIndicator: {
    position: "absolute",
    top: 4,
    right: 4,
    bottom: 4,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.24)",
    overflow: "hidden"
  },
  tabIndicatorLine: {
    position: "absolute",
    left: 14,
    right: 14,
    top: 0,
    height: 1,
    backgroundColor: "rgba(255,246,221,0.56)"
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1
  },
  tabText: {
    color: "rgba(224,188,101,0.78)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 12,
    fontWeight: "600"
  },
  tabTextActive: {
    color: luxury.goldPale,
    fontWeight: "700"
  },
  field: {
    gap: 8
  },
  fieldLabel: {
    color: "rgba(248,232,180,0.96)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11,
    fontWeight: "600",
    textAlign: "right",
    writingDirection: "rtl",
    paddingRight: 2
  },
  inputShell: {
    minHeight: 56,
    flexDirection: "row-reverse",
    alignItems: "center",
    borderRadius: 15,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.095)",
    backgroundColor: "rgba(3,4,7,0.28)"
  },
  inputShellFocused: {
    borderColor: "rgba(241,221,168,0.62)",
    backgroundColor: "rgba(201,164,95,0.075)",
    shadowColor: luxury.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 3
  },
  inputGlyph: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.055)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)"
  },
  inputGlyphFocused: {
    backgroundColor: "rgba(201,164,95,0.16)",
    borderColor: "rgba(241,221,168,0.25)"
  },
  inputGlyphText: {
    color: "rgba(241,221,168,0.65)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 11,
    fontWeight: "800"
  },
  inputGlyphTextFocused: {
    color: luxury.goldPale
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 56,
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: luxury.white,
    fontSize: 12,
    fontWeight: "500"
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
    paddingVertical: 7
  },
  visibilityText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 9,
    fontWeight: "600"
  },
  strengthMeta: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: -7
  },
  strengthCaption: {
    color: "rgba(224,188,101,0.76)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9
  },
  strengthLabel: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 9,
    fontWeight: "600"
  },
  strengthTrack: {
    flexDirection: "row-reverse",
    gap: 5,
    marginTop: -9,
    marginBottom: 1
  },
  strengthSegment: {
    flex: 1,
    height: 3,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.10)"
  },
  strengthSegmentActive: {
    backgroundColor: luxury.gold,
    shadowColor: luxury.gold,
    shadowOpacity: 0.35,
    shadowRadius: 5
  },
  termsRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 9,
    marginTop: -1
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.38)",
    backgroundColor: "rgba(255,255,255,0.035)",
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxChecked: {
    backgroundColor: luxury.gold,
    borderColor: luxury.goldBright
  },
  checkboxTick: {
    color: luxury.background,
    fontFamily: fontFamilies.latinBold,
    fontSize: 11,
    fontWeight: "900"
  },
  termsText: {
    color: "rgba(224,188,101,0.84)",
    fontFamily: fontFamilies.arabic,
    fontSize: 10,
    writingDirection: "rtl"
  },
  errorBanner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(228,124,124,0.28)",
    backgroundColor: "rgba(228,124,124,0.08)"
  },
  errorIcon: {
    color: luxury.danger,
    fontFamily: fontFamilies.latinBold,
    fontSize: 13,
    fontWeight: "900"
  },
  errorText: {
    flex: 1,
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabic,
    fontSize: 11,
    lineHeight: 20,
    textAlign: "right",
    writingDirection: "rtl"
  },
  submitButton: {
    borderRadius: 15,
    overflow: "hidden",
    marginTop: 1,
    shadowColor: luxury.gold,
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.24,
    shadowRadius: 17,
    elevation: 8
  },
  submitPressed: {
    opacity: 0.94
  },
  submitDisabled: {
    opacity: 0.65
  },
  submitGradient: {
    minHeight: 60,
    paddingHorizontal: 18,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    overflow: "hidden"
  },
  submitShine: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.70)"
  },
  submitText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontWeight: "700",
    fontSize: 13
  },
  submitArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 19,
    fontWeight: "700"
  },
  securityNote: {
    color: "rgba(224,188,101,0.72)",
    fontFamily: fontFamilies.arabic,
    fontSize: 10,
    lineHeight: 20,
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: -1
  },
  authFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
    paddingVertical: 2
  },
  authFooterText: {
    color: "rgba(224,188,101,0.68)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    letterSpacing: 1.4,
    fontWeight: "700"
  },
  footerDivider: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(201,164,95,0.65)"
  },
  visualColumn: {
    flex: 1.1,
    maxWidth: 620,
    minHeight: 620,
    justifyContent: "center",
    paddingVertical: 20
  },
  visualColumnCompact: {
    width: "100%",
    maxWidth: 540,
    minHeight: 0,
    paddingVertical: 4,
    alignItems: "center"
  },
  visualTopline: {
    alignItems: "flex-end",
    width: "100%"
  },
  visualEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 17
  },
  visualEyebrowDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.9,
    shadowRadius: 7
  },
  visualEyebrowText: {
    color: "rgba(241,221,168,0.68)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2.2
  },
  visualTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 46,
    lineHeight: 68,
    fontWeight: "700",
    textAlign: "right",
    writingDirection: "rtl",
    letterSpacing: -0.5
  },
  visualTitleGold: {
    color: luxury.goldBright
  },
  visualTitleCompact: {
    fontSize: 30,
    lineHeight: 44
  },
  visualDescription: {
    maxWidth: 470,
    color: "rgba(224,188,101,0.84)",
    fontFamily: fontFamilies.arabic,
    fontSize: 14,
    lineHeight: 28,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 10
  },
  artStage: {
    width: 350,
    height: 350,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8
  },
  artStageCompact: {
    width: 320,
    height: 300,
    marginVertical: -2
  },
  artOuterOrbit: {
    position: "absolute",
    width: 318,
    height: 318,
    borderRadius: 159,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.26)",
    borderStyle: "dashed"
  },
  artInnerOrbit: {
    position: "absolute",
    width: 252,
    height: 252,
    borderRadius: 126,
    borderWidth: 1,
    borderColor: "rgba(131,27,66,0.62)"
  },
  artOrbitDotTop: {
    position: "absolute",
    top: 39,
    right: 64,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: luxury.maroon,
    shadowColor: luxury.maroon,
    shadowOpacity: 0.8,
    shadowRadius: 11
  },
  artOrbitDotBottom: {
    position: "absolute",
    bottom: 31,
    left: 72,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    shadowColor: "#FFFFFF",
    shadowOpacity: 0.55,
    shadowRadius: 8
  },
  artOrbitDotSide: {
    position: "absolute",
    left: 22,
    top: 140,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
    opacity: 0.7
  },
  artInnerDot: {
    position: "absolute",
    top: 28,
    right: 43,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.85)"
  },
  artGlow: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "rgba(131,27,66,0.12)"
  },
  artCore: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.45)",
    padding: 1,
    shadowColor: luxury.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 10
  },
  artCoreInset: {
    flex: 1,
    borderRadius: 91,
    backgroundColor: "rgba(9,10,13,0.90)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)"
  },
  artCoreWord: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: 6,
    marginTop: 9,
    marginLeft: 6
  },
  artCoreRule: {
    width: 42,
    height: 1,
    backgroundColor: luxury.gold,
    marginTop: 9,
    marginBottom: 7
  },
  artCoreCaption: {
    color: "rgba(241,221,168,0.48)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3
  },
  floatingGlass: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.22)",
    backgroundColor: "rgba(17,19,24,0.66)",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15
  },
  floatingGlassTop: {
    top: 46,
    right: -4
  },
  floatingGlassBottom: {
    bottom: 43,
    left: 0
  },
  floatingIcon: {
    width: 29,
    height: 29,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(201,164,95,0.17)",
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.22)"
  },
  floatingIconText: {
    color: luxury.goldBright,
    fontSize: 13
  },
  floatingLabel: {
    color: "rgba(241,221,168,0.56)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3
  },
  floatingValue: {
    color: luxury.white,
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "700",
    marginTop: 3
  },
  onlineIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#8BC5A7",
    shadowColor: "#8BC5A7",
    shadowOpacity: 0.9,
    shadowRadius: 6
  },
  visualFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(241,221,168,0.13)",
    paddingTop: 17,
    gap: 13
  },
  visualFooterBig: {
    color: "rgba(241,221,168,0.34)",
    fontFamily: fontFamilies.latin,
    fontSize: 26,
    fontWeight: "300"
  },
  visualFooterCopy: {
    flex: 1,
    gap: 4
  },
  visualFooterTitle: {
    color: "rgba(241,221,168,0.73)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5
  },
  visualFooterText: {
    color: "rgba(224,188,101,0.78)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "right",
    writingDirection: "rtl"
  },
  visualFooterStar: {
    width: 31,
    height: 31,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.24)",
    alignItems: "center",
    justifyContent: "center"
  },
  visualFooterStarText: {
    color: luxury.goldBright,
    fontSize: 13
  }
});
