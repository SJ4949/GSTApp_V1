import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { C } from "../tokens";

const PROFILE_ROWS: Array<{ section: string } | { icon: string; title: string; sub: string; warn?: boolean; danger?: boolean; nav?: string }> = [
  { section: "Account" },
  { icon: "🏢", title: "Business Profile", sub: "Edit name, bio, logo, cover photo", nav: "profile-edit" },
  { icon: "📞", title: "Contact Details", sub: "Phone, email, WhatsApp, website", nav: "contact-details" },
  { icon: "📍", title: "Areas of Operation", sub: "Map-based region selector · 8 regions", nav: "areas-operation" },
  { icon: "🌐", title: "Social Links", sub: "Website, Instagram, Facebook", nav: "social-links" },
  { section: "Finance" },
  { icon: "💳", title: "Payment Details", sub: "UPI, bank account, GST", nav: "payment-details" },
  { icon: "📄", title: "Documents & Licences", sub: "1 document expiring in 28 days", warn: true, nav: "documents" },
  { icon: "🧾", title: "Payout History", sub: "All settlements & pending amounts" },
  { section: "Settings" },
  { icon: "🔔", title: "Notification Preferences", sub: "Push & email settings per type", nav: "notification-prefs" },
  { icon: "🤖", title: "AI Reply Settings", sub: "Auto-reply · 5 templates saved", nav: "ai-reply-settings" },
  { icon: "🌍", title: "Language & Currency", sub: "English · INR", nav: "language-currency" },
  { icon: "🔒", title: "Account Security", sub: "Password, 2FA, active sessions", nav: "account-security" },
  { icon: "🚪", title: "Sign Out", sub: "Himalayan Ventures", danger: true },
];

export default function ProfileScreen({ onNavigate }: { onNavigate?: (s: string) => void }) {
  const user = useAppSelector(selectCurrentUser);
  const businessName = user?.businessName ?? user?.name ?? "My Business";
  const email = user?.email ?? "";

  const profileRows = PROFILE_ROWS.map((row: any) => {
    if (!("danger" in row)) return row;
    if (row.danger) return { ...row, sub: businessName };
    return row;
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={{ backgroundColor: C.navy, paddingHorizontal: 18, paddingTop: 48, paddingBottom: 22 }}>
        <View style={{ height: 36 }} />
        <View style={{ alignItems: "center", marginBottom: 10 }}>
          <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: C.amberMid, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: C.amber }}>
            <Text style={{ fontSize: 28 }}>🏔️</Text>
            <View style={{ position: "absolute", bottom: 0, right: 0, width: 22, height: 22, backgroundColor: C.amber, borderRadius: 11, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.navy }}>
              <Text style={{ fontSize: 10 }}>✏️</Text>
            </View>
          </View>
        </View>
        <Text style={{ fontSize: 16, fontWeight: "700", color: "#fff", textAlign: "center", marginBottom: 3 }}>{businessName}</Text>
        <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", textAlign: "center", marginBottom: 8 }}>{email}</Text>
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(27,122,85,0.2)", borderWidth: 1, borderColor: "rgba(27,122,85,0.4)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 }}>
            <Text style={{ fontSize: 10, color: "#4ADE80" }}>✓ Verified Business</Text>
          </View>
        </View>
      </View>

      {/* Cover image */}
      <View style={{ padding: 10 }}>
        <TouchableOpacity style={{ height: 60, backgroundColor: "#C8D9E8", borderRadius: 10, alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Text style={{ fontSize: 30 }}>🏔️</Text>
          <View style={{ position: "absolute", top: 6, right: 6, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 5, paddingHorizontal: 7, paddingVertical: 3 }}>
            <Text style={{ fontSize: 9, color: "#fff" }}>✏️ Edit cover</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Plan card */}
      <View style={{ marginHorizontal: 16, marginBottom: 12, backgroundColor: C.navy, borderRadius: 14, padding: 13, overflow: "hidden" }}>
        <View style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, borderRadius: 45, backgroundColor: "rgba(232,160,74,0.08)" }} />
        <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 3 }}>Current Plan</Text>
        <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff", marginBottom: 2 }}>Standard</Text>
        <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginBottom: 10 }}>Renews Aug 1 · ₹799/month</Text>
        {[
          { tick: true, text: "Up to 5 listings" },
          { tick: true, text: "City-level featured" },
          { tick: true, text: "Verified badge" },
          { tick: false, text: "AI auto-reply" },
          { tick: false, text: "National featured placement" },
        ].map((f) => (
          <Text key={f.text} style={{ fontSize: 10, color: "rgba(255,255,255,0.65)", marginBottom: 4 }}>
            <Text style={{ color: f.tick ? C.amber : "rgba(255,255,255,0.25)" }}>{f.tick ? "✓ " : "✗ "}</Text>{f.text}
          </Text>
        ))}
        <TouchableOpacity onPress={() => onNavigate?.("plan")} style={{ backgroundColor: C.amber, borderRadius: 10, padding: 9, marginTop: 10, alignItems: "center" }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}>⭐ Upgrade to Premium – ₹1,499/mo</Text>
        </TouchableOpacity>
      </View>

      {/* Settings rows */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        {profileRows.map((row: any, i: number) => {
          if ("section" in row) {
            return (
              <Text key={i} style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 12, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>{row.section}</Text>
            );
          }
          const item = row as { icon: string; title: string; sub: string; warn?: boolean; danger?: boolean; nav?: string };
          return (
            <TouchableOpacity key={i} onPress={() => { if (item.nav) onNavigate?.(item.nav); }} style={{ flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: "#fff", borderWidth: 1.5, borderColor: item.danger ? C.redBg : C.border, borderRadius: 12, padding: 11, marginBottom: 7 }}>
              <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: item.danger ? C.redBg : C.cream2, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 15 }}>{item.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: "500", color: item.danger ? C.red : C.text }}>{item.title}</Text>
                <Text style={{ fontSize: 10, color: item.warn ? C.amber : C.muted }}>{item.sub}</Text>
              </View>
              <Text style={{ fontSize: 14, color: C.muted }}>›</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}
