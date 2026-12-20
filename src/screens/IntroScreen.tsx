import React, { useCallback, useEffect, useRef } from "react";
import {
  Animated,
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
  const progress = useRef(new Animated.Value(0)).current;
  const completed = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    const entranceAnimation = Animated.spring(entrance, {
      toValue: 1,
      speed: 0.8,
      bounciness: 5,
      useNativeDriver: true
    });

    const orbitAnimation = Animated.loop(
      Animated.timing(orbit, {
        toValue: 1,
        duration: 18000,
        useNativeDriver: true
      })
    );

    const progressAnimation = Animated.timing(progress, {
      toValue: 1,
      duration: 4600,
      useNativeDriver: false
    });

    entranceAnimation.start();
    orbitAnimation.start();
    progressAnimation.start();

    const timer = setTimeout(finish, 4800);

    return () => {
      clearTimeout(timer);
      entranceAnimation.stop();
      orbitAnimation.stop();
      progressAnimation.stop();
    };
  }, [entrance, orbit, progress, finish]);

  const rotation = orbit.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });
  const contentOpacity = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });
  const contentScale = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"]
  });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#0D1119", "#151E2B", "#10141D"] as const}
        start={{ x: 0.05, y: 0.1 }}
        end={{ x: 0.95, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.ambientRed} />
      <View style={styles.ambientBlue} />
      <View style={styles.ambientGold} />

      <View style={styles.topRow}>
        <BrandMark light />
        <Text style={styles.region}>BAHRAIN  /  GCC</Text>
      </View>

      <View style={styles.hero}>
        <Animated.View
          style={[
            styles.orbitSystem,
            {
              opacity: contentOpacity,
              transform: [{ scale: contentScale }]
            }
          ]}
        >
          <Animated.View style={[styles.orbitOuter, { transform: [{ rotate: rotation }] }]}>
            <View style={styles.orbitNodeBlue} />
            <View style={styles.orbitNodeGold} />
          </Animated.View>
          <View style={styles.orbitMiddle} />
          <View style={styles.orbitInner}>
            <View style={styles.logoCore}>
              <View style={[styles.logoPetal, styles.petalRed]} />
              <View style={[styles.logoPetal, styles.petalBlue]} />
              <View style={[styles.logoPetal, styles.petalGold]} />
              <View style={styles.logoCenter} />
            </View>
          </View>
          <View style={styles.orbitNodeRed} />
        </Animated.View>

        <Animated.View
          style={[
            styles.copy,
            {
              opacity: contentOpacity,
              transform: [{
                translateY: entrance.interpolate({
                  inputRange: [0, 1],
                  outputRange: [18, 0]
                })
              }]
            }
          ]}
        >
          <Text style={styles.eyebrow}>A NEW SOCIAL EXPERIENCE</Text>
          <Text style={styles.headline}>مساحة واحدة،</Text>
          <Text style={styles.headlineSecond}>مجتمعات بلا حدود.</Text>
          <Text style={styles.description}>
            من البحرين، إلى الخليج، ثم إلى العالم.
          </Text>
        </Animated.View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        {checking ? (
          <Text style={styles.loadingText}>يتم تجهيز مساحتك والتحقق من جلستك...</Text>
        ) : (
          <Pressable accessibilityRole="button" onPress={finish} hitSlop={12}>
            <Text style={styles.skipText}>تجاوز المقدمة</Text>
          </Pressable>
        )}
        <Text style={styles.footer}>ONE COMMUNITY  ·  MANY POSSIBILITIES</Text>
      </View>
    </View>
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
  ambientRed: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(201,85,96,0.13)",
    top: 170,
    left: -130
  },
  ambientBlue: {
    position: "absolute",
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: "rgba(120,182,215,0.12)",
    bottom: 100,
    right: -160
  },
  ambientGold: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(200,169,107,0.08)",
    top: 10,
    right: -80
  },
  topRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 2
  },
  region: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: "700"
  },
  hero: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 16
  },
  orbitSystem: {
    width: 250,
    height: 250,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 44
  },
  orbitOuter: {
    position: "absolute",
    width: 244,
    height: 244,
    borderRadius: 122,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.13)",
    borderStyle: "dashed"
  },
  orbitMiddle: {
    position: "absolute",
    width: 194,
    height: 194,
    borderRadius: 97,
    borderWidth: 1,
    borderColor: "rgba(184,217,236,0.24)"
  },
  orbitInner: {
    width: 142,
    height: 142,
    borderRadius: 71,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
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
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.red,
    left: 24,
    top: 79
  },
  copy: {
    alignItems: "center",
    width: "100%"
  },
  eyebrow: {
    color: colors.gold,
    fontSize: 9,
    letterSpacing: 3,
    fontWeight: "800",
    marginBottom: 18
  },
  headline: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "800",
    textAlign: "center",
    writingDirection: "rtl",
    lineHeight: 43
  },
  headlineSecond: {
    color: colors.babyBlue,
    fontSize: 29,
    fontWeight: "800",
    textAlign: "center",
    writingDirection: "rtl",
    lineHeight: 42
  },
  description: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 13,
    marginTop: 15,
    textAlign: "center",
    writingDirection: "rtl"
  },
  bottom: {
    alignItems: "center",
    gap: 13
  },
  progressTrack: {
    height: 2,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.14)",
    overflow: "hidden",
    borderRadius: 2
  },
  progressFill: {
    height: 2,
    backgroundColor: colors.gold
  },
  skipText: {
    color: "rgba(255,255,255,0.76)",
    fontSize: 12,
    fontWeight: "600",
    padding: 5
  },
  loadingText: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 11,
    textAlign: "center"
  },
  footer: {
    color: "rgba(255,255,255,0.30)",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2
  }
});