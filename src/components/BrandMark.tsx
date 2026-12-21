import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fontFamilies, luxury } from "../theme";

type Props = {
  light?: boolean;
  compact?: boolean;
};

export function BrandMark({ light = false, compact = false }: Props) {
  const titleColor = light ? luxury.goldBright : luxury.background;
  const subColor = light ? "rgba(224,188,101,0.78)" : "#76551F";

  return (
    <View style={styles.row}>
      <LinearGradient
        colors={[luxury.goldPale, luxury.goldBright, luxury.gold, luxury.goldDeep]}
        locations={[0, 0.25, 0.68, 1]}
        start={{ x: 0.12, y: 0.05 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.emblemFrame}
      >
        <View style={styles.emblemInner}>
          <View style={styles.outerRing} />
          <View style={styles.innerRing} />
          <View style={styles.diamond} />
          <View style={styles.centerPoint} />
        </View>
      </LinearGradient>

      {!compact && (
        <View style={styles.copy}>
          <Text style={[styles.wordmark, { color: titleColor }]}>WOLVEX</Text>
          <Text style={[styles.subline, { color: subColor }]}>SOCIAL  /  GCC</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  emblemFrame: {
    width: 48,
    height: 48,
    borderRadius: 16,
    padding: 1.5,
    shadowColor: luxury.gold,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 5
  },
  emblemInner: {
    flex: 1,
    borderRadius: 14.5,
    backgroundColor: luxury.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  outerRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.2,
    borderColor: luxury.goldBright,
    opacity: 0.9
  },
  innerRing: {
    position: "absolute",
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: luxury.gold,
    opacity: 0.7
  },
  diamond: {
    position: "absolute",
    width: 8,
    height: 8,
    backgroundColor: luxury.goldBright,
    transform: [{ rotate: "45deg" }],
    borderRadius: 1
  },
  centerPoint: {
    position: "absolute",
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#FFFFFF"
  },
  copy: {
    gap: 1
  },
  wordmark: {
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 3.2
  },
  subline: {
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2.3
  }
});
