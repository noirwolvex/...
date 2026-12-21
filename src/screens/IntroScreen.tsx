import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AmbientGeometry } from "../components/AmbientGeometry";
import { BrandMark } from "../components/BrandMark";
import { fontFamilies, luxury, radii } from "../theme";

type Props = {
  onComplete: () => void;
  checking?: boolean;
};

const useNativeDriver = Platform.OS !== "web";

export function IntroScreen({ onComplete, checking = false }: Props) {
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const entrance = useRef(new Animated.Value(0)).current;
  const accent = useRef(new Animated.Value(0)).current;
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
      duration: 320,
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
    const reveal = Animated.timing(entrance, {
      toValue: 1,
      duration: reduceMotion ? 1 : 1050,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });

    const accentReveal = Animated.timing(accent, {
      toValue: 1,
      duration: reduceMotion ? 1 : 850,
      delay: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    });

    const loadingProgress = Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 1 : 3300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false
    });

    reveal.start();
    accentReveal.start();
    loadingProgress.start();

    const minimumTimer = setTimeout(
      () => setMinimumTimeElapsed(true),
      reduceMotion ? 250 : 3300
    );

    return () => {
      clearTimeout(minimumTimer);
      reveal.stop();
      accentReveal.stop();
      loadingProgress.stop();
    };
  }, [accent, entrance, progress, reduceMotion]);

  const opacity = entrance;
  const lift = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0]
  });
  const accentWidth = accent.interpolate({
    inputRange: [0, 1],
    outputRange: [0, compact ? 58 : 88]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"]
  });

  return (
    <Animated.View style={[styles.root, { opacity: exitOpacity }]}>
      <LinearGradient
        colors={["#030205", "#08060A", "#030205"] as const}
        start={{ x: 0.04, y: 0 }}
        end={{ x: 0.94, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <AmbientGeometry />
      <View pointerEvents="none" style={styles.topLine} />
      <View pointerEvents="none" style={styles.leftRule} />

      <View style={styles.page}>
        <Animated.View
          style={[
            styles.header,
            { opacity, transform: [{ translateY: lift }] }
          ]}
        >
          <BrandMark light />
          <View style={styles.headerMeta}>
            <View style={styles.headerDot} />
            <Text style={styles.headerText}>BAHRAIN · GCC</Text>
          </View>
        </Animated.View>

        <View style={[styles.hero, compact && styles.heroCompact]}>
          <Animated.View
            style={[
              styles.heroCopy,
              { opacity, transform: [{ translateY: lift }] }
            ]}
          >
            <Text style={styles.eyebrow}>WOLVEX SOCIAL / 001</Text>
            <Text style={[styles.headline, compact && styles.headlineCompact]}>
              مساحتك.
              {"\n"}
              <Text style={styles.headlineGold}>مجتمعك.</Text>
            </Text>
            <Animated.View style={[styles.accentRule, { width: accentWidth }]} />
            <Text style={styles.description}>
              مساحة تجمع الأشخاص حول ما يحبّونه، وتقرّب المجتمعات التي تصنع الفرق.
            </Text>
            <Text style={styles.tagline}>من البحرين، إلى الخليج.</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.sideNote,
              { opacity, transform: [{ translateY: lift }] }
            ]}
          >
            <Text style={styles.sideNoteNumber}>01</Text>
            <View style={styles.sideNoteRule} />
            <Text style={styles.sideNoteText}>CONNECT WITH PURPOSE</Text>
          </Animated.View>
        </View>

        <View style={styles.bottom}>
          <View style={styles.progressMeta}>
            <Text style={styles.progressLabel}>
              {checking ? "جارٍ التحقق من جلستك" : "تهيئة مساحتك"}
            </Text>
            <Text style={styles.progressNumber}>
              {minimumTimeElapsed ? "100%" : " "}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          {checking ? (
            <View style={styles.loadingRow}>
              <View style={styles.loadingDot} />
              <Text style={styles.loadingText}>يتم تجهيز التجربة...</Text>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="متابعة إلى WOLVEX"
              onPress={finish}
              style={({ pressed }) => [
                styles.continueButton,
                pressed && styles.continueButtonPressed
              ]}
            >
              <Text style={styles.continueText}>متابعة</Text>
              <Text style={styles.continueArrow}>←</Text>
            </Pressable>
          )}

          <Text style={styles.footer}>WOLVEX SOCIAL</Text>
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
    paddingHorizontal: 34,
    paddingTop: 28,
    paddingBottom: 24
  },
  page: {
    flex: 1,
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    justifyContent: "space-between"
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 34,
    right: 34,
    height: 1,
    backgroundColor: "rgba(237,199,99,0.25)"
  },
  leftRule: {
    position: "absolute",
    top: "17%",
    bottom: "17%",
    left: 34,
    width: 1,
    backgroundColor: "rgba(255,255,255,0.075)"
  },
  header: {
    minHeight: 54,
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center"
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
  headerText: {
    color: "rgba(224,188,101,0.48)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 8,
    letterSpacing: 1.5
  },
  hero: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 44
  },
  heroCompact: {
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingHorizontal: 0
  },
  heroCopy: {
    maxWidth: 750,
    alignItems: "flex-end"
  },
  eyebrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 9,
    letterSpacing: 1.8,
    marginBottom: 21
  },
  headline: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 62,
    lineHeight: 91,
    textAlign: "right",
    writingDirection: "rtl"
  },
  headlineCompact: {
    fontSize: 43,
    lineHeight: 65
  },
  headlineGold: {
    color: luxury.goldBright
  },
  accentRule: {
    height: 2,
    backgroundColor: luxury.gold,
    alignSelf: "flex-end",
    marginTop: 16,
    marginBottom: 22
  },
  description: {
    maxWidth: 460,
    color: "rgba(224,188,101,0.66)",
    fontFamily: fontFamilies.arabic,
    fontSize: 14,
    lineHeight: 28,
    textAlign: "right",
    writingDirection: "rtl"
  },
  tagline: {
    color: "rgba(237,199,99,0.72)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11,
    marginTop: 25,
    textAlign: "right",
    writingDirection: "rtl"
  },
  sideNote: {
    alignItems: "center",
    gap: 14,
    alignSelf: "center",
    marginLeft: 20
  },
  sideNoteCompact: {
    display: "none"
  },
  sideNoteNumber: {
    color: "rgba(237,199,99,0.76)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 11,
    letterSpacing: 1.5
  },
  sideNoteRule: {
    width: 1,
    height: 72,
    backgroundColor: "rgba(237,199,99,0.40)"
  },
  sideNoteText: {
    color: "rgba(224,188,101,0.32)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 7,
    letterSpacing: 1.5,
    transform: [{ rotate: "-90deg" }],
    width: 140,
    textAlign: "center"
  },
  bottom: {
    width: "100%",
    maxWidth: 580,
    alignSelf: "center",
    gap: 12
  },
  progressMeta: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between"
  },
  progressLabel: {
    color: "rgba(224,188,101,0.54)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9
  },
  progressNumber: {
    color: "rgba(237,199,99,0.56)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 8
  },
  progressTrack: {
    height: 2,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.10)",
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    backgroundColor: luxury.goldBright
  },
  loadingRow: {
    minHeight: 40,
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.07)"
  },
  loadingDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: luxury.goldBright
  },
  loadingText: {
    color: "rgba(224,188,101,0.62)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  continueButton: {
    minHeight: 48,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    borderRadius: radii.small,
    backgroundColor: luxury.maroon,
    alignSelf: "center",
    paddingHorizontal: 30,
    minWidth: 150
  },
  continueButtonPressed: {
    opacity: 0.83
  },
  continueText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 11
  },
  continueArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinMedium,
    fontSize: 15
  },
  footer: {
    color: "rgba(224,188,101,0.27)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 7,
    letterSpacing: 2.1,
    textAlign: "center",
    marginTop: 8
  }
});
