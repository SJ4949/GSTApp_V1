import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { useImageUpload } from "@/hooks/useImageUpload";
import {
  useGetBusinessDocumentsQuery,
  useGetMyKYCQuery,
  useSubmitKYCMutation,
  useUploadBusinessDocumentMutation,
} from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";

// Backend statuses (verified | renew | pending | missing) → display metadata.
const STATUS_META: Record<string, { key: "verified" | "renew" | "upload" | "review"; label: string }> = {
  verified: { key: "verified", label: "✓ Verified" },
  renew: { key: "renew", label: "⚠ Renew" },
  pending: { key: "review", label: "⏳ Review" },
  missing: { key: "upload", label: "Upload" },
};

// Identity / business KYC document types (distinct from listing-compliance docs).
const KYC_TYPES: { key: string; label: string }[] = [
  { key: "aadhaar", label: "Aadhaar" },
  { key: "pan", label: "PAN" },
  { key: "gst", label: "GST" },
];

const SECTION_ICON: Record<string, IconName> = {
  "Hotels & Homestays": "hotel",
  "Trek Guides": "trek_guide",
  "Cab / Taxi": "taxi_driver",
  "Adventure Activities": "adventure_activity",
  "Travel Agents": "travel_agent",
  "Gear & Apparel": "gear_apparel",
  "Ride Rentals": "ride_rental",
};

