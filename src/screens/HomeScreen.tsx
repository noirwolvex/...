import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { BrandMark } from "../components/BrandMark";
import type { AuthUser } from "../auth/contracts";
import { colors, radii } from "../theme";

type Props = {
  user: AuthUser;
  onSignOut: () => void;
};

export function HomeScreen({ user, onSignOut }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <LinearGradient
        colors={["#F7FAFC", "#F2F7FA", "#FBFAF7"] as const}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.header}>
        <BrandMark />
        <Pressable onPress={onSignOut} accessibilityRole="button">
          <Text style={styles.logout}>تسجيل الخروج</Text>
        </Pressable>
      </View>

      <View style={styles.main}>
        <View style={styles.welcomeCard}>
          <View style={styles.accentRow}>
            <View style={[styles.accent, { backgroundColor: colors.red }]} />
            <View style={[styles.accent, { backgroundColor: colors.babyBlueDeep }]} />
            <View style={[styles.accent, { backgroundColor: colors.gold }]} />
          </View>
          <Text style={styles.kicker}>أهلاً بك في مجتمعك</Text>
          <Text style={styles.title}>مرحباً، {user.displayName}</Text>
          <Text style={styles.body}>
            تم تسجيل دخولك بنجاح. هذه مساحة البداية؛ سنبني فيها موجز المحتوى والمجتمعات وبقية التجربة خطوة بخطوة.
          </Text>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>الجلسة محفوظة على هذا الجهاز</Text>
          </View>
        </View>

        <View style={styles.note}>
          <Text style={styles.noteTitle}>من البحرين، إلى الخليج.</Text>
          <Text style={styles.noteBody}>
            الواجهة الرئيسية الحالية نقطة تأسيسية وليست موجز المنصة النهائي.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
    paddingHorizontal: 22
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12
  },
  logout: {
    color: colors.redDeep,
    fontSize: 11,
    fontWeight: "800",
    padding: 8
  },
  main: {
    flex: 1,
    justifyContent: "center",
    gap: 16
  },
  welcomeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.large,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(23,26,34,0.06)",
    shadowColor: "#253347",
    shadowOpacity: 0.06,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2
  },
  accentRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 26
  },
  accent: {
    width: 25,
    height: 4,
    borderRadius: 3
  },
  kicker: {
    color: colors.redDeep,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 9
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "800",
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 12
  },
  body: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 23,
    textAlign: "right",
    writingDirection: "rtl"
  },
  statusPill: {
    marginTop: 24,
    alignSelf: "flex-end",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 7,
    borderRadius: 30,
    backgroundColor: "#EFF7F4",
    paddingVertical: 9,
    paddingHorizontal: 12
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.success
  },
  statusText: {
    color: colors.success,
    fontWeight: "700",
    fontSize: 10,
    writingDirection: "rtl"
  },
  note: {
    backgroundColor: "rgba(184,217,236,0.27)",
    borderRadius: 17,
    padding: 17,
    borderWidth: 1,
    borderColor: "rgba(120,182,215,0.16)"
  },
  noteTitle: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: "800",
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 5
  },
  noteBody: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 19,
    textAlign: "right",
    writingDirection: "rtl"
  }
});