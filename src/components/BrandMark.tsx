import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

type Props = {
  light?: boolean;
  compact?: boolean;
};

export function BrandMark({ light = false, compact = false }: Props) {
  const titleColor = light ? "#FFFFFF" : colors.ink;
  const subColor = light ? "rgba(255,255,255,0.62)" : colors.muted;

  return (
    <View style={styles.row}>
      <View style={styles.symbol}>
        <View style={[styles.dot, styles.redDot]} />
        <View style={[styles.dot, styles.blueDot]} />
        <View style={[styles.dot, styles.goldDot]} />
        <View style={styles.centerDot} />
      </View>
      {!compact && (
        <View style={styles.copy}>
          <Text style={[styles.wordmark, { color: titleColor }]}>SOCIAL PLATFORM</Text>
          <Text style={[styles.subline, { color: subColor }]}>BAHRAIN  •  GCC</Text>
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
  symbol: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center"
  },
  dot: {
    position: "absolute",
    width: 19,
    height: 19,
    borderRadius: 10
  },
  redDot: {
    backgroundColor: colors.red,
    top: 2,
    left: 3
  },
  blueDot: {
    backgroundColor: colors.babyBlueDeep,
    top: 2,
    right: 3
  },
  goldDot: {
    backgroundColor: colors.gold,
    bottom: 2,
    left: 11
  },
  centerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.12)"
  },
  copy: {
    gap: 3
  },
  wordmark: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.6
  },
  subline: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.9
  }
});