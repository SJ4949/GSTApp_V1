import CachedImage from "@/components/CachedImage";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { apiSlice, useGetBusinessDocumentsQuery, useGetProfileQuery, useGetTemplatesQuery } from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useSignOut } from "@/lib/useSignOut";
import {
  font,
  headerGradient,
  motion,
  radius,
  space,
  ThemeMode,
  useTheme,
} from "@/theme";
import React from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

const PROFILE_ROWS: Array<
  | { section: string }
  | { icon: IconName; title: string; sub: string; warn?: boolean; danger?: boolean; nav?: string }
> = [
  { section: "Account" },
  { icon: "hotel", title: "Business Profile", sub: "Edit name, bio, logo, cover photo", nav: "profile-edit" },
  { icon: "phone", title: "Contact Details", sub: "Phone, email, WhatsApp, website", nav: "contact-details" },
  { icon: "mappin", title: "Areas of Operation", sub: "Map-based region selector · 8 regions", nav: "areas-operation" },
  { icon: "globe", title: "Social Links", sub: "Website, Instagram, Facebook", nav: "social-links" },
  { section: "Finance" },
  { icon: "card", title: "Payment Details", sub: "UPI, bank account, GST", nav: "payment-details" },
  { icon: "file", title: "Documents & Licences", sub: "1 document expiring in 28 days", warn: true, nav: "documents" },
  { icon: "receipt", title: "Payout History", sub: "All settlements & pending amounts" },
  { section: "Settings" },
  { icon: "notifications", title: "Notification Preferences", sub: "Push & email settings per type", nav: "notification-prefs" },
  { icon: "robot", title: "AI Reply Settings", sub: "Auto-reply · 5 templates saved", nav: "ai-reply-settings" },
  { icon: "translate", title: "Language & Currency", sub: "English · INR", nav: "language-currency" },
  { icon: "lock", title: "Account Security", sub: "Password, 2FA, active sessions", nav: "account-security" },
  { icon: "signout", title: "Sign Out", sub: "Himalayan Ventures", danger: true },
];

const THEME_MODES: { key: ThemeMode; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "system", label: "System" },
  { key: "dark", label: "Dark" },
];

