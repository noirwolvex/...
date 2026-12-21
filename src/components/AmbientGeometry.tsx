import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View
} from "react-native";

const useNativeDriver = Platform.OS !== "web";

/**
 * Decorative WOLVEX geometry. It sits behind content and never captures input.
 * Motion is slow, low-amplitude, and disabled when the OS requests reduced motion.
 */
export function AmbientGeometry() {
  const drift = useRef(new Animated.Value(0)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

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

  useEffect(() => {
    if (reduceMotion) {
      drift.setValue(0);
      rotation.setValue(0);
      pulse.setValue(0);
      return;
    }

    const floating = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 7600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 7600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );
    const turning = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 38000,
        easing: Easing.linear,
        useNativeDriver
      })
    );
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );

    floating.start();
    turning.start();
    breathing.start();

    return () => {
      floating.stop();
      turning.stop();
      breathing.stop();
    };
  }, [drift, pulse, reduceMotion, rotation]);

  const translateY = drift.interpolate({ inputRange: [0, 1], outputRange: [-13, 13] });
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [8, -8] });
  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.58, 0.92] });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[
          styles.whiteOrbit,
          { opacity, transform: [{ translateY }, { rotate }] }
        ]}
      />
      <Animated.View
        style={[
          styles.maroonFrame,
          { transform: [{ translateX }, { translateY }, { rotate }] }
        ]}
      />
      <Animated.View
        style={[
          styles.maroonOrbit,
          { opacity, transform: [{ translateY }, { scale: opacity }] }
        ]}
      />
      <Animated.View
        style={[
          styles.whiteSquare,
          { transform: [{ translateX }, { rotate }] }
        ]}
      />
      <Animated.View style={[styles.maroonPoint, { opacity }]} />
      <Animated.View style={[styles.whitePoint, { opacity }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  whiteOrbit: {
    position: "absolute",
    width: 184,
    height: 184,
    top: "9%",
    right: "-5%",
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.24)"
  },
  maroonFrame: {
    position: "absolute",
    width: 70,
    height: 70,
    top: "24%",
    left: "6%",
    borderWidth: 1.4,
    borderColor: "rgba(131,27,66,0.82)",
    backgroundColor: "rgba(131,27,66,0.08)"
  },
  maroonOrbit: {
    position: "absolute",
    width: 132,
    height: 132,
    bottom: "12%",
    left: "-4%",
    borderRadius: 70,
    borderWidth: 1.3,
    borderColor: "rgba(131,27,66,0.66)"
  },
  whiteSquare: {
    position: "absolute",
    width: 25,
    height: 25,
    bottom: "22%",
    right: "14%",
    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.42)"
  },
  maroonPoint: {
    position: "absolute",
    width: 8,
    height: 8,
    top: "40%",
    right: "18%",
    borderRadius: 4,
    backgroundColor: "#831B42"
  },
  whitePoint: {
    position: "absolute",
    width: 4,
    height: 4,
    top: "53%",
    left: "15%",
    borderRadius: 2,
    backgroundColor: "#FFFFFF"
  }
});
