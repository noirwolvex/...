import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from "react-native";

const useNativeDriver = Platform.OS !== "web";

/**
 * Slow, low-contrast geometric motion for the WOLVEX black / gold / maroon identity.
 * Decorative only: it never intercepts touches or carries interaction meaning.
 */
export function AmbientGeometry() {
  const float = useRef(new Animated.Value(0)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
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
      float.setValue(0);
      rotation.setValue(0);
      breathe.setValue(0);
      return;
    }

    const floating = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 7200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 7200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );
    const spinning = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 32000,
        easing: Easing.linear,
        useNativeDriver
      })
    );
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 3800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver
        })
      ])
    );

    floating.start();
    spinning.start();
    breathing.start();

    return () => {
      floating.stop();
      spinning.stop();
      breathing.stop();
    };
  }, [breathe, float, reduceMotion, rotation]);

  const driftY = float.interpolate({
    inputRange: [0, 1],
    outputRange: [-15, 15]
  });
  const driftX = float.interpolate({
    inputRange: [0, 1],
    outputRange: [10, -10]
  });
  const turn = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });
  const pulse = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [0.72, 1]
  });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[
          styles.whiteOrbit,
          { opacity: pulse, transform: [{ translateY: driftY }, { rotate: turn }] }
        ]}
      />
      <Animated.View
        style={[
          styles.maroonSquare,
          { transform: [{ translateX: driftX }, { translateY: driftY }, { rotate: turn }] }
        ]}
      />
      <Animated.View
        style={[
          styles.lowerCircle,
          { opacity: pulse, transform: [{ translateY: driftY }, { scale: pulse }] }
        ]}
      />
      <Animated.View
        style={[
          styles.whiteSquare,
          { transform: [{ translateX: driftX }, { rotate: turn }] }
        ]}
      />
      <Animated.View
        style={[
          styles.maroonDot,
          { opacity: pulse, transform: [{ translateY: driftY }, { scale: pulse }] }
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  whiteOrbit: {
    position: "absolute",
    width: 190,
    height: 190,
    top: "10%",
    right: "-4%",
    borderRadius: 100,
    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.22)"
  },
  maroonSquare: {
    position: "absolute",
    width: 76,
    height: 76,
    top: "22%",
    left: "7%",
    borderWidth: 1.5,
    borderColor: "rgba(132,25,61,0.76)",
    backgroundColor: "rgba(104,15,45,0.10)"
  },
  lowerCircle: {
    position: "absolute",
    width: 126,
    height: 126,
    bottom: "13%",
    left: "-4%",
    borderRadius: 70,
    borderWidth: 1.5,
    borderColor: "rgba(132,25,61,0.66)"
  },
  whiteSquare: {
    position: "absolute",
    width: 27,
    height: 27,
    bottom: "23%",
    right: "13%",
    borderWidth: 1.3,
    borderColor: "rgba(255,255,255,0.40)"
  },
  maroonDot: {
    position: "absolute",
    width: 9,
    height: 9,
    top: "38%",
    right: "18%",
    borderRadius: 5,
    backgroundColor: "#8A1D43"
  }
});
