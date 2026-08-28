import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CachedImage from "@/components/CachedImage";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useAppSelector } from "@/store/hooks";
import {
  useGetDiaryEntryByIdQuery,
  useCreateDiaryEntryMutation,
  useUpdateDiaryEntryMutation,
  useLikeDiaryEntryMutation,
} from "@/store/apiSlice";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { Icon } from "@/components/ui/Icon";
import { PageTurn } from "@/components/ui/PageTurn";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";

function fmtDate(iso?: string) {
  return new Date(iso ?? new Date().toISOString()).toLocaleDateString("en-IN", {
    month: "short", day: "numeric", year: "numeric",
  });
}
function initials(name?: string) {
  return (name ?? "TU").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export default function WriteDiaryScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const myUserId: string = useAppSelector((s: any) => s.auth?.user?.id ?? "");

  const { data: entryData, isLoading } = useGetDiaryEntryByIdQuery(id!, { skip: !id });
  const loaded: any = entryData?.data;
  // Viewing a friend's public entry → read-only. Require a known user id so the
  // owner's own entry isn't briefly mislabeled while auth hydrates.
  const readOnly = isEdit && loaded && !!myUserId && loaded.userId !== myUserId;

  const [createDiary] = useCreateDiaryEntryMutation();
  const [updateDiary] = useUpdateDiaryEntryMutation();
  const [likeDiary] = useLikeDiaryEntryMutation();
  const { pickAndUpload, uploading } = useImageUpload();

  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [content, setContent] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loaded) {
      setTitle(loaded.title ?? "");
      setDestination(loaded.destination ?? "");
      setContent(loaded.content ?? "");
      setIsPrivate(!!loaded.private);
      setPhotos((loaded.photos ?? []).map((p: any) => p.url).filter(Boolean));
      setLikeCount(loaded.likes ?? 0);
    }
  }, [loaded?.id]);

  const addPhoto = async () => {
    const url = await pickAndUpload();
    if (url) setPhotos((prev) => [...prev, url]);
  };
  const removePhoto = (i: number) => setPhotos((prev) => prev.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Title required", "Give your diary entry a title.");
      return;
    }
    setSaving(true);
    try {
      const body: any = {
        title: title.trim(),
        destination: destination.trim(),
        content: content.trim(),
        private: isPrivate,
        photos,
        emoji: loaded?.emoji ?? "book",
        heroColor: loaded?.heroColor ?? "#1a3a5c",
        coverUrl: photos[0] ?? loaded?.coverUrl ?? "",
      };
      if (isEdit) await updateDiary({ id: id!, body }).unwrap();
      else await createDiary(body).unwrap();
      router.back();
    } catch {
      Alert.alert("Save failed", "Could not save your entry. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLike = async () => {
    if (!id || liked) return;
    setLiked(true);
    setLikeCount((c) => c + 1);
    try { await likeDiary(id).unwrap(); } catch { setLiked(false); setLikeCount((c) => c - 1); }
  };

  if (isEdit && isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color={C.coral} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const author = loaded?.author ?? {};

  // ── Read-only view (a friend's public entry) ──────────────────────────────
  if (readOnly) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
        <StatusBar style="auto" />
        <FieldHeader title={loaded.title} sub={loaded.destination} divider={false} />
        <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
          <View style={{ height: 180, backgroundColor: loaded.heroColor ?? C.navy, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {loaded.coverUrl
              ? <CachedImage uri={loaded.coverUrl} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }} />
              : <Icon name="book" size={52} color="rgba(255,255,255,0.5)" />}
          </View>
          <View style={{ padding: 16 }}>
            <Text style={{ fontSize: 19, fontFamily: font.bodyBold, color: C.navy, letterSpacing: -0.4 }}>{loaded.title}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4, marginBottom: 12 }}>
              <Icon name="mappin" size={11} color={C.coral} weight="fill" />
              <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: C.muted }}>{loaded.destination} · {fmtDate(loaded.entryDate)}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.lilacBg, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                {author.avatarUrl ? <CachedImage uri={author.avatarUrl} style={{ width: 28, height: 28 }} /> : <Text style={{ fontSize: 10, fontWeight: "700", color: C.lilac }}>{initials(author.name)}</Text>}
              </View>
              <Text style={{ fontSize: 11.5, fontFamily: font.bodySemi, color: C.text }}>{author.username ? `@${author.username}` : author.name ?? "Traveller"}</Text>
            </View>
            <Text style={{ fontSize: 13.5, fontFamily: font.body, color: C.text, lineHeight: 22 }}>{loaded.content}</Text>

            {photos.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {photos.map((url, i) => (
                    <CachedImage key={i} uri={url} style={{ width: 120, height: 120, borderRadius: 10 }} />
                  ))}
                </View>
              </ScrollView>
            )}

            <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginTop: 16 }}>
              <TouchableOpacity onPress={handleLike} style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: liked ? C.coralBg : "#fff", borderWidth: 1.5, borderColor: liked ? C.coral : C.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Icon name="heart" size={14} color={liked ? C.coral : C.muted} weight={liked ? "fill" : "duotone"} />
                <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: liked ? C.coral : C.muted }}>{likeCount}</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                <Icon name="eye" size={12} color={C.muted} weight="fill" />
                <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: C.muted }}>{loaded.reads ?? 0} reads</Text>
              </View>
            </View>
          </View>
          <View style={{ height: 24 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Editor (create / edit own entry) ──────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader
        title={isEdit ? "Edit entry" : "Write an entry"}
        sub={`${title || "New entry"} · ${fmtDate(loaded?.entryDate)}`}
        right={
          <HeaderAction
            icon="done"
            label={saving ? "Saving…" : "Publish"}
            tone="solid"
            onPress={handleSave}
          />
        }
      />

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        {/* Title — the page heading, on a stitched page edge */}
        <PageTurn>
          <View style={{
            backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
            borderLeftWidth: 3, borderLeftColor: C.coral,
            borderRadius: radius.lg, padding: 13, marginBottom: 10,
          }}>
            <TextInput value={title} onChangeText={setTitle} placeholder="Entry title" placeholderTextColor={C.muted}
              style={{ fontSize: 17, fontFamily: font.bodyBold, color: C.navy, padding: 0, letterSpacing: -0.3 }} />
          </View>
        </PageTurn>

        {/* Location + date */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
          <View style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 9, flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="mappin" size={12} color={C.coral} weight="fill" />
            <TextInput value={destination} onChangeText={setDestination} placeholder="Location" placeholderTextColor={C.muted}
              style={{ flex: 1, fontSize: 11.5, fontFamily: font.bodyMedium, color: C.text, padding: 0 }} />
          </View>
          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 9, flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="calendar" size={12} color={C.coral} weight="fill" />
            <Text style={{ fontSize: 11.5, fontFamily: font.bodySemi, color: C.text }}>{fmtDate(loaded?.entryDate)}</Text>
          </View>
        </View>

        {/* Photos */}
        <View style={{ marginBottom: 10 }}>
          <Text style={{
            fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 1,
            textTransform: "uppercase", color: C.muted, marginBottom: 7,
          }}>Photos · {photos.length} attached</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {photos.map((url, i) => (
                <View key={i} style={{ width: 80, height: 80, borderRadius: 10, overflow: "hidden", position: "relative" }}>
                  <CachedImage uri={url} style={{ width: 80, height: 80 }} />
                  <TouchableOpacity onPress={() => removePhoto(i)}
                    style={{ position: "absolute", top: 3, right: 3, width: 20, height: 20, borderRadius: 10, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
                    <Icon name="close" size={10} color="#FFFFFF" weight="bold" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity onPress={addPhoto} disabled={uploading}
                style={{ width: 80, height: 80, borderRadius: 10, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: C.border, borderStyle: "dashed" }}>
                {uploading ? <ActivityIndicator color={C.muted} /> : (
                  <>
                    <Icon name="camera" size={20} color={C.muted} />
                    <Text style={{ fontSize: 8.5, fontFamily: font.bodySemi, color: C.muted, marginTop: 3 }}>Add photo</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Body */}
        <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 14, minHeight: 200 }}>
          <TextInput value={content} onChangeText={setContent} placeholder="Write about your experience…" placeholderTextColor={C.muted}
            multiline textAlignVertical="top"
            style={{ fontSize: 13.5, fontFamily: font.body, color: C.text, lineHeight: 22, padding: 0, minHeight: 170 }} />
          <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 7, textAlign: "right" }}>
            {content.length} {content.length === 1 ? "character" : "characters"}
          </Text>
        </View>

        {/* Privacy toggle */}
        <TouchableOpacity onPress={() => setIsPrivate((v) => !v)}
          style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 11, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Icon name={isPrivate ? "lock" : "globe"} size={13} color={isPrivate ? C.navy : C.green} weight="fill" />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: C.text }}>{isPrivate ? "Private entry" : "Public entry"}</Text>
            </View>
            <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 2 }}>{isPrivate ? "Only you can see this entry" : "Visible in the diary feed"}</Text>
          </View>
          <View style={{ width: 42, height: 24, borderRadius: 12, backgroundColor: isPrivate ? C.navy : C.greenBg, justifyContent: "center", paddingHorizontal: 2 }}>
            <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff", alignSelf: isPrivate ? "flex-end" : "flex-start" }} />
          </View>
        </TouchableOpacity>

        <PressableScale onPress={handleSave} disabled={saving}
          style={{
            flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
            backgroundColor: C.coral, borderRadius: radius.md, padding: 14, opacity: saving ? 0.6 : 1,
          }}>
          {saving
            ? <ActivityIndicator size="small" color={t.onAccent} />
            : <Icon name={isEdit ? "done" : "edit"} size={15} color={t.onAccent} weight="fill" />}
          <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.onAccent }}>
            {saving ? "Saving…" : (isEdit ? "Save changes" : "Save & publish")}
          </Text>
        </PressableScale>
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
