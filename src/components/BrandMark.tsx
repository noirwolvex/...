import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { fontFamilies, luxury } from "../theme";

type Props = {
  light?: boolean;
  compact?: boolean;
};

export function BrandMark({ light = false, compact = false }: Props) {
  return (
    <View style={styles.row}>
      <View style={[styles.mark, !light && styles.markLight]}>
        <Text style={styles.markLetter}>W</Text>
      </View>
      {!compact && (
        <View style={styles.copy}>
          <Text style={[styles.wordmark, { color: light ? luxury.white : luxury.background }]}>
            WOLVEX
          </Text>
          <Text style={[styles.subline, { color: light ? "rgba(244,241,233,0.52)" : "#77736B" }]}>
            SOCIAL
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
    gap: 11
  },
  mark: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: luxury.gold,
    borderWidth: 1,
    borderColor: "rgba(233,221,190,0.60)"
  },
  markLight: {
    backgroundColor: "#191C21",
    borderColor: "rgba(214,193,142,0.48)"
  },
  markLetter: {
    color: luxury.goldPale,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: "800",
    letterSpacing: -2
  },
  copy: {
    gap: 1
  },
  wordmark: {
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "800",
    letterSpacing: 2.2
  },
  subline: {
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 8,
    fontWeight: "600",
    letterSpacing: 2.8
  }
});
