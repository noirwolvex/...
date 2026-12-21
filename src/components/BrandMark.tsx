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
          <Text style={[styles.wordmark, { color: light ? luxury.goldBright : luxury.goldDeep }]}>
            WOLVEX
          </Text>
          <Text style={styles.subline}>SOCIAL</Text>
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
  mark: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: luxury.maroonDeep,
    borderWidth: 1,
    borderColor: "rgba(242,212,119,0.64)",
    shadowColor: luxury.maroon,
    shadowOpacity: 0.34,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5
  },
  markLight: {
    backgroundColor: "#090609",
    borderColor: "rgba(255,255,255,0.32)"
  },
  markLetter: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinExtraBold,
    fontSize: 27,
    lineHeight: 32,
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
    letterSpacing: 2.5
  },
  subline: {
    color: "rgba(242,212,119,0.62)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 8,
    fontWeight: "600",
    letterSpacing: 3.1
  }
});
