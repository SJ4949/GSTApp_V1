import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import { useGetBusinessReviewsQuery, useReplyToReviewMutation } from "@/store/apiSlice";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

function inits(name: string) {
  return (name ?? "TU").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}
function starStr(r: number) {
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full);
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
}

export default function ReviewsScreen() {
  const { t } = useTheme();
  const { data, isLoading } = useGetBusinessReviewsQuery();
  const [replyToReview] = useReplyToReviewMutation();
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  // avatar tints cycle through the theme's tinted families
  const AVATAR_BG = [t.accentDim, t.warmDim, t.okDim, "rgba(113,89,200,0.14)", t.badDim];
  const AVATAR_TEXT = [t.accent, t.warm, t.ok, "#7159C8", t.bad];

  const reviews: any[] = data?.data?.reviews ?? [];
  const total: number = data?.data?.total ?? 0;
  const avgRating: number = data?.data?.averageRating ?? 0;

  const needsReply = reviews.filter((r: any) => !r.reply);
  const fiveStars = reviews.filter((r: any) => Math.round(r.rating) === 5);
  const lowStars = reviews.filter((r: any) => Math.round(r.rating) <= 2);

  const FILTER_TABS = [
    `All (${total})`,
    `⚠ Needs Reply (${needsReply.length})`,
    "5★",
    "1–2★",
  ];

  const displayed =
    activeTab === 1 ? needsReply :
    activeTab === 2 ? fiveStars :
    activeTab === 3 ? lowStars :
    reviews;

  const starCounts = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r: any) => Math.round(r.rating) === s).length,
    pct: total ? Math.round((reviews.filter((r: any) => Math.round(r.rating) === s).length / total) * 100) : 0,
  }));

  const responseRate = total
    ? Math.round((reviews.filter((r: any) => !!r.reply).length / total) * 100)
    : 0;

  async function handleReplySubmit(id: string) {
    if (!replyText.trim()) return;
    setSubmittingId(id);
    try {
      await replyToReview({ id, reply: replyText.trim() }).unwrap();
      setReplyingId(null);
      setReplyText("");
    } catch {
      Alert.alert("Error", "Failed to submit reply. Please try again.");
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      <GradientHeader safeTop={false}>
        <Text style={{ fontSize: 18, fontFamily: font.display, color: headerGradient.text, marginBottom: 2 }}>
          Reviews & Ratings
        </Text>
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
          All listings · {total} total review{total !== 1 ? "s" : ""}
        </Text>
      </GradientHeader>

      {isLoading ? (
        <View style={{ padding: space.lg }}>
          <SkeletonGroup rows={5} height={90} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {/* ── Rating summary ── */}
          <Reveal>
            <GlassCard
              padded={false}
              style={{ marginHorizontal: space.lg, marginTop: 12, marginBottom: 10, padding: 13 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <View>
                  <Text
                    style={{
                      fontSize: 36, fontFamily: font.display, color: t.text,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {avgRating > 0 ? avgRating.toFixed(1) : "–"}
                  </Text>
                  <Text style={{ fontSize: 14, color: t.warm, letterSpacing: 2 }}>
                    {avgRating > 0 ? starStr(Math.round(avgRating)) : "☆☆☆☆☆"}
                  </Text>
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                    {total} reviews
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  {starCounts.map((r) => (
                    <View key={r.star} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <Text
                        style={{
                          fontSize: 9, fontFamily: font.bodySemi, color: t.muted,
                          width: 22, fontVariant: ["tabular-nums"],
                        }}
                      >
                        {r.star}★
                      </Text>
                      <View style={{ flex: 1, backgroundColor: t.line, borderRadius: radius.pill, height: 4 }}>
                        <View
                          style={{
                            width: `${r.pct}%`, height: "100%", borderRadius: radius.pill,
                            backgroundColor: r.star >= 4 ? t.warm : r.star === 3 ? t.faint : t.bad,
                          }}
                        />
                      </View>
                      <Text
                        style={{
                          fontSize: 9, fontFamily: font.bodyMedium, color: t.muted,
                          width: 16, textAlign: "right", fontVariant: ["tabular-nums"],
                        }}
                      >
                        {r.count}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </GlassCard>
          </Reveal>

          {/* ── Response rate — slate-dark stat band ── */}
          <Reveal delay={motion.stagger * 0.5}>
            <View
              style={{
                marginHorizontal: space.lg, marginBottom: 10,
                backgroundColor: "#121A2E",
                borderWidth: 1, borderColor: "rgba(151,178,255,0.14)",
                borderRadius: radius.md, padding: 10,
                flexDirection: "row", alignItems: "center", justifyContent: "space-between",
              }}
            >
              <View>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: "#8EA0BE" }}>
                  Response Rate
                </Text>
                <Text
                  style={{
                    fontSize: 16, fontFamily: font.display, color: "#4FD9E8",
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {responseRate}%
                </Text>
              </View>
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: "#8EA0BE", textAlign: "right" }}>
                {needsReply.length} review{needsReply.length !== 1 ? "s" : ""}{"\n"}need reply
              </Text>
            </View>
          </Reveal>

          {/* ── Filter tabs ── */}
          <Reveal delay={motion.stagger}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12, gap: 6, paddingBottom: 8 }}
            >
              {FILTER_TABS.map((f, i) => {
                const isActive = activeTab === i;
                const isUrgent = i === 1;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setActiveTab(i)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill,
                      borderWidth: 1,
                      borderColor: isActive ? (isUrgent ? t.bad : t.accent) : t.line,
                      backgroundColor: isActive ? (isUrgent ? t.badDim : t.accent) : t.surface,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10, fontFamily: font.bodySemi,
                        color: isActive ? (isUrgent ? t.bad : t.onAccent) : t.muted,
                      }}
                    >
                      {f}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Reveal>

          {/* ── Empty state ── */}
          {displayed.length === 0 && (
            <Reveal delay={motion.stagger}>
              <View style={{ alignItems: "center", marginTop: 40, paddingHorizontal: 32 }}>
                <View
                  style={{
                    width: 56, height: 56, borderRadius: radius.pill,
                    backgroundColor: t.warmDim,
                    alignItems: "center", justifyContent: "center", marginBottom: 10,
                  }}
                >
                  <Icon name="reviews" size={26} color={t.warm} />
                </View>
                <Text style={{ fontSize: 13, fontFamily: font.displaySemi, color: t.text, marginBottom: 4 }}>
                  No reviews yet
                </Text>
                <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted, textAlign: "center" }}>
                  Reviews from your guests will appear here.
                </Text>
              </View>
            </Reveal>
          )}

          {/* ── Review items ── */}
          {displayed.map((r: any, idx: number) => {
            const ci = idx % AVATAR_BG.length;
            const isNegative = Math.round(r.rating) <= 2;
            const hasReply = !!r.reply;
            const isReplying = replyingId === r.id;
            return (
              <Reveal key={r.id} delay={motion.stagger * (1.5 + Math.min(idx, 5) * 0.5)}>
                <GlassCard
                  padded={false}
                  style={{
                    marginHorizontal: space.lg, marginBottom: 8, padding: 12,
                    borderLeftWidth: isNegative ? 3 : 1,
                    borderLeftColor: isNegative ? t.bad : t.line,
                    borderColor: isNegative ? "rgba(255,122,112,0.35)" : undefined,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <View
                      style={{
                        width: 30, height: 30, borderRadius: 15,
                        backgroundColor: AVATAR_BG[ci],
                        alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: AVATAR_TEXT[ci] }}>
                        {inits(r.author?.name ?? "TU")}
                      </Text>
                    </View>
                    <View>
                      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
                        {r.author?.name ?? "Guest"}
                      </Text>
                      <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.faint }}>
                        {fmtDate(r.createdAt)}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, color: t.warm, marginLeft: "auto" }}>
                      {starStr(Math.round(r.rating))}
                    </Text>
                  </View>
                  {r.title ? (
                    <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text, marginBottom: 3 }}>
                      {r.title}
                    </Text>
                  ) : null}
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15, marginBottom: 6 }}>
                    {r.content}
                  </Text>

                  {hasReply && (
                    <View
                      style={{
                        backgroundColor: t.accentDim, borderRadius: radius.sm,
                        padding: 8, marginTop: 6,
                      }}
                    >
                      <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.accent, marginBottom: 3 }}>
                        Business Response · {fmtDate(r.repliedAt)}
                      </Text>
                      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 14 }}>
                        {r.reply}
                      </Text>
                    </View>
                  )}

                  {isReplying && (
                    <View style={{ marginTop: 8 }}>
                      <TextInput
                        value={replyText}
                        onChangeText={setReplyText}
                        placeholder="Write your reply..."
                        placeholderTextColor={t.faint}
                        multiline
                        style={{
                          backgroundColor: t.glass, borderRadius: radius.sm, padding: 8,
                          fontSize: 11, fontFamily: font.bodyMedium, color: t.text,
                          borderWidth: 1, borderColor: t.line, minHeight: 60, marginBottom: 6,
                        }}
                      />
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        <TouchableOpacity
                          onPress={() => { setReplyingId(null); setReplyText(""); }}
                          style={{
                            flex: 1, padding: 8, borderRadius: radius.sm,
                            borderWidth: 1, borderColor: t.line, alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.muted }}>
                            Cancel
                          </Text>
                        </TouchableOpacity>
                        <View style={{ flex: 2 }}>
                          {submittingId === r.id ? (
                            <View style={{ padding: 8, alignItems: "center" }}>
                              <ActivityIndicator size="small" color={t.accent} />
                            </View>
                          ) : (
                            <NeonButton
                              title="Submit Reply"
                              tone="blue"
                              disabled={!!submittingId}
                              onPress={() => handleReplySubmit(r.id)}
                            />
                          )}
                        </View>
                      </View>
                    </View>
                  )}

                  {!isReplying && (
                    <View style={{ flexDirection: "row", marginTop: 6, gap: 8 }}>
                      <TouchableOpacity onPress={() => { setReplyingId(r.id); setReplyText(r.reply ?? ""); }}>
                        <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.accent }}>
                          {hasReply ? "Edit reply" : "Reply →"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </GlassCard>
              </Reveal>
            );
          })}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}
