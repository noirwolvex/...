import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { BrandMark } from "../components/BrandMark";
import type { AuthUser, UserProfile } from "../auth/contracts";
import { fontFamilies, luxury } from "../theme";

type Props = {
  user: AuthUser;
  profile: UserProfile;
  onEditProfile: () => void;
  onSignOut: () => void;
};

const countryNames: Record<string, string> = {
  BH: "البحرين",
  SA: "السعودية",
  KW: "الكويت",
  AE: "الإمارات",
  QA: "قطر",
  OM: "عُمان"
};

export function HomeScreen({ user, profile, onEditProfile, onSignOut }: Props) {
  const location = [
    profile.city?.trim(),
    countryNames[profile.countryCode] ?? profile.countryCode
  ].filter(Boolean).join("، ");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#050609", "#0D1017", "#08090D"] as const}
        start={{ x: 0.06, y: 0 }}
        end={{ x: 0.94, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.goldGlow} />
      <View pointerEvents="none" style={styles.sideLight} />

      <View style={styles.shell}>
        <View style={styles.header}>
          <BrandMark light />
          <Pressable
            onPress={onSignOut}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
          >
            <Text style={styles.logout}>تسجيل الخروج</Text>
            <Text style={styles.logoutArrow}>↗</Text>
          </Pressable>
        </View>

        <View style={styles.main}>
          <View style={styles.kickerRow}>
            <View style={styles.kickerLine} />
            <Text style={styles.kicker}>مساحتك الشخصية</Text>
          </View>

          <BlurView tint="dark" intensity={42} style={styles.welcomeCard}>
            <LinearGradient
              colors={["rgba(255,255,255,0.10)", "rgba(255,255,255,0.025)"] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View pointerEvents="none" style={styles.cardGoldGlow} />
            <View style={styles.cardTopLine} />

            <View style={styles.welcomeCardContent}>
              <View style={styles.welcomeMeta}>
                <View style={styles.accountStatus}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>الحساب جاهز</Text>
                </View>
                <Text style={styles.cardIndex}>W / 001</Text>
              </View>

              <View style={styles.identityRow}>
                <View style={styles.avatarFrame}>
                  <LinearGradient
                    colors={[luxury.goldPale, luxury.gold, luxury.goldDeep] as const}
                    style={styles.avatar}
                  >
                    <Text style={styles.avatarLetter}>
                      {(user.displayName.trim()[0] ?? "W").toUpperCase()}
                    </Text>
                  </LinearGradient>
                </View>
                <View style={styles.identityCopy}>
                  <Text style={styles.greeting}>أهلاً بك في WOLVEX</Text>
                  <Text style={styles.title}>مرحباً، {user.displayName}</Text>
                  <Text style={styles.username}>@{profile.username}</Text>
                </View>
              </View>

              {profile.bio ? (
                <Text style={styles.bio}>{profile.bio}</Text>
              ) : (
                <Text style={styles.bioEmpty}>
                  أضف نبذة قصيرة تعرّف بها المجتمع على اهتماماتك.
                </Text>
              )}

              <View style={styles.cardDivider} />

              <View style={styles.detailRow}>
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>الموقع</Text>
                  <Text style={styles.detailValue}>{location || "لم يحدد بعد"}</Text>
                </View>
                <View style={styles.detailDivider} />
                <View style={styles.detailBlock}>
                  <Text style={styles.detailLabel}>خصوصية الحساب</Text>
                  <Text style={styles.detailValue}>
                    {profile.accountVisibility === "private" ? "خاص" : "عام"}
                  </Text>
                </View>
              </View>
            </View>
          </BlurView>

          <Pressable
            onPress={onEditProfile}
            accessibilityRole="button"
            style={({ pressed }) => [styles.profileAction, pressed && styles.pressed]}
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>✦</Text>
            </View>
            <View style={styles.actionCopy}>
              <Text style={styles.actionTitle}>تخصيص ملفك الشخصي</Text>
              <Text style={styles.actionHint}>عدّل الاسم والنبذة والموقع والخصوصية.</Text>
            </View>
            <Text style={styles.actionArrow}>←</Text>
          </Pressable>

          <View style={styles.nextStepCard}>
            <View style={styles.nextStepTop}>
              <Text style={styles.nextStepEyebrow}>المرحلة القادمة</Text>
              <View style={styles.nextStepMark}>
                <Text style={styles.nextStepMarkText}>02</Text>
              </View>
            </View>
            <Text style={styles.nextStepTitle}>المجتمع يبدأ من هنا.</Text>
            <Text style={styles.nextStepBody}>
              تم تجهيز حسابك وهويتك. ستُبنى مساحة الموجز والمجتمعات والتواصل على هذه الأساسيات.
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>WOLVEX SOCIAL  ·  BUILT FOR THE GCC</Text>
          <View style={styles.footerLine} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: luxury.background
  },
  goldGlow: {
    position: "absolute",
    width: 520,
    height: 520,
    borderRadius: 260,
    top: -320,
    right: "10%",
    backgroundColor: "rgba(201,164,95,0.12)"
  },
  sideLight: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: 200,
    bottom: -300,
    left: -150,
    backgroundColor: "rgba(242,221,169,0.04)"
  },
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 1040,
    alignSelf: "center",
    paddingHorizontal: 26,
    paddingTop: 18,
    paddingBottom: 16
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 58
  },
  logoutButton: {
    minHeight: 40,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.19)",
    backgroundColor: "rgba(255,255,255,0.035)"
  },
  logout: {
    color: "rgba(248,247,242,0.76)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 10
  },
  logoutArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 13
  },
  main: {
    flex: 1,
    justifyContent: "center",
    gap: 16,
    paddingVertical: 22
  },
  kickerRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-end",
    marginBottom: 1
  },
  kickerLine: {
    width: 25,
    height: 1,
    backgroundColor: luxury.gold
  },
  kicker: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 12
  },
  welcomeCard: {
    width: "100%",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.24)",
    backgroundColor: "rgba(15,18,24,0.88)",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOpacity: 0.42,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
    elevation: 12
  },
  cardGoldGlow: {
    position: "absolute",
    width: 350,
    height: 240,
    borderRadius: 175,
    top: -155,
    right: -65,
    backgroundColor: "rgba(201,164,95,0.09)"
  },
  cardTopLine: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(255,247,226,0.44)"
  },
  welcomeCardContent: {
    padding: 27
  },
  welcomeMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 27
  },
  accountStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(139,201,166,0.20)",
    backgroundColor: "rgba(139,201,166,0.07)"
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.success
  },
  statusText: {
    color: luxury.success,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 9
  },
  cardIndex: {
    color: "rgba(242,221,169,0.58)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 9,
    letterSpacing: 1.3
  },
  identityRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 17
  },
  avatarFrame: {
    width: 74,
    height: 74,
    borderRadius: 24,
    padding: 1.5,
    shadowColor: luxury.gold,
    shadowOpacity: 0.24,
    shadowRadius: 13,
    elevation: 5
  },
  avatar: {
    flex: 1,
    borderRadius: 22.5,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarLetter: {
    color: "#21190D",
    fontFamily: fontFamilies.arabicBold,
    fontSize: 32
  },
  identityCopy: {
    flex: 1,
    alignItems: "flex-end",
    gap: 5
  },
  greeting: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11
  },
  title: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 28,
    lineHeight: 40,
    textAlign: "right",
    writingDirection: "rtl"
  },
  username: {
    color: "rgba(242,221,169,0.68)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 11
  },
  bio: {
    color: "rgba(231,226,215,0.76)",
    fontFamily: fontFamilies.arabic,
    fontSize: 12,
    lineHeight: 22,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 19
  },
  bioEmpty: {
    color: "rgba(231,226,215,0.43)",
    fontFamily: fontFamilies.arabic,
    fontSize: 11,
    lineHeight: 21,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 19
  },
  cardDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.09)",
    marginVertical: 22
  },
  detailRow: {
    flexDirection: "row-reverse",
    alignItems: "center"
  },
  detailBlock: {
    flex: 1,
    alignItems: "flex-end",
    gap: 6
  },
  detailDivider: {
    width: 1,
    height: 34,
    backgroundColor: "rgba(255,255,255,0.10)",
    marginHorizontal: 20
  },
  detailLabel: {
    color: "rgba(231,226,215,0.45)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9
  },
  detailValue: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11,
    textAlign: "right",
    writingDirection: "rtl"
  },
  profileAction: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 13,
    minHeight: 75,
    paddingHorizontal: 17,
    paddingVertical: 13,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.19)",
    backgroundColor: "rgba(255,255,255,0.045)"
  },
  pressed: {
    opacity: 0.78
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(201,164,95,0.16)",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.18)"
  },
  actionIconText: {
    color: luxury.goldBright,
    fontSize: 17
  },
  actionCopy: {
    flex: 1,
    alignItems: "flex-end",
    gap: 4
  },
  actionTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 12
  },
  actionHint: {
    color: "rgba(231,226,215,0.54)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    textAlign: "right",
    writingDirection: "rtl"
  },
  actionArrow: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 19
  },
  nextStepCard: {
    paddingHorizontal: 20,
    paddingVertical: 17,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.075)",
    backgroundColor: "rgba(255,255,255,0.025)"
  },
  nextStepTop: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8
  },
  nextStepEyebrow: {
    color: "rgba(242,221,169,0.72)",
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 10
  },
  nextStepMark: {
    width: 30,
    height: 25,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(242,221,169,0.20)"
  },
  nextStepMarkText: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinBold,
    fontSize: 9
  },
  nextStepTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 15,
    textAlign: "right",
    writingDirection: "rtl"
  },
  nextStepBody: {
    color: "rgba(231,226,215,0.54)",
    fontFamily: fontFamilies.arabic,
    fontSize: 10,
    lineHeight: 20,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 5
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12
  },
  footerLine: {
    width: 24,
    height: 1,
    backgroundColor: "rgba(242,221,169,0.20)"
  },
  footerText: {
    color: "rgba(231,226,215,0.28)",
    fontFamily: fontFamilies.latinBold,
    fontSize: 7,
    letterSpacing: 1.2
  }
});
