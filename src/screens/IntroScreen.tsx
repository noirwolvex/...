import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BrandMark } from "../components/BrandMark";
import { fontFamilies, luxury } from "../theme";

type Props = {
  onComplete: () => void;
  checking?: boolean;
};

const useNativeDriver = Platform.OS !== "web";

export function IntroScreen({ onComplete, checking = false }: Props) {
  const { width, height } = useWindowDimensions();
  const compact = width < 700;
  const markSize = compact ? 206 : 248;
  const entrance = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;
  const completed = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => undefined);

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const finish = useCallback(() => {
    if (completed.current || checking) return;
    completed.current = true;

    if (reduceMotion) {
      onCompleteRef.current();
      return;
    }

    Animated.timing(exitOpacity, {
      toValue: 0,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    }).start(({ finished }) => {
      if (finished) onCompleteRef.current();
    });
  }, [checking, exitOpacity, reduceMotion]);

  useEffect(() => {
    if (minimumTimeElapsed && !checking) finish();
  }, [checking, finish, minimumTimeElapsed]);

  useEffect(() => {
    const intro = Animated.timing(entrance, {
      toValue: 1,
      duration: reduceMotion ? 1 : 1150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });

    const glowMotion = reduceMotion
      ? null
      : Animated.loop(
          Animated.sequence([
            Animated.timing(glow, {
              toValue: 1,
              duration: 2100,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver
            }),
            Animated.timing(glow, {
              toValue: 0,
              duration: 2100,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver
            })
          ])
        );

    const orbitMotion = reduceMotion
      ? null
      : Animated.loop(
          Animated.timing(orbit, {
            toValue: 1,
            duration: 28000,
            easing: Easing.linear,
            useNativeDriver
          })
        );

    const progressMotion = Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 1 : 3600,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false
    });

    intro.start();
    glowMotion?.start();
    orbitMotion?.start();
    progressMotion.start();

    const minimumTimer = setTimeout(
      () => setMinimumTimeElapsed(true),
      reduceMotion ? 300 : 3600
    );

    return () => {
      clearTimeout(minimumTimer);
      intro.stop();
      glowMotion?.stop();
      orbitMotion?.stop();
      progressMotion.stop();
    };
  }, [entrance, glow, orbit, progress, reduceMotion]);

  const contentOpacity = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });
  const contentLift = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [26, 0]
  });
  const contentScale = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1]
  });
  const haloScale = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.93, 1.07]
  });
  const haloOpacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.20, 0.48]
  });
  const orbitRotation = orbit.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"]
  });

  return (
    <Animated.View style={[styles.root, { opacity: exitOpacity }]}>
      <LinearGradient
        colors={["#050609", "#0D1017", "#07080B"] as const}
        start={{ x: 0.04, y: 0 }}
        end={{ x: 0.96, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.goldGlowTop} />
      <View pointerEvents="none" style={styles.goldGlowBottom} />
      <View pointerEvents="none" style={styles.verticalLight} />
      <View pointerEvents="none" style={styles.frameTop} />
      <View pointerEvents="none" style={styles.frameBottom} />

      <View style={[styles.safeFrame, { minHeight: Math.min(height, 1000) }]}>
        <View style={styles.header}>
          <BrandMark light />
          <View style={styles.originPill}>
            <View style={styles.originDot} />
            <Text style={styles.originText}>BAHRAIN  /  GCC</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.markStage,
              {
                width: markSize,
                height: markSize,
                opacity: contentOpacity,
                transform: [{ translateY: contentLift }, { scale: contentScale }]
              }
            ]}
          >
            <Animated.View
              style={[
                styles.markHalo,
                {
                  opacity: haloOpacity,
                  transform: [{ scale: haloScale }]
                }
              ]}
            />
            <Animated.View
              style={[
                styles.markOrbit,
                {
                  width: markSize - 8,
                  height: markSize - 8,
                  borderRadius: (markSize - 8) / 2,
                  transform: [{ rotate: orbitRotation }]
                }
              ]}
            >
              <View style={styles.orbitPointGold} />
              <View style={styles.orbitPointWhite} />
            </Animated.View>
            <View
              style={[
                styles.markPlate,
                {
                  width: markSize * 0.68,
                  height: markSize * 0.68,
                  borderRadius: markSize * 0.22
                }
              ]}
            >
              <LinearGradient
                colors={["rgba(255,240,204,0.22)", "rgba(201,164,95,0.07)", "rgba(255,255,255,0.025)"] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.markGradient}
              >
                <Text style={styles.markLetter}>W</Text>
                <View style={styles.markRule} />
                <Text style={styles.markCaption}>WOLVEX SOCIAL</Text>
              </LinearGradient>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.copy,
              {
                opacity: contentOpacity,
                transform: [{ translateY: contentLift }]
              }
            ]}
          >
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowLine} />
              <Text style={styles.eyebrowText}>A NEW WAY TO CONNECT</Text>
              <View style={styles.eyebrowLine} />
            </View>

            <Text style={[styles.headline, compact && styles.headlineCompact]}>
              مساحتك. مجتمعك.
            </Text>
            <Text style={[styles.headlineAccent, compact && styles.headlineAccentCompact]}>
              عالم أقرب إليك.
            </Text>
            <Text style={styles.description}>
              من البحرين، ننطلق لنجمع الاهتمامات والمجتمعات والناس في مساحة واحدة.
            </Text>
          </Animated.View>
        </View>

        <View style={styles.bottom}>
          <View style={styles.progressMeta}>
            <Text style={styles.progressLabel}>
              {checking ? "جارٍ تجهيز مساحتك" : "مرحباً بك في WOLVEX"}
            </Text>
            <Text style={styles.progressValue}>
              {minimumTimeElapsed ? "100%" : " "}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          {checking ? (
            <View style={styles.loadingPanel}>
              <Animated.View
                style={[
                  styles.loadingDot,
                  { opacity: haloOpacity, transform: [{ scale: haloScale }] }
                ]}
              />
              <Text style={styles.loadingText}>نجهّز تجربة الدخول بأمان...</Text>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="تخطي المقدمة"
              onPress={finish}
              style={({ pressed }) => [
                styles.skipButton,
                pressed && styles.skipButtonPressed
              ]}
            >
              <Text style={styles.skipText}>تخطي المقدمة</Text>
              <Text style={styles.skipArrow}>↗</Text>
            </Pressable>
          )}

          <Text style={styles.footer}>WOLVEX SOCIAL  ·  MADE FOR THE GCC</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: luxury.background,
    overflow: "hidden",
    paddingHorizontal: 30,
    paddingTop: 24,
    paddingBottom: 22
  },
  safeFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    justifyContent: "space-between"
  },
  goldGlowTop: {
    position: "absolute",
    width: 560,
    height: 430,
    borderRadius: 280,
    top: -270,
    right: "14%",
    backgroundColor: "rgba(184,137,65,0.13)"
  },
  goldGlowBottom: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 210,
    bottom: -300,
    left: -130,
    backgroundColor: "rgba(201,164,95,0.075)"
  },
  verticalLight: {
    position: "absolute",
    top: "16%",
    bottom: "16%",
    left: "50%",
    width: 1,
    backgroundColor: "rgba(242,221,169,0.045)"
  },
  frameTop: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(242,221,169,0.25)"
  },
  frameBottom: {
    position: "absolute",
    bottom: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.045)"
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 2
  },
  originPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.18)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  originDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.9,
    shadowRadius: 7
  },
  originText: {
    color: "rgba(242,221,169,0.74)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 1.5
  },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16
  },
  markStage: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20
  },
  markHalo: {
    position: "absolute",
    width: "76%",
    height: "76%",
    borderRadius: 999,
    backgroundColor: "rgba(201,164,95,0.105)",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.14)"
  },
  markOrbit: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.23)",
    borderStyle: "dashed"
  },
  orbitPointGold: {
    position: "absolute",
    top: 15,
    left: "50%",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.95,
    shadowRadius: 12
  },
  orbitPointWhite: {
    position: "absolute",
    bottom: 34,
    right: 25,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.72)"
  },
  markPlate: {
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.35)",
    backgroundColor: "rgba(255,255,255,0.04)",
    overflow: "hidden",
    shadowColor: luxury.gold,
    shadowOpacity: 0.18,
    shadowRadius: 30,
    elevation: 8
  },
  markGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  markLetter: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 108,
    lineHeight: 120,
    letterSpacing: -10,
    textShadowColor: "rgba(242,221,169,0.44)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24
  },
  markRule: {
    width: 48,
    height: 1,
    backgroundColor: "rgba(242,221,169,0.55)",
    marginTop: 0,
    marginBottom: 9
  },
  markCaption: {
    color: "rgba(248,247,242,0.56)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 2.4
  },
  copy: {
    alignItems: "center",
    maxWidth: 640
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14
  },
  eyebrowLine: {
    width: 22,
    height: 1,
    backgroundColor: "rgba(242,221,169,0.55)"
  },
  eyebrowText: {
    color: "rgba(242,221,169,0.72)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    letterSpacing: 1.8
  },
  headline: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 38,
    lineHeight: 58,
    textAlign: "center",
    writingDirection: "rtl"
  },
  headlineCompact: {
    fontSize: 29,
    lineHeight: 45
  },
  headlineAccent: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 29,
    lineHeight: 44,
    textAlign: "center",
    writingDirection: "rtl"
  },
  headlineAccentCompact: {
    fontSize: 23,
    lineHeight: 36
  },
  description: {
    color: "rgba(231,226,215,0.64)",
    fontFamily: fontFamilies.arabic,
    fontSize: 12,
    lineHeight: 23,
    textAlign: "center",
    writingDirection: "rtl",
    maxWidth: 430,
    marginTop: 9
  },
  bottom: {
    width: "100%",
    maxWidth: 580,
    alignSelf: "center",
    gap: 11
  },
  progressMeta: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center"
  },
  progressLabel: {
    color: "rgba(242,221,169,0.67)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  progressValue: {
    color: "rgba(242,221,169,0.54)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9
  },
  progressTrack: {
    height: 3,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.09)",
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.85,
    shadowRadius: 8
  },
  loadingPanel: {
    minHeight: 42,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.15)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  loadingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.goldBright
  },
  loadingText: {
    color: "rgba(248,247,242,0.76)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  skipButton: {
    minHeight: 44,
    alignSelf: "center",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 24,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.25)",
    backgroundColor: "rgba(255,255,255,0.045)"
  },
  skipButtonPressed: {
    opacity: 0.78
  },
  skipText: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11
  },
  skipArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 15
  },
  footer: {
    color: "rgba(231,226,215,0.30)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 5
  }
});
