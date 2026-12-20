import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { BrandMark } from "../components/BrandMark";
import { colors } from "../theme";

type Props = {
  onComplete: () => void;
  checking?: boolean;
};

export function IntroScreen({ onComplete, checking = false }: Props) {
  const entrance = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const reverseOrbit = useRef(new Animated.Value(0)).current;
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
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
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
      duration: reduceMotion ? 1 : 1050,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true
    });

    const orbitAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.timing(orbit, {
            toValue: 1,
            duration: 22000,
            easing: Easing.linear,
            useNativeDriver: true
          })
        );

    const reverseOrbitAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.timing(reverseOrbit, {
            toValue: 1,
            duration: 34000,
            easing: Easing.linear,
            useNativeDriver: true
          })
        );

    const pulseAnimation = reduceMotion
      ? null
      : Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, {
              toValue: 1,
              duration: 2100,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true
            }),
            Animated.timing(pulse, {
              toValue: 0,
              duration: 2100,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true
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
      pulseAnimation?.stop();
      progressAnimation.stop();
    };
  }, [entrance, orbit, progress, pulse, reduceMotion, reverseOrbit]);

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
    outputRange: [0.92, 1]
  });
  const contentLift = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"]
  });
  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.045]
  });
  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.28, 0.65]
  });

  return (
    <Animated.View style={[styles.root, { opacity: exitOpacity }]}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0B1018", "#151F2D", "#10141D"] as const}
        start={{ x: 0.05, y: 0.08 }}
        end={{ x: 0.95, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.ambientRed} />
      <View style={styles.ambientBlue} />
      <View style={styles.ambientGold} />
      <View pointerEvents="none" style={styles.topHairline} />

      <View style={styles.topRow}>
        <BrandMark light />
        <View style={styles.regionBadge}>
          <View style={styles.regionDot} />
          <Text style={styles.region}>BAHRAIN  /  GCC</Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Animated.View
          style={[
            styles.orbitSystem,
            {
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
          <Animated.View style={[styles.orbitOuter, { transform: [{ rotate: rotation }] }]}>
            <View style={styles.orbitNodeBlue} />
            <View style={styles.orbitNodeGold} />
            <View style={styles.orbitNodeRed} />
          </Animated.View>
          <Animated.View
            style={[
              styles.orbitMiddle,
              { transform: [{ rotate: reverseRotation }] }
            ]}
          >
            <View style={styles.orbitMiddleNode} />
          </Animated.View>
          <View style={styles.orbitInner}>
            <View style={styles.logoCore}>
              <View style={[styles.logoPetal, styles.petalRed]} />
              <View style={[styles.logoPetal, styles.petalBlue]} />
              <View style={[styles.logoPetal, styles.petalGold]} />
              <View style={styles.logoCenter} />
            </View>
          </View>
          <View style={styles.coreGlow} />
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
            <Text style={styles.eyebrow}>A NEW SOCIAL EXPERIENCE</Text>
          </View>
          <Text style={styles.headline}>مساحة واحدة،</Text>
          <Text style={styles.headlineSecond}>مجتمعات بلا حدود.</Text>
          <Text style={styles.description}>
            من البحرين، إلى الخليج، ثم إلى العالم.
          </Text>
          <View style={styles.valueRow}>
            <View style={styles.valueItem}>
              <Text style={styles.valueText}>مجتمعات</Text>
            </View>
            <View style={styles.valueSeparator} />
            <View style={styles.valueItem}>
              <Text style={styles.valueText}>مواهب</Text>
            </View>
            <View style={styles.valueSeparator} />
            <View style={styles.valueItem}>
              <Text style={styles.valueText}>فرص</Text>
            </View>
          </View>
        </Animated.View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.progressMeta}>
          <Text style={styles.progressLabel}>
            {checking ? "PREPARING YOUR SPACE" : "WELCOME TO YOUR SPACE"}
          </Text>
          <Text style={styles.progressNumber}>
            {minimumTimeElapsed ? "100%" : " "}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        {checking ? (
          <View style={styles.loadingState}>
            <Animated.View
              style={[
                styles.loadingDot,
                {
                  opacity: haloOpacity,
                  transform: [{ scale: haloScale }]
                }
              ]}
            />
            <Text style={styles.loadingText}>جارٍ تجهيز تجربتك...</Text>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="الدخول إلى المنصة وتجاوز المقدمة"
            onPress={finish}
            hitSlop={12}
            style={({ pressed }) => [
              styles.skipButton,
              pressed && styles.skipButtonPressed
            ]}
          >
            <Text style={styles.skipText}>الدخول إلى المنصة</Text>
            <Text style={styles.skipArrow}>←</Text>
          </Pressable>
        )}
        <Text style={styles.footer}>ONE COMMUNITY  ·  MANY POSSIBILITIES</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.night,
    overflow: "hidden",
    paddingHorizontal: 28,
    paddingTop: 26,
    paddingBottom: 30
  },
  topHairline: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)"
  },
  ambientRed: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(201,85,96,0.12)",
    top: 180,
    left: -145
  },
  ambientBlue: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(120,182,215,0.13)",
    bottom: 95,
    right: -175
  },
  ambientGold: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(200,169,107,0.075)",
    top: 5,
    right: -90
  },
  topRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 2
  },
  regionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.04)"
  },
  regionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold
  },
  region: {
    color: "rgba(255,255,255,0.58)",
    fontSize: 8,
    letterSpacing: 1.6,
    fontWeight: "800"
  },
  hero: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 12
  },
  orbitSystem: {
    width: 250,
    height: 250,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 34
  },
  halo: {
    position: "absolute",
    width: 178,
    height: 178,
    borderRadius: 89,
    backgroundColor: "rgba(120,182,215,0.11)",
    borderWidth: 1,
    borderColor: "rgba(184,217,236,0.20)"
  },
  orbitOuter: {
    position: "absolute",
    width: 244,
    height: 244,
    borderRadius: 122,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderStyle: "dashed"
  },
  orbitMiddle: {
    position: "absolute",
    width: 194,
    height: 194,
    borderRadius: 97,
    borderWidth: 1,
    borderColor: "rgba(184,217,236,0.28)"
  },
  orbitMiddleNode: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.babyBlue,
    top: 30,
    left: 21
  },
  orbitInner: {
    width: 142,
    height: 142,
    borderRadius: 71,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center"
  },
  logoCore: {
    width: 78,
    height: 78,
    alignItems: "center",
    justifyContent: "center"
  },
  logoPetal: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18
  },
  petalRed: {
    backgroundColor: colors.red,
    top: 2,
    left: 4
  },
  petalBlue: {
    backgroundColor: colors.babyBlueDeep,
    top: 2,
    right: 4
  },
  petalGold: {
    backgroundColor: colors.gold,
    bottom: 2,
    left: 21
  },
  logoCenter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 3,
    borderColor: "#18212D"
  },
  coreGlow: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    opacity: 0.08
  },
  orbitNodeBlue: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.babyBlue,
    top: 25,
    right: 43
  },
  orbitNodeGold: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
    bottom: 19,
    left: 52
  },
  orbitNodeRed: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.red,
    left: 24,
    top: 79
  },
  copy: {
    alignItems: "center",
    width: "100%"
  },
  eyebrowPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(200,169,107,0.10)",
    borderWidth: 1,
    borderColor: "rgba(200,169,107,0.18)",
    marginBottom: 15
  },
  eyebrowDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 8,
    letterSpacing: 2.3,
    fontWeight: "900"
  },
  headline: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "900",
    textAlign: "center",
    writingDirection: "rtl",
    lineHeight: 43
  },
  headlineSecond: {
    color: colors.babyBlue,
    fontSize: 29,
    fontWeight: "900",
    textAlign: "center",
    writingDirection: "rtl",
    lineHeight: 42
  },
  description: {
    color: "rgba(255,255,255,0.64)",
    fontSize: 12,
    marginTop: 13,
    textAlign: "center",
    writingDirection: "rtl"
  },
  valueRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 23,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  valueItem: {
    minWidth: 48,
    alignItems: "center"
  },
  valueText: {
    color: "rgba(255,255,255,0.58)",
    fontSize: 10,
    fontWeight: "700",
    writingDirection: "rtl"
  },
  valueSeparator: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.gold,
    opacity: 0.8
  },
  bottom: {
    alignItems: "center",
    gap: 13
  },
  progressMeta: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  progressLabel: {
    color: "rgba(255,255,255,0.42)",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.7
  },
  progressNumber: {
    minWidth: 30,
    color: "rgba(255,255,255,0.55)",
    fontSize: 8,
    fontWeight: "700",
    textAlign: "right"
  },
  progressTrack: {
    height: 2,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.13)",
    overflow: "hidden",
    borderRadius: 2
  },
  progressFill: {
    height: 2,
    backgroundColor: colors.gold
  },
  skipButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 42,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    backgroundColor: "rgba(255,255,255,0.045)"
  },
  skipButtonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }]
  },
  skipText: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 11,
    fontWeight: "700",
    writingDirection: "rtl"
  },
  skipArrow: {
    color: colors.gold,
    fontSize: 15
  },
  loadingState: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 42
  },
  loadingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold
  },
  loadingText: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 10,
    textAlign: "center",
    writingDirection: "rtl"
  },
  footer: {
    color: "rgba(255,255,255,0.30)",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.7
  }
});
