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
import { BlurTargetView, BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { AmbientGeometry } from "../components/AmbientGeometry";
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
  const markSize = compact ? 236 : 314;
  const backgroundRef = useRef<React.ElementRef<typeof View> | null>(null);
  const entrance = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const reverseOrbit = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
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
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    }).start(({ finished: animationFinished }) => {
      if (animationFinished) onCompleteRef.current();
    });
  }, [checking, exitOpacity, reduceMotion]);

  useEffect(() => {
    if (minimumTimeElapsed && !checking) finish();
  }, [checking, finish, minimumTimeElapsed]);

  useEffect(() => {
    const entranceAnimation = Animated.timing(entrance, {
      toValue: 1,
      duration: reduceMotion ? 1 : 1250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });

    const orbitAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.timing(orbit, {
            toValue: 1,
            duration: 26000,
            easing: Easing.linear,
            useNativeDriver
          })
        );

    const reverseOrbitAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.timing(reverseOrbit, {
            toValue: 1,
            duration: 39000,
            easing: Easing.linear,
            useNativeDriver
          })
        );

    const shimmerAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.sequence([
            Animated.timing(shimmer, {
              toValue: 1,
              duration: 3600,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver
            }),
            Animated.timing(shimmer, {
              toValue: 0,
              duration: 3600,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver
            })
          ])
        );

    const pulseAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, {
              toValue: 1,
              duration: 2200,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver
            }),
            Animated.timing(pulse, {
              toValue: 0,
              duration: 2200,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver
            })
          ])
        );

    const progressAnimation = Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 1 : 4600,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false
    });

    entranceAnimation.start();
    orbitAnimation?.start();
    reverseOrbitAnimation?.start();
    shimmerAnimation?.start();
    pulseAnimation?.start();
    progressAnimation.start();

    const minimumTimer = setTimeout(
      () => setMinimumTimeElapsed(true),
      reduceMotion ? 350 : 4800
    );

    return () => {
      clearTimeout(minimumTimer);
      entranceAnimation.stop();
      orbitAnimation?.stop();
      reverseOrbitAnimation?.stop();
      shimmerAnimation?.stop();
      pulseAnimation?.stop();
      progressAnimation.stop();
    };
  }, [entrance, orbit, progress, pulse, reduceMotion, reverseOrbit, shimmer]);

  const rotation = orbit.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });
  const reverseRotation = reverseOrbit.interpolate({
    inputRange: [0, 1],
    outputRange: ["360deg", "0deg"]
  });
  const contentOpacity = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });
  const contentScale = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1]
  });
  const contentLift = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"]
  });
  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1.055]
  });
  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.20, 0.52]
  });
  const shimmerX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-36, 36]
  });

  return (
    <Animated.View style={[styles.root, { opacity: exitOpacity }]}>
      <BlurTargetView ref={backgroundRef} style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={["#030205", "#08060A", "#030205"] as const}
          start={{ x: 0.04, y: 0.04 }}
          end={{ x: 0.96, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.ambientGoldLarge} />
        <View style={styles.ambientGoldLow} />
        <View style={styles.ambientWhite} />
        <View style={styles.backgroundLine} />
      </BlurTargetView>

      <AmbientGeometry />
      <View pointerEvents="none" style={styles.topEdge} />

      <View style={[styles.safeFrame, { minHeight: Math.min(height, 980) }]}>
        <View style={styles.header}>
          <BrandMark light />
          <View style={styles.headerMeta}>
            <View style={styles.headerDot} />
            <Text style={styles.headerText}>BAHRAIN  /  GCC</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.emblemStage,
              {
                width: markSize,
                height: markSize,
                opacity: contentOpacity,
                transform: [{ scale: contentScale }, { translateY: contentLift }]
              }
            ]}
          >
            <Animated.View
              style={[
                styles.halo,
                {
                  opacity: haloOpacity,
                  transform: [{ scale: haloScale }]
                }
              ]}
            />
            <Animated.View
              style={[
                styles.orbitOuter,
                {
                  width: markSize - 8,
                  height: markSize - 8,
                  borderRadius: (markSize - 8) / 2,
                  transform: [{ rotate: rotation }]
                }
              ]}
            >
              <View style={styles.orbitNodeGold} />
              <View style={styles.orbitNodeWhite} />
              <View style={styles.orbitNodeGoldSmall} />
            </Animated.View>
            <Animated.View
              style={[
                styles.orbitMiddle,
                {
                  width: markSize - 68,
                  height: markSize - 68,
                  borderRadius: (markSize - 68) / 2,
                  transform: [{ rotate: reverseRotation }]
                }
              ]}
            >
              <View style={styles.orbitMiddleNode} />
            </Animated.View>
            <View
              style={[
                styles.emblemPlate,
                {
                  width: markSize * 0.53,
                  height: markSize * 0.53,
                  borderRadius: markSize * 0.265
                }
              ]}
            >
              <LinearGradient
                colors={["rgba(248,235,203,0.22)", "rgba(201,164,95,0.07)", "rgba(255,255,255,0.025)"] as const}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.emblemGradient}
              >
                <View style={styles.emblemInner}>
                  <BrandMark light compact />
                  <Text style={[styles.emblemLetters, compact && styles.emblemLettersCompact]}>
                    WX
                  </Text>
                  <View style={styles.emblemRule} />
                  <Text style={styles.emblemCaption}>WOLVEX SOCIAL</Text>
                </View>
              </LinearGradient>
            </View>
            <View style={styles.emblemFlare} />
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
            <View style={styles.eyebrowPill}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrow}>A MORE CONNECTED WORLD</Text>
              <View style={styles.eyebrowDot} />
            </View>

            <Text style={[styles.headline, compact && styles.headlineCompact]}>
              مساحتك.{" "}
              <Text style={styles.headlineGold}>مجتمعك.</Text>
            </Text>
            <Text style={styles.headlineSecond}>عالم من العلاقات التي تستحق.</Text>
            <Text style={styles.description}>
              من البحرين، ننطلق لنجمع المجتمعات والاهتمامات والفرص في مكان واحد.
            </Text>

            <View style={styles.valueStrip}>
              <View style={styles.valueItem}>
                <Text style={styles.valueNumber}>01</Text>
                <Text style={styles.valueText}>مجتمعات</Text>
              </View>
              <View style={styles.valueDivider} />
              <View style={styles.valueItem}>
                <Text style={styles.valueNumber}>02</Text>
                <Text style={styles.valueText}>اهتمامات</Text>
              </View>
              <View style={styles.valueDivider} />
              <View style={styles.valueItem}>
                <Text style={styles.valueNumber}>03</Text>
                <Text style={styles.valueText}>فرص</Text>
              </View>
            </View>
          </Animated.View>
        </View>

        <View style={styles.bottom}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              {checking ? "PREPARING YOUR EXPERIENCE" : "WELCOME TO WOLVEX"}
            </Text>
            <Text style={styles.progressValue}>
              {minimumTimeElapsed ? "100%" : " "}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
              <Animated.View
                style={[
                  styles.progressShine,
                  { transform: [{ translateX: shimmerX }] }
                ]}
              />
            </Animated.View>
          </View>

          <BlurView
            tint="dark"
            intensity={58}
            blurTarget={Platform.OS === "android" ? backgroundRef : undefined}
            blurMethod={Platform.OS === "android" ? "dimezisBlurViewSdk31Plus" : undefined}
            style={styles.bottomGlass}
          >
            {checking ? (
              <View style={styles.loadingRow}>
                <Animated.View
                  style={[
                    styles.loadingDot,
                    {
                      opacity: haloOpacity,
                      transform: [{ scale: haloScale }]
                    }
                  ]}
                />
                <Text style={styles.loadingText}>جارٍ تجهيز مساحتك...</Text>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="الدخول إلى المنصة وتجاوز المقدمة"
                onPress={finish}
                hitSlop={12}
                style={({ pressed }) => [
                  styles.enterButton,
                  pressed && styles.enterButtonPressed
                ]}
              >
                <LinearGradient
                  colors={[luxury.maroon, luxury.maroonDeep, "#260611"] as const}
                  locations={[0, 0.28, 0.72, 1]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.enterGradient}
                >
                  <Text style={styles.enterText}>اكتشف مساحتك</Text>
                  <Text style={styles.enterArrow}>↗</Text>
                </LinearGradient>
              </Pressable>
            )}
          </BlurView>

          <Text style={styles.footer}>WOLVEX SOCIAL  ·  ONE COMMUNITY, MANY POSSIBILITIES</Text>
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
  topEdge: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(241,221,168,0.32)"
  },
  safeFrame: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    flex: 1,
    justifyContent: "space-between"
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 2
  },
  headerMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.19)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  headerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.maroon,
    shadowColor: luxury.maroon,
    shadowOpacity: 0.85,
    shadowRadius: 7
  },
  headerText: {
    color: "rgba(241,221,168,0.70)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.6
  },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18
  },
  emblemStage: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11
  },
  halo: {
    position: "absolute",
    width: "70%",
    height: "70%",
    borderRadius: 999,
    backgroundColor: "rgba(131,27,66,0.10)",
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.12)"
  },
  orbitOuter: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    borderStyle: "dashed"
  },
  orbitMiddle: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(131,27,66,0.58)"
  },
  orbitNodeGold: {
    position: "absolute",
    top: 28,
    right: 50,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: luxury.goldBright,
    shadowColor: luxury.gold,
    shadowOpacity: 0.9,
    shadowRadius: 10
  },
  orbitNodeWhite: {
    position: "absolute",
    bottom: 35,
    left: 48,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
    opacity: 0.8
  },
  orbitNodeGoldSmall: {
    position: "absolute",
    top: 45,
    left: 40,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#FFFFFF"
  },
  orbitMiddleNode: {
    position: "absolute",
    top: 31,
    left: 35,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: luxury.maroon
  },
  emblemPlate: {
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.48)",
    padding: 1,
    shadowColor: luxury.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 35,
    elevation: 10,
    overflow: "hidden"
  },
  emblemGradient: {
    flex: 1,
    borderRadius: 999,
    padding: 1
  },
  emblemInner: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: "rgba(8,9,12,0.94)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center"
  },
  emblemLetters: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: 9,
    marginLeft: 8,
    marginTop: 8
  },
  emblemLettersCompact: {
    fontSize: 31
  },
  emblemRule: {
    width: 44,
    height: 1,
    backgroundColor: luxury.gold,
    marginTop: 9,
    marginBottom: 7
  },
  emblemCaption: {
    color: "rgba(242,212,119,0.80)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2.1
  },
  emblemFlare: {
    position: "absolute",
    top: "27%",
    left: "29%",
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
    opacity: 0.8
  },
  copy: {
    alignItems: "center",
    width: "100%"
  },
  eyebrowPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "rgba(201,164,95,0.08)",
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.17)",
    marginBottom: 13
  },
  eyebrowDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: luxury.goldBright
  },
  eyebrow: {
    color: "rgba(241,221,168,0.72)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2
  },
  headline: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 35,
    lineHeight: 53,
    fontWeight: "700",
    textAlign: "center",
    writingDirection: "rtl"
  },
  headlineCompact: {
    fontSize: 28,
    lineHeight: 43
  },
  headlineGold: {
    color: luxury.goldBright
  },
  headlineSecond: {
    color: "rgba(248,232,180,0.94)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 17,
    lineHeight: 28,
    fontWeight: "500",
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: 1
  },
  description: {
    maxWidth: 540,
    color: "rgba(224,188,101,0.86)",
    fontFamily: fontFamilies.arabic,
    fontSize: 14,
    lineHeight: 27,
    textAlign: "center",
    writingDirection: "rtl",
    marginTop: 9
  },
  valueStrip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 20,
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.13)",
    backgroundColor: "rgba(255,255,255,0.025)"
  },
  valueItem: {
    alignItems: "center",
    gap: 2
  },
  valueNumber: {
    color: "rgba(241,221,168,0.48)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1
  },
  valueText: {
    color: "rgba(248,232,180,0.88)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 9,
    fontWeight: "600"
  },
  valueDivider: {
    width: 1,
    height: 22,
    backgroundColor: "rgba(241,221,168,0.18)"
  },
  bottom: {
    alignItems: "center",
    gap: 10,
    width: "100%"
  },
  progressHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  progressLabel: {
    color: "rgba(242,212,119,0.80)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.7
  },
  progressValue: {
    minWidth: 30,
    color: "rgba(242,212,119,0.90)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "right"
  },
  progressTrack: {
    width: "100%",
    height: 2,
    overflow: "hidden",
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.12)"
  },
  progressFill: {
    height: 2,
    backgroundColor: luxury.goldBright,
    overflow: "hidden",
    shadowColor: luxury.gold,
    shadowOpacity: 0.8,
    shadowRadius: 7
  },
  progressShine: {
    position: "absolute",
    width: 28,
    height: 2,
    backgroundColor: "rgba(255,255,255,0.95)"
  },
  bottomGlass: {
    minWidth: 210,
    minHeight: 48,
    borderRadius: 16,
    padding: 1,
    borderWidth: 1,
    borderColor: "rgba(241,221,168,0.22)",
    backgroundColor: "rgba(255,255,255,0.045)",
    overflow: "hidden"
  },
  enterButton: {
    borderRadius: 14,
    overflow: "hidden"
  },
  enterButtonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }]
  },
  enterGradient: {
    minHeight: 46,
    paddingHorizontal: 22,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 12
  },
  enterText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 13,
    fontWeight: "700"
  },
  enterArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 16,
    fontWeight: "800"
  },
  loadingRow: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  loadingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.goldBright
  },
  loadingText: {
    color: "rgba(248,232,180,0.92)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11
  },
  footer: {
    color: "rgba(224,188,101,0.72)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.6,
    textAlign: "center"
  },
  ambientGoldLarge: {
    position: "absolute",
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: "rgba(201,164,95,0.115)",
    top: -230,
    right: "16%"
  },
  ambientGoldLow: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: "rgba(133,92,38,0.10)",
    bottom: -230,
    left: -90
  },
  ambientWhite: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255,255,255,0.035)",
    top: "34%",
    right: -140
  },
  backgroundLine: {
    position: "absolute",
    width: 1,
    height: "100%",
    left: "15%",
    backgroundColor: "rgba(255,255,255,0.025)"
  }
});