/** Light / System / Dark segmented control — applies instantly, persists. */
function AppearanceRow() {
  const { t, mode, setMode } = useTheme();
  return (
    <GlassCard
      padded={false}
      style={{ padding: 11, marginBottom: 7, flexDirection: "row", alignItems: "center", gap: 9 }}
    >
      <View
        style={{
          width: 32, height: 32, borderRadius: radius.sm,
          backgroundColor: t.accentDim, alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name="appearance" size={16} color={t.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>Appearance</Text>
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
          Follows your phone by default
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row", backgroundColor: t.glass, borderWidth: 1,
          borderColor: t.line, borderRadius: radius.sm, padding: 2, gap: 2,
        }}
      >
        {THEME_MODES.map((m) => (
          <TouchableOpacity
            key={m.key}
            onPress={() => setMode(m.key)}
            style={{
              paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.xs,
              backgroundColor: mode === m.key ? t.accent : "transparent",
            }}
          >
            <Text
              style={{
                fontSize: 9.5, fontFamily: font.bodyBold,
                color: mode === m.key ? t.onAccent : t.muted,
              }}
            >
              {m.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </GlassCard>
  );
}

export default function ProfileScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const dispatch = useAppDispatch();
  const signOut = useSignOut();
  const { t } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const businessName = user?.businessName ?? user?.name ?? "My Business";
  const email = user?.email ?? "";

  async function handleSignOut() {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            dispatch(apiSlice.util.resetApiState());
            // Revokes the refresh token, clears persisted auth, resets state.
            await signOut();
          },
        },
      ]
    );
  }

  const { data: profileData } = useGetProfileQuery();
  const { data: docsData } = useGetBusinessDocumentsQuery();
  const { data: templatesData } = useGetTemplatesQuery();

  const regionCount = (profileData?.data?.settings?.areasOfOperation ?? []).length;
  const docCount = (docsData?.data ?? []).length;
  const templateCount = (templatesData?.data ?? []).length;
  const langName = profileData?.data?.settings?.languageCurrency?.language ?? "English";
  const currName = profileData?.data?.settings?.languageCurrency?.currency ?? "INR";

  const profileRows = PROFILE_ROWS.map((row: any) => {
    if (!("title" in row)) return row;
    if (row.danger) return { ...row, sub: businessName };
    if (row.nav === "areas-operation")
      return { ...row, sub: regionCount > 0 ? `${regionCount} region${regionCount !== 1 ? "s" : ""} selected` : "No regions selected" };
    if (row.nav === "documents")
      return { ...row, sub: docCount > 0 ? `${docCount} document${docCount !== 1 ? "s" : ""} uploaded` : "No documents uploaded", warn: false };
    if (row.nav === "ai-reply-settings")
      return { ...row, sub: templateCount > 0 ? `Auto-reply · ${templateCount} template${templateCount !== 1 ? "s" : ""} saved` : "Configure auto-reply" };
    if (row.nav === "language-currency")
      return { ...row, sub: `${langName} · ${currName}` };
    return row;
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      {/* ── Header ── */}
      <GradientHeader safeTop={false} style={{ paddingBottom: 22 }}>
        <View style={{ height: 30 }} />
        <View style={{ alignItems: "center", marginBottom: 10 }}>
          <View
            style={{
              width: 68, height: 68, borderRadius: 34,
              backgroundColor: headerGradient.glowCool,
              alignItems: "center", justifyContent: "center",
              borderWidth: 3, borderColor: "#4FD9E8", overflow: "hidden",
            }}
          >
            {user?.avatarUrl ? (
              <CachedImage uri={user.avatarUrl} style={{ width: 68, height: 68, borderRadius: 34 }} />
            ) : (
              <Text style={{ fontSize: 22, fontFamily: font.display, color: "#BFEFF7" }}>
                {businessName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2)}
              </Text>
            )}
            <View
              style={{
                position: "absolute", bottom: 0, right: 0, width: 22, height: 22,
                backgroundColor: "#4FD9E8", borderRadius: 11,
                alignItems: "center", justifyContent: "center",
                borderWidth: 2, borderColor: headerGradient.colors[1],
              }}
            >
              <Icon name="settings" size={11} color="#06212B" weight="fill" />
            </View>
          </View>
        </View>
        <Text
          style={{
            fontSize: 16.5, fontFamily: font.display, color: headerGradient.text,
            textAlign: "center", marginBottom: 3,
          }}
        >
          {businessName}
        </Text>
        <Text
          style={{
            fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText,
            textAlign: "center", marginBottom: 8,
          }}
        >
          {email}
        </Text>
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <View
            style={{
              flexDirection: "row", alignItems: "center", gap: 4,
              backgroundColor: "rgba(61,220,151,0.16)",
              borderWidth: 1, borderColor: "rgba(61,220,151,0.4)",
              borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3,
            }}
          >
            <Icon name="check" size={10} color="#3DDC97" weight="bold" />
            <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: "#3DDC97" }}>
              Verified Business
            </Text>
          </View>
        </View>
      </GradientHeader>

      {/* ── Cover image ──
          Sits on the same 16pt gutter as the Plan card and settings rows
          below it; it used to be a 60pt band on a 10pt gutter, which read as
          a stray strip rather than part of the profile. */}
      <Reveal>
        <View style={{ paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: 4 }}>
          <PressableScale
            onPress={() => onNavigate?.("profile-edit")}
            style={{
              height: 96, backgroundColor: t.imagePlaceholder, borderRadius: radius.lg,
              borderWidth: 1, borderColor: t.line,
              overflow: "hidden",
            }}
          >
            {user?.coverUrl ? (
              <CachedImage
                uri={user.coverUrl}
                style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
              />
            ) : (
              <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 4 }}>
                <Icon name="image" size={22} color={t.faint} />
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.faint }}>
                  Add a cover photo
                </Text>
              </View>
            )}
            <View
              style={{
                position: "absolute", top: 8, right: 8,
                flexDirection: "row", alignItems: "center", gap: 5,
                backgroundColor: "rgba(10,15,29,0.62)", borderRadius: 6,
                paddingHorizontal: 9, paddingVertical: 5,
              }}
            >
              <Icon name="camera" size={12} color="#fff" />
              <Text style={{ fontSize: 10.5, fontFamily: font.bodySemi, color: "#fff" }}>
                {user?.coverUrl ? "Edit cover" : "Add cover"}
              </Text>
            </View>
          </PressableScale>
        </View>
      </Reveal>

      {/* ── Plan card — stays slate-dark in both modes, like the header ── */}
      <Reveal delay={motion.stagger}>
        <View
          style={{
            marginHorizontal: space.lg, marginBottom: 12,
            backgroundColor: "#121A2E", borderRadius: radius.lg, padding: 13,
            borderWidth: 1, borderColor: "rgba(151,178,255,0.14)", overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute", top: -20, right: -20, width: 90, height: 90,
              borderRadius: 45, backgroundColor: "rgba(79,217,232,0.08)",
            }}
          />
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: "#8EA0BE", marginBottom: 3 }}>
            Current Plan
          </Text>
          <Text style={{ fontSize: 17, fontFamily: font.display, color: "#E9EEF9", marginBottom: 2 }}>
            Standard
          </Text>
          <Text
            style={{
              fontSize: 10, fontFamily: font.bodyMedium, color: "#5C6B88",
              marginBottom: 10, fontVariant: ["tabular-nums"],
            }}
          >
            Renews Aug 1 · ₹799/month
          </Text>
          {[
            { tick: true, text: "Up to 5 listings" },
            { tick: true, text: "City-level featured" },
            { tick: true, text: "Verified badge" },
            { tick: false, text: "AI auto-reply" },
            { tick: false, text: "National featured placement" },
          ].map((f) => (
            <View key={f.text} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <Icon
                name={f.tick ? "check" : "close"}
                size={10}
                color={f.tick ? "#4FD9E8" : "rgba(233,238,249,0.25)"}
                weight="bold"
              />
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: "rgba(233,238,249,0.65)" }}>
                {f.text}
              </Text>
            </View>
          ))}
          <NeonButton
            title="Upgrade to Premium – ₹1,499/mo"
            tone="violet"
            onPress={() => onNavigate?.("plan")}
            style={{ marginTop: 10 }}
          />
        </View>
      </Reveal>

      {/* ── Settings rows ── */}
      <View style={{ paddingHorizontal: space.lg, paddingBottom: 24 }}>
        {profileRows.map((row: any, i: number) => {
          if ("section" in row) {
            return (
              <Reveal key={i} delay={motion.stagger * 1.5}>
                <Text
                  style={{
                    fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 1.4,
                    textTransform: "uppercase", color: t.heading,
                    marginTop: 12, marginBottom: 8, paddingBottom: 4,
                    borderBottomWidth: 1, borderBottomColor: t.lineSoft,
                  }}
                >
                  {row.section}
                </Text>
              </Reveal>
            );
          }
          const item = row as { icon: IconName; title: string; sub: string; warn?: boolean; danger?: boolean; nav?: string };
          return (
            <Reveal key={i} delay={motion.stagger * 1.5}>
              {/* The appearance control slots in right before Sign Out */}
              {item.danger ? <AppearanceRow /> : null}
              <PressableScale
                haptic={false}
                onPress={() => {
                  if (item.danger) {
                    handleSignOut();
                  } else if (item.nav) {
                    onNavigate?.(item.nav);
                  }
                }}
              >
                <GlassCard
                  padded={false}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 9,
                    padding: 11, marginBottom: 7,
                    borderColor: item.danger ? t.badDim : undefined,
                  }}
                >
                  <View
                    style={{
                      width: 32, height: 32, borderRadius: radius.sm,
                      backgroundColor: item.danger ? t.badDim : t.accentDim,
                      alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Icon name={item.icon} size={16} color={item.danger ? t.bad : t.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 12, fontFamily: font.bodySemi,
                        color: item.danger ? t.bad : t.text,
                      }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 10, fontFamily: font.bodyMedium,
                        color: item.warn ? t.warm : t.muted,
                      }}
                    >
                      {item.sub}
                    </Text>
                  </View>
                  <Icon name="forward" size={13} color={t.faint} />
                </GlassCard>
              </PressableScale>
            </Reveal>
          );
        })}
      </View>
    </ScrollView>
  );
}