export default function DocumentsScreen() {
  const { t } = useTheme();
  const { data, isLoading } = useGetBusinessDocumentsQuery();
  const [uploadDocument] = useUploadBusinessDocumentMutation();
  const { pickAndUpload } = useImageUpload();
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const { data: kycData } = useGetMyKYCQuery();
  const [submitKYC] = useSubmitKYCMutation();
  const [kycUploading, setKycUploading] = useState<string | null>(null);
  const kycByType = new Map<string, any>();
  (kycData?.data ?? []).forEach((d: any) => kycByType.set(d.docType, d));

  const kycStatusMeta: Record<string, { label: string; color: string }> = {
    approved: { label: "✓ Verified", color: t.ok },
    pending: { label: "⏳ Review", color: t.accent },
    rejected: { label: "✕ Rejected", color: t.bad },
  };

  async function handleKYC(docType: string) {
    setKycUploading(docType);
    try {
      const url = await pickAndUpload();
      if (!url) return;
      await submitKYC({ docType, fileUrl: url }).unwrap();
    } catch (err: any) {
      Alert.alert("Upload failed", err?.data?.message ?? "Please try again.");
    } finally {
      setKycUploading(null);
    }
  }

  const docs: any[] = data?.data ?? [];

  const sections = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const d of docs) {
      const arr = map.get(d.section) ?? [];
      arr.push(d);
      map.set(d.section, arr);
    }
    return Array.from(map, ([title, items]) => ({ title, docs: items }));
  }, [docs]);

  const total = docs.length;
  const uploaded = docs.filter((d) => d.status && d.status !== "missing").length;
  const pct = total > 0 ? Math.round((uploaded / total) * 100) : 0;
  const expiring = docs.filter((d) => d.status === "renew" || d.urgent);

  const statusColor: Record<string, string> = {
    verified: t.ok,
    renew: t.warm,
    upload: t.faint,
    review: t.accent,
  };

  async function handleUpload(doc: any) {
    setUploadingId(doc.id);
    try {
      const url = await pickAndUpload();
      if (!url) return; // user cancelled (errors already surfaced by the hook)
      await uploadDocument({ id: doc.id, name: doc.name, section: doc.section, url }).unwrap();
    } catch (err: any) {
      Alert.alert("Upload failed", err?.data?.message ?? "Please try again.");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* ── Upload progress ── */}
        <Reveal>
          <GlassCard
            padded={false}
            style={{ marginHorizontal: space.lg, marginTop: 12, marginBottom: 10, padding: 11 }}
          >
            <View
              style={{
                flexDirection: "row", justifyContent: "space-between",
                alignItems: "center", marginBottom: 6,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
                Upload Progress
              </Text>
              <Text
                style={{
                  fontSize: 12, fontFamily: font.display, color: t.accent,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {uploaded} of {total} uploaded
              </Text>
            </View>
            <View
              style={{
                backgroundColor: t.line, borderRadius: radius.pill,
                height: 6, overflow: "hidden", marginBottom: 4,
              }}
            >
              <View
                style={{
                  width: `${pct}%`, height: "100%",
                  backgroundColor: t.accent, borderRadius: radius.pill,
                }}
              />
            </View>
            <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
              {total - uploaded > 0
                ? `${total - uploaded} document${total - uploaded === 1 ? "" : "s"} missing — listing visibility may be limited`
                : "All required documents uploaded"}
            </Text>
          </GlassCard>
        </Reveal>

        {/* ── Identity & business KYC ── */}
        <Reveal delay={motion.stagger * 0.3}>
          <GlassCard
            padded={false}
            style={{ marginHorizontal: space.lg, marginBottom: 10, padding: 11 }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <Icon name="shield" size={13} color={t.accent} />
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
                Identity &amp; Business KYC
              </Text>
            </View>
            {KYC_TYPES.map((kt, i) => {
              const rec = kycByType.get(kt.key);
              const status = rec?.status as string | undefined;
              const meta = status ? kycStatusMeta[status] : undefined;
              const isUploading = kycUploading === kt.key;
              const canUpload = !status || status === "rejected";
              return (
                <View
                  key={kt.key}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 10,
                    paddingVertical: 8,
                    borderBottomWidth: i < KYC_TYPES.length - 1 ? 1 : 0,
                    borderBottomColor: t.lineSoft,
                  }}
                >
                  <View
                    style={{
                      width: 30, height: 30, borderRadius: radius.sm,
                      backgroundColor: t.glass, alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Icon name="file" size={14} color={t.muted} />
                  </View>
                  <Text style={{ flex: 1, fontSize: 11, fontFamily: font.bodySemi, color: t.text }}>
                    {kt.label}
                  </Text>
                  {isUploading ? (
                    <ActivityIndicator size="small" color={t.accent} />
                  ) : meta && !canUpload ? (
                    <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: meta.color }}>
                      {meta.label}
                    </Text>
                  ) : (
                    <PressableScale
                      onPress={() => handleKYC(kt.key)}
                      style={{
                        backgroundColor: t.accentDim, borderRadius: radius.sm,
                        paddingHorizontal: 10, paddingVertical: 6,
                      }}
                    >
                      <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.accent }}>
                        {status === "rejected" ? "Re-upload" : "Upload"}
                      </Text>
                    </PressableScale>
                  )}
                </View>
              );
            })}
          </GlassCard>
        </Reveal>

        {/* ── Expiry alert ── */}
        {expiring.length > 0 && (
          <Reveal delay={motion.stagger * 0.5}>
            <GlassCard
              padded={false}
              style={{
                marginHorizontal: space.lg, marginBottom: 10,
                borderLeftWidth: 3, borderLeftColor: t.warm,
                padding: 10, flexDirection: "row", gap: 8,
              }}
            >
              <Icon name="notifications" size={14} color={t.warm} weight="fill" />
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15, flex: 1 }}>
                <Text style={{ fontFamily: font.bodyBold, color: t.text }}>
                  {expiring.length} document{expiring.length === 1 ? "" : "s"} need attention
                </Text>{" "}
                — upload renewals to avoid listing suspension.
              </Text>
            </GlassCard>
          </Reveal>
        )}

        {isLoading ? (
          <View style={{ paddingVertical: 32, alignItems: "center" }}>
            <ActivityIndicator color={t.accent} />
          </View>
        ) : sections.length === 0 ? (
          <Text style={{ paddingHorizontal: space.lg, paddingVertical: 16, fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>
            No verification documents required yet.
          </Text>
        ) : (
          sections.map((sec, si) => {
            const secUploaded = sec.docs.filter((d) => d.status && d.status !== "missing").length;
            return (
              <Reveal key={sec.title} delay={motion.stagger * (1 + si * 0.5)}>
                <View
                  style={{
                    marginHorizontal: space.lg, marginBottom: 6,
                    backgroundColor: t.glass, borderWidth: 1, borderColor: t.lineSoft,
                    borderRadius: radius.sm, padding: 8,
                    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Icon name={SECTION_ICON[sec.title] ?? "file"} size={13} color={t.accent} />
                    <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
                      {sec.title}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                    {secUploaded} of {sec.docs.length} uploaded
                  </Text>
                </View>
                <View style={{ paddingHorizontal: space.lg }}>
                  {sec.docs.map((d) => {
                    const meta = STATUS_META[d.status] ?? STATUS_META.missing;
                    const canUpload = meta.key === "upload" || meta.key === "renew";
                    const isUploading = uploadingId === d.id;
                    return (
                      <PressableScale
                        key={d.id}
                        haptic={false}
                        onPress={canUpload && !isUploading ? () => handleUpload(d) : undefined}
                      >
                        <GlassCard
                          padded={false}
                          style={{
                            flexDirection: "row", alignItems: "center", gap: 10,
                            padding: 10, marginBottom: 8,
                            borderLeftWidth: d.urgent || meta.key === "review" ? 3 : 1,
                            borderLeftColor: d.urgent ? t.warm : meta.key === "review" ? t.accent : t.line,
                          }}
                        >
                          <View
                            style={{
                              width: 36, height: 36, borderRadius: radius.sm,
                              backgroundColor: d.urgent ? t.warmDim : meta.key === "review" ? t.accentDim : t.glass,
                              alignItems: "center", justifyContent: "center",
                            }}
                          >
                            <Icon
                              name={(d.icon as IconName) || "file"}
                              size={17}
                              color={d.urgent ? t.warm : meta.key === "review" ? t.accent : t.muted}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.text }}>
                              {d.name}
                            </Text>
                            {!!d.subtitle && (
                              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                                {d.subtitle}
                              </Text>
                            )}
                          </View>
                          {isUploading ? (
                            <ActivityIndicator size="small" color={t.accent} />
                          ) : (
                            <Text
                              style={{
                                fontSize: 10, fontFamily: font.bodyBold,
                                color: statusColor[meta.key],
                              }}
                            >
                              {meta.label}
                            </Text>
                          )}
                        </GlassCard>
                      </PressableScale>
                    );
                  })}
                </View>
              </Reveal>
            );
          })
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}
