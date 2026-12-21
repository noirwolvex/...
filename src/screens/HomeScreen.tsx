import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  Platform
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AmbientGeometry } from "../components/AmbientGeometry";
import { BrandMark } from "../components/BrandMark";
import type { AuthUser, UserProfile } from "../auth/contracts";
import { fontFamilies, luxury, radii } from "../theme";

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

const useNativeDriver = Platform.OS !== "web";

export function HomeScreen({ user, profile, onEditProfile, onSignOut }: Props) {
  const entry = useRef(new Animated.Value(0)).current;
  const location = [
    profile.city?.trim(),
    countryNames[profile.countryCode] ?? profile.countryCode
  ].filter(Boolean).join("، ");

  useEffect(() => {
    const animation = Animated.timing(entry, {
      toValue: 1,
      duration: 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver
    });
    animation.start();
    return () => animation.stop();
  }, [entry]);

  const lift = entry.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0]
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#030205", "#09060A", "#030205"] as const}
        style={StyleSheet.absoluteFill}
      />
      <AmbientGeometry />
      <View pointerEvents="none" style={styles.topRule} />

      <View style={styles.page}>
        <View style={styles.header}>
          <BrandMark light />
          <Pressable
            onPress={onSignOut}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
          >
            <Text style={styles.logoutText}>تسجيل الخروج</Text>
          </Pressable>
        </View>

        <Animated.View
          style={[
            styles.main,
            { opacity: entry, transform: [{ translateY: lift }] }
          ]}
        >
          <View style={styles.heading}>
            <Text style={styles.kicker}>مساحتك الشخصية</Text>
            <Text style={styles.title}>مرحباً، {user.displayName}</Text>
            <Text style={styles.subtitle}>
              أصبح لديك الآن حساب في WOLVEX SOCIAL.
            </Text>
          </View>

          <View style={styles.profileCard}>
            <View style={styles.profileCardTop}>
              <View style={styles.status}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>الحساب نشط</Text>
              </View>
              <Text style={styles.cardReference}>PROFILE / 01</Text>
            </View>

            <View style={styles.identity}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>
                  {(user.displayName.trim()[0] ?? "W").toUpperCase()}
                </Text>
              </View>
              <View style={styles.identityCopy}>
                <Text style={styles.displayName}>{user.displayName}</Text>
                <Text style={styles.username}>@{profile.username}</Text>
              </View>
            </View>

            <Text style={styles.bio}>
              {profile.bio?.trim() || "لم تضف نبذة تعريفية بعد."}
            </Text>

            <View style={styles.divider} />

            <View style={styles.details}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>الموقع</Text>
                <Text style={styles.detailValue}>{location || "غير محدد"}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>الخصوصية</Text>
                <Text style={styles.detailValue}>
                  {profile.accountVisibility === "private" ? "حساب خاص" : "حساب عام"}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>اللغة</Text>
                <Text style={styles.detailValue}>
                  {profile.preferredLanguage === "en" ? "English" : "العربية"}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={onEditProfile}
            accessibilityRole="button"
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Text style={styles.editButtonText}>تعديل الملف الشخصي</Text>
            <Text style={styles.editButtonHint}>الاسم، النبذة، الموقع، والخصوصية</Text>
            <View style={styles.editButtonRule} />
          </Pressable>

          <View style={styles.note}>
            <Text style={styles.noteLabel}>WOLVEX SOCIAL</Text>
            <Text style={styles.noteTitle}>من البحرين، إلى الخليج.</Text>
            <Text style={styles.noteBody}>
              هذه بداية إعداد حسابك. ستظهر ميزات المجتمع والمحتوى عند اكتمال تطويرها.
            </Text>
          </View>
        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>WOLVEX SOCIAL</Text>
          <View style={styles.footerDot} />
          <Text style={styles.footerText}>YOUR SPACE, YOUR PEOPLE</Text>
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
  topRule: {
    position: "absolute",
    top: 0,
    left: 30,
    right: 30,
    height: 1,
    backgroundColor: "rgba(237,199,99,0.23)"
  },
  page: {
    flex: 1,
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 15
  },
  header: {
    minHeight: 54,
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center"
  },
  logoutButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(117,19,52,0.20)"
  },
  logoutText: {
    color: "rgba(224,188,101,0.72)",
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9
  },
  pressed: {
    opacity: 0.78
  },
  main: {
    flex: 1,
    justifyContent: "center",
    gap: 17,
    paddingVertical: 25
  },
  heading: {
    alignItems: "flex-end",
    gap: 6
  },
  kicker: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 11
  },
  title: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 31,
    lineHeight: 46,
    textAlign: "right",
    writingDirection: "rtl"
  },
  subtitle: {
    color: "rgba(224,188,101,0.59)",
    fontFamily: fontFamilies.arabic,
    fontSize: 11,
    lineHeight: 20,
    textAlign: "right",
    writingDirection: "rtl"
  },
  profileCard: {
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: "rgba(237,199,99,0.20)",
    backgroundColor: "rgba(11,7,12,0.95)",
    padding: 25
  },
  profileCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 26
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: luxury.success
  },
  statusText: {
    color: luxury.success,
    fontFamily: fontFamilies.arabicMedium,
    fontSize: 9
  },
  cardReference: {
    color: "rgba(237,199,99,0.53)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 8,
    letterSpacing: 1.3
  },
  identity: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 15
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: luxury.maroon
  },
  avatarLetter: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 27
  },
  identityCopy: {
    flex: 1,
    alignItems: "flex-end",
    gap: 5
  },
  displayName: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicBold,
    fontSize: 22,
    textAlign: "right",
    writingDirection: "rtl"
  },
  username: {
    color: luxury.goldBright,
    fontFamily: fontFamilies.latinMedium,
    fontSize: 10
  },
  bio: {
    color: "rgba(224,188,101,0.67)",
    fontFamily: fontFamilies.arabic,
    fontSize: 11,
    lineHeight: 21,
    textAlign: "right",
    writingDirection: "rtl",
    marginTop: 18
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.085)",
    marginVertical: 22
  },
  details: {
    flexDirection: "row-reverse",
    gap: 18
  },
  detailItem: {
    flex: 1,
    alignItems: "flex-end",
    gap: 6
  },
  detailLabel: {
    color: "rgba(224,188,101,0.42)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9
  },
  detailValue: {
    color: luxury.whiteSoft,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 10,
    textAlign: "right",
    writingDirection: "rtl"
  },
  editButton: {
    minHeight: 70,
    position: "relative",
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 5,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(117,19,52,0.17)",
    paddingHorizontal: 19,
    paddingVertical: 13
  },
  editButtonText: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 11
  },
  editButtonHint: {
    color: "rgba(224,188,101,0.49)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9
  },
  editButtonRule: {
    position: "absolute",
    right: 0,
    top: 15,
    bottom: 15,
    width: 2,
    backgroundColor: luxury.gold
  },
  note: {
    alignItems: "flex-end",
    borderRightWidth: 1,
    borderRightColor: "rgba(237,199,99,0.45)",
    paddingRight: 16,
    gap: 5
  },
  noteLabel: {
    color: "rgba(237,199,99,0.66)",
    fontFamily: fontFamilies.latinSemiBold,
    fontSize: 7,
    letterSpacing: 1.6
  },
  noteTitle: {
    color: luxury.white,
    fontFamily: fontFamilies.arabicSemiBold,
    fontSize: 13
  },
  noteBody: {
    color: "rgba(224,188,101,0.47)",
    fontFamily: fontFamilies.arabic,
    fontSize: 9,
    lineHeight: 18,
    textAlign: "right",
    writingDirection: "rtl"
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  footerText: {
    color: "rgba(224,188,101,0.27)",
    fontFamily: fontFamilies.latinMedium,
    fontSize: 7,
    letterSpacing: 1.2
  },
  footerDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(237,199,99,0.60)"
  }
});
