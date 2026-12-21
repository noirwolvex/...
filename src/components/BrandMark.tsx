import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fontFamilies, luxury } from "../theme";

type Props = {
  light?: boolean;
  compact?: boolean;
};

export function BrandMark({ light = false, compact = false }: Props) {
  return (
    <View style={styles.row}>
      <LinearGradient
        colors={[luxury.goldPale, luxury.goldBright, luxury.gold, luxury.goldDeep]}
        locations={[0, 0.3, 0.72, 1]}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 0.92, y: 1 }}
        style={styles.emblemFrame}
      >
        <View style={styles.emblemCore}>
          <View style={styles.emblemHalo} />
          <Text style={styles.emblemLetter}>W</Text>
          <View style={styles.emblemSpark} />
        </View>
      </LinearGradient>

      {!compact && (
        <View style={styles.copy}>
          <Text style={[styles.wordmark, { color: light ? luxury.white : luxury.background }]}>
            WOLVEX
          </Text>
          <Text style={[styles.subline, { color: light ? "rgba(248,247,242,0.55)" : "#77746D" }]}>
            SOCIAL  /  GCC
          </Text>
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
    width: 50,
    height: 50,
    borderRadius: 16,
    padding: 1.5,
    shadowColor: luxury.gold,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
    elevation: 7
  },
  emblemCore: {
    flex: 1,
    borderRadius: 14.5,
    backgroundColor: luxury.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)"
  },
  emblemHalo: {
    position: "absolute",
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.32)"
  },
  emblemLetter: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 27,
    lineHeight: 31,
    fontWeight: "800",
    letterSpacing: -2,
    textShadowColor: "rgba(242,221,169,0.65)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12
  },
  emblemSpark: {
    position: "absolute",
    width: 5,
    height: 5,
    right: 8,
    top: 8,
    backgroundColor: luxury.goldPale,
    borderRadius: 1,
    transform: [{ rotate: "45deg" }]
  },
  copy: {
    gap: 1
  },
  wordmark: {
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 3.5
  },
  subline: {
    fontFamily: fontFamilies.latinBold,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2.4
  }
});
