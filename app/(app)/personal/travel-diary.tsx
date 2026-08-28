// Travel diary. Entries are laid out as journal pages — a stitched left edge,
// the date set in the margin, the cover photo bled to the top — and they turn
// in one after another rather than fading up as a plain list.

import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ActivityIndicator, Alert, Share, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CachedImage from "@/components/CachedImage";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PageTurn, pageDelay } from "@/components/ui/PageTurn";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";
import {
  useGetDiaryEntriesQuery,
  useGetDiaryFeedQuery,
  useDeleteDiaryEntryMutation,
} from "@/store/apiSlice";
import { useFieldColors } from "./tokens";

function fmtDate(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
}
function fmtMonth(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}
function initials(name?: string) {
  return (name ?? "TU").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}
/** Day number and month, stacked, for the page margin. */
function marginDate(iso?: string) {
  if (!iso) return { day: "", mon: "" };
  const d = new Date(iso);
  return {
    day: String(d.getDate()).padStart(2, "0"),
    mon: d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
  };
}

export default function TravelDiaryScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const AVATAR_BG = [C.lilacBg, C.coralBg, C.greenBg, C.amberMid, C.tealBg];
  const AVATAR_FG = [C.lilac, C.coral, C.green, C.amberDark, C.teal];

  const { data: myData, isLoading: myLoading } = useGetDiaryEntriesQuery();
  const { data: feedData, isLoading: feedLoading } = useGetDiaryFeedQuery();
  const [deleteDiaryEntry] = useDeleteDiaryEntryMutation();

  const myEntries: any[] = myData?.data ?? [];
  const friendEntries: any[] = feedData?.data ?? [];

  const openEntry = (id: string) =>
    router.push({ pathname: "/(app)/personal/write-diary" as any, params: { id } });

  const shareEntry = async (entry: any) => {
    try {
      await Share.share({
        message: `${entry.title} — ${entry.destination}\n\n${entry.content}\n\nShared from my Get Set Travel diary`,
        title: entry.title,
      });
    } catch {}
  };

  const confirmDelete = (entry: any) => {
    Alert.alert("Delete entry?", `"${entry.title}" will be permanently deleted.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteDiaryEntry(entry.id) },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title="Travel diary"
        sub={`${myEntries.length} ${myEntries.length === 1 ? "entry" : "entries"} documented`}
        // The empty state offers its own "Write an entry", so this would be
        // the same button twice on a first-run screen.
        right={
          myEntries.length > 0 ? (
            <HeaderAction icon="edit" label="Write" tone="solid" onPress={() => router.push("/(app)/personal/write-diary")} />
          ) : undefined
        }
      />

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: space.lg }}>
          <SectionTitle icon="edit" label="My entries" />

          {myLoading ? (
            <ActivityIndicator color={C.coral} style={{ paddingVertical: 20 }} />
          ) : myEntries.length === 0 ? (
            <View
              style={{
                alignItems: "center", paddingVertical: 32, paddingHorizontal: 24,
                backgroundColor: C.white, borderRadius: radius.xl,
                borderWidth: 1, borderColor: C.border, marginBottom: 16,
              }}
            >
              <View
                style={{
                  width: 56, height: 56, borderRadius: 28, backgroundColor: C.coralBg,
                  alignItems: "center", justifyContent: "center", marginBottom: 13,
                }}
              >
                <Icon name="book" size={25} color={C.coral} />
              </View>
              <Text style={{ fontSize: 14.5, fontFamily: font.bodyBold, color: C.navy, marginBottom: 4 }}>
                No entries yet
              </Text>
              <Text
                style={{
                  fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium,
                  color: C.muted, marginBottom: 18, textAlign: "center",
                }}
              >
                Document your first adventure.
              </Text>
              <PressableScale
                onPress={() => router.push("/(app)/personal/write-diary")}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 7,
                  backgroundColor: C.coral, borderRadius: radius.pill,
                  paddingHorizontal: 20, paddingVertical: 11,
                }}
              >
                <Icon name="edit" size={14} color={t.onAccent} weight="fill" />
                <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>
                  Write an entry
                </Text>
              </PressableScale>
            </View>
          ) : (
            myEntries.map((entry, i) => {
              const md = marginDate(entry.entryDate);
              return (
                <PageTurn key={entry.id} delay={pageDelay(i)}>
                  <TouchableOpacity
                    onPress={() => openEntry(entry.id)}
                    activeOpacity={0.9}
                    style={{
                      backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
                      borderRadius: radius.xl, overflow: "hidden", marginBottom: 12,
                      // The stitched spine that makes the card read as a page.
                      borderLeftWidth: 3, borderLeftColor: C.coral,
                    }}
                  >
                    {/* Cover */}
                    <View
                      style={{
                        height: 96, backgroundColor: entry.heroColor ?? C.ink,
                        alignItems: "center", justifyContent: "center", overflow: "hidden",
                      }}
                    >
                      {entry.coverUrl ? (
                        <CachedImage
                          uri={entry.coverUrl}
                          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                        />
                      ) : (
                        <Icon name="book" size={30} color="rgba(255,255,255,0.55)" />
                      )}

                      {/* Date in the margin, stamped over the cover */}
                      <View
                        style={{
                          position: "absolute", left: 10, bottom: 10,
                          backgroundColor: "rgba(11,19,16,0.62)", borderRadius: radius.sm,
                          paddingHorizontal: 8, paddingVertical: 5, alignItems: "center",
                        }}
                      >
                        <Text style={{ fontSize: 14, fontFamily: font.bodyBold, color: "#FFFFFF", lineHeight: 16 }}>
                          {md.day}
                        </Text>
                        <Text style={{ fontSize: 7.5, fontFamily: font.bodyBold, letterSpacing: 1, color: "rgba(255,255,255,0.75)" }}>
                          {md.mon}
                        </Text>
                      </View>

                      {entry.private && (
                        <View
                          style={{
                            position: "absolute", top: 9, right: 9,
                            flexDirection: "row", alignItems: "center", gap: 4,
                            backgroundColor: "rgba(11,19,16,0.62)", borderRadius: radius.pill,
                            paddingHorizontal: 8, paddingVertical: 3.5,
                          }}
                        >
                          <Icon name="lock" size={9} color={C.amber} weight="fill" />
                          <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: C.amber }}>Private</Text>
                        </View>
                      )}
                    </View>

                    <View style={{ padding: 12 }}>
                      <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: C.navy, marginBottom: 3 }} numberOfLines={1}>
                        {entry.title}
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 6 }}>
                        <Icon name="mappin" size={10} color={C.coral} weight="fill" />
                        <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted }} numberOfLines={1}>
                          {entry.destination} · {fmtDate(entry.entryDate)}
                        </Text>
                      </View>
                      <Text
                        style={{ fontSize: 11, lineHeight: 17, fontFamily: font.body, color: C.text, marginBottom: 10 }}
                        numberOfLines={2}
                      >
                        {entry.content}
                      </Text>

                      <View
                        style={{
                          flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                          paddingTop: 9, borderTopWidth: 1, borderTopColor: C.cream2,
                        }}
                      >
                        <View style={{ flexDirection: "row", gap: 11 }}>
                          <Stat icon="camera" value={entry.photoCount ?? 0} />
                          {!entry.private && <Stat icon="eye" value={entry.reads ?? 0} />}
                          {!entry.private && <Stat icon="heart" value={entry.likes ?? 0} />}
                        </View>
                        <View style={{ flexDirection: "row", gap: 6 }}>
                          <PageBtn icon="edit" label="Edit" tone="sky" onPress={() => openEntry(entry.id)} />
                          {!entry.private && (
                            <PageBtn icon="send" label="Share" tone="accent" onPress={() => shareEntry(entry)} />
                          )}
                          <PageBtn icon="trash" tone="quiet" onPress={() => confirmDelete(entry)} />
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                </PageTurn>
              );
            })
          )}

          <View style={{ marginTop: 6 }}>
            <SectionTitle icon="users" label="Friends' diaries" />
          </View>

          {feedLoading ? (
            <ActivityIndicator color={C.coral} style={{ paddingVertical: 16 }} />
          ) : friendEntries.length === 0 ? (
            <Text
              style={{
                fontSize: 11.5, fontFamily: font.bodyMedium, color: C.muted,
                paddingVertical: 14, textAlign: "center",
              }}
            >
              No public entries from others yet.
            </Text>
          ) : (
            friendEntries.map((f, idx) => {
              const author = f.author ?? {};
              const ci = idx % AVATAR_BG.length;
              return (
                <PageTurn key={f.id} delay={pageDelay(idx)} hinge="right">
                  <TouchableOpacity
                    onPress={() => openEntry(f.id)}
                    activeOpacity={0.9}
                    style={{
                      backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
                      borderRadius: radius.lg, padding: 11, flexDirection: "row",
                      gap: 10, marginBottom: 8,
                      borderRightWidth: 3, borderRightColor: C.sky,
                    }}
                  >
                    <View
                      style={{
                        width: 46, height: 46, borderRadius: radius.sm, overflow: "hidden",
                        backgroundColor: f.heroColor ?? C.ink, alignItems: "center", justifyContent: "center",
                      }}
                    >
                      {f.coverUrl ? (
                        <CachedImage uri={f.coverUrl} style={{ width: 46, height: 46 }} />
                      ) : (
                        <Icon name="book" size={19} color="rgba(255,255,255,0.6)" />
                      )}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 3 }}>
                        <View
                          style={{
                            width: 18, height: 18, borderRadius: 9, backgroundColor: AVATAR_BG[ci],
                            alignItems: "center", justifyContent: "center", overflow: "hidden",
                          }}
                        >
                          {author.avatarUrl ? (
                            <CachedImage uri={author.avatarUrl} style={{ width: 18, height: 18 }} />
                          ) : (
                            <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: AVATAR_FG[ci] }}>
                              {initials(author.name)}
                            </Text>
                          )}
                        </View>
                        <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: C.text, flex: 1 }} numberOfLines={1}>
                          {author.username ? `@${author.username}` : author.name ?? "Traveller"} · {f.destination}
                        </Text>
                      </View>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 4 }}>
                        <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: C.muted }}>
                          {fmtMonth(f.entryDate)}
                        </Text>
                        <Stat icon="heart" value={f.likes ?? 0} small />
                        <Stat icon="eye" value={f.reads ?? 0} small />
                      </View>
                      <Text
                        style={{ fontSize: 10.5, lineHeight: 16, fontFamily: font.body, color: C.muted }}
                        numberOfLines={2}
                      >
                        {f.content}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </PageTurn>
              );
            })
          )}
        </View>
        <View style={{ height: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/** Small uppercase divider that opens each section of the book. */
function SectionTitle({ icon, label }: { icon: IconName; label: string }) {
  const C = useFieldColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 11 }}>
      <Icon name={icon} size={13} color={C.coralDark} weight="fill" />
      <Text
        style={{
          fontSize: 10.5, fontFamily: font.bodyBold, letterSpacing: 1.1,
          textTransform: "uppercase", color: C.navy,
        }}
      >
        {label}
      </Text>
      <View style={{ flex: 1, height: 1, backgroundColor: C.cream2 }} />
    </View>
  );
}

/** Icon + count pair used on the entry footer. */
function Stat({ icon, value, small }: { icon: IconName; value: number; small?: boolean }) {
  const C = useFieldColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Icon name={icon} size={small ? 9.5 : 11} color={C.muted} weight="fill" />
      <Text style={{ fontSize: small ? 9.5 : 10, fontFamily: font.bodyMedium, color: C.muted }}>{value}</Text>
    </View>
  );
}

/** Compact action on an entry; label optional for the destructive one. */
function PageBtn({
  icon, label, onPress, tone = "quiet",
}: {
  icon: IconName;
  label?: string;
  onPress: () => void;
  tone?: "quiet" | "accent" | "sky";
}) {
  const C = useFieldColors();
  const map = {
    quiet: { bg: C.cream2, fg: C.muted },
    accent: { bg: C.coralBg, fg: C.coralDark },
    sky: { bg: C.skyBg, fg: C.sky },
  } as const;
  const { bg, fg } = map[tone];
  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      style={{
        flexDirection: "row", alignItems: "center", gap: 4,
        backgroundColor: bg, borderRadius: radius.sm,
        paddingHorizontal: label ? 9 : 7, paddingVertical: 5,
      }}
    >
      <Icon name={icon} size={10} color={fg} weight="fill" />
      {label ? <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: fg }}>{label}</Text> : null}
    </TouchableOpacity>
  );
}
