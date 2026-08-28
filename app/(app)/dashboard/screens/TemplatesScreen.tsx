import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import {
  useCreateTemplateMutation,
  useDeleteTemplateMutation,
  useGetTemplatesQuery,
  useUpdateTemplateMutation,
} from "@/store/apiSlice";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

const AI_CATEGORIES: { label: string; icon: IconName }[] = [
  { label: "Availability", icon: "calendar" },
  { label: "Pricing", icon: "card" },
  { label: "What to bring", icon: "gear_apparel" },
  { label: "Location", icon: "mappin" },
  { label: "Group size", icon: "groups" },
  { label: "Safety", icon: "shield" },
];
const ACTIVE_AI = [true, true, true, false, true, false];

type EditState = { id?: string; title: string; body: string } | null;

export default function TemplatesScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTheme();
  const [autoReply, setAutoReply] = useState(true);
  const [aiDraft, setAiDraft] = useState(true);
  const [activeAI, setActiveAI] = useState([...ACTIVE_AI]);

  const { data, isLoading } = useGetTemplatesQuery();
  const templates: any[] = data?.data ?? [];
  const [createTemplate, { isLoading: creating }] = useCreateTemplateMutation();
  const [updateTemplate, { isLoading: updating }] = useUpdateTemplateMutation();
  const [deleteTemplate] = useDeleteTemplateMutation();
  const [editing, setEditing] = useState<EditState>(null);
  const saving = creating || updating;

  async function saveEditing() {
    if (!editing) return;
    const title = editing.title.trim();
    const body = editing.body.trim();
    if (!title || !body) {
      Alert.alert("Missing details", "Both a title and a message are required.");
      return;
    }
    try {
      if (editing.id) {
        await updateTemplate({ id: editing.id, body: { title, body } }).unwrap();
      } else {
        await createTemplate({ title, body }).unwrap();
      }
      setEditing(null);
    } catch (err: any) {
      Alert.alert("Could not save", err?.data?.message ?? "Please try again.");
    }
  }

  function confirmDelete(id: string) {
    Alert.alert("Delete template", "Remove this quick-reply template?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTemplate(id).unwrap();
          } catch (err: any) {
            Alert.alert("Could not delete", err?.data?.message ?? "Please try again.");
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      <GradientHeader safeTop={false}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 30, height: 30, borderRadius: 15,
              backgroundColor: "rgba(151,178,255,0.14)",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="back" size={15} color={headerGradient.text} />
          </View>
          <View>
            <Text style={{ fontSize: 17, fontFamily: font.display, color: headerGradient.text }}>
              Quick Reply Templates
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
              AI Reply Settings
            </Text>
          </View>
        </TouchableOpacity>
      </GradientHeader>

      {/* ── AI Toggles ── */}
      <Reveal>
        <View style={{ padding: 10 }}>
          {[
            { label: "AI Auto-Reply", sub: "Responds to FAQs based on listing data", val: autoReply, set: setAutoReply },
            { label: "AI drafts for me to review", sub: "AI suggests, you approve before sending", val: aiDraft, set: setAiDraft },
          ].map((tg) => (
            <GlassCard
              key={tg.label}
              padded={false}
              style={{
                flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                padding: 10, marginBottom: 8,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>{tg.label}</Text>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>{tg.sub}</Text>
              </View>
              <TouchableOpacity
                onPress={() => tg.set(!tg.val)}
                style={{
                  width: 38, height: 22, borderRadius: 11,
                  backgroundColor: tg.val ? t.accent : t.line,
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff",
                    position: "absolute", left: tg.val ? 18 : 2,
                  }}
                />
              </TouchableOpacity>
            </GlassCard>
          ))}
        </View>
      </Reveal>

      {/* ── AI Categories ── */}
      <Reveal delay={motion.stagger}>
        <View style={{ paddingHorizontal: space.lg, marginBottom: 10 }}>
          <Text
            style={{
              fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 1.4,
              textTransform: "uppercase", color: t.heading,
              marginBottom: 8, paddingBottom: 4,
              borderBottomWidth: 1, borderBottomColor: t.lineSoft,
            }}
          >
            AI Auto-replies active for
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {AI_CATEGORIES.map((cat, i) => (
              <TouchableOpacity
                key={cat.label}
                onPress={() => {
                  const next = [...activeAI];
                  next[i] = !next[i];
                  setActiveAI(next);
                }}
                style={{
                  paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: activeAI[i] ? t.accent : t.line,
                  backgroundColor: activeAI[i] ? t.accent : t.surface,
                  flexDirection: "row", alignItems: "center", gap: 4,
                }}
              >
                <Icon name={cat.icon} size={11} color={activeAI[i] ? t.onAccent : t.muted} />
                <Text
                  style={{
                    fontSize: 10, fontFamily: font.bodySemi,
                    color: activeAI[i] ? t.onAccent : t.text,
                  }}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Reveal>

      {/* ── Template count ── */}
      <Reveal delay={motion.stagger * 1.5}>
        <View
          style={{
            flexDirection: "row", justifyContent: "space-between", alignItems: "center",
            paddingHorizontal: space.lg, paddingBottom: 8,
          }}
        >
          <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>Saved templates</Text>
          <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
            {templates.length} saved
          </Text>
        </View>

        {/* ── Templates ── */}
        {isLoading ? (
          <View style={{ paddingVertical: 24, alignItems: "center" }}>
            <ActivityIndicator color={t.accent} />
          </View>
        ) : templates.length === 0 ? (
          <Text style={{ paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>
            No templates yet. Create one below to reply to guests faster.
          </Text>
        ) : (
          templates.map((tmpl) => {
            const isCustom = (tmpl.tag ?? "custom") === "custom";
            const tagColor = isCustom ? t.accent : t.ok;
            const tagBg = isCustom ? t.accentDim : t.okDim;
            return (
              <GlassCard
                key={tmpl.id}
                padded={false}
                style={{ marginHorizontal: space.lg, marginBottom: 7, padding: 11 }}
              >
                <View
                  style={{
                    flexDirection: "row", alignItems: "center",
                    justifyContent: "space-between", marginBottom: 3,
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text }}>{tmpl.title}</Text>
                  <View
                    style={{
                      backgroundColor: tagBg, borderRadius: radius.pill,
                      paddingHorizontal: 8, paddingVertical: 2,
                    }}
                  >
                    <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: tagColor }}>
                      {isCustom ? "Custom" : "Default"}
                    </Text>
                  </View>
                </View>
                <Text
                  style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15 }}
                  numberOfLines={2}
                >
                  {tmpl.body}
                </Text>
                <View style={{ flexDirection: "row", gap: 14, marginTop: 8 }}>
                  <TouchableOpacity
                    onPress={() => setEditing({ id: tmpl.id, title: tmpl.title, body: tmpl.body })}
                    style={{ flexDirection: "row", alignItems: "center", gap: 3 }}
                  >
                    <Icon name="edit" size={11} color={t.accent} />
                    <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.accent }}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => confirmDelete(tmpl.id)}
                    style={{ flexDirection: "row", alignItems: "center", gap: 3 }}
                  >
                    <Icon name="trash" size={11} color={t.bad} />
                    <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.bad }}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </GlassCard>
            );
          })
        )}
      </Reveal>

      {/* ── Add new ── */}
      <Reveal delay={motion.stagger * 2}>
        <PressableScale
          onPress={() => setEditing({ title: "", body: "" })}
          style={{
            marginHorizontal: space.lg, marginBottom: 24,
            borderWidth: 1.5, borderStyle: "dashed", borderColor: t.accent,
            borderRadius: radius.md, padding: 12,
            flexDirection: "row", alignItems: "center", gap: 10,
            backgroundColor: t.accentDim,
          }}
        >
          <View
            style={{
              width: 32, height: 32, backgroundColor: t.surface, borderRadius: radius.sm,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="add" size={16} color={t.accent} />
          </View>
          <View>
            <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>
              Create new template
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
              Save a reply you send often
            </Text>
          </View>
        </PressableScale>
      </Reveal>

      {/* ── Create / edit modal ── */}
      <Modal visible={!!editing} transparent animationType="slide" onRequestClose={() => setEditing(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: t.ground, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 18, gap: 12 }}>
            <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: t.text }}>
              {editing?.id ? "Edit template" : "New template"}
            </Text>
            <TextInput
              value={editing?.title ?? ""}
              onChangeText={(v) => setEditing((e) => (e ? { ...e, title: v } : e))}
              placeholder="Title (e.g. Pricing Enquiry)"
              placeholderTextColor={t.faint}
              style={{
                borderWidth: 1, borderColor: t.line, borderRadius: radius.md,
                paddingHorizontal: 12, paddingVertical: 10, color: t.text, fontSize: 13,
              }}
            />
            <TextInput
              value={editing?.body ?? ""}
              onChangeText={(v) => setEditing((e) => (e ? { ...e, body: v } : e))}
              placeholder="Message body…"
              placeholderTextColor={t.faint}
              multiline
              style={{
                borderWidth: 1, borderColor: t.line, borderRadius: radius.md,
                paddingHorizontal: 12, paddingVertical: 10, color: t.text, fontSize: 13,
                minHeight: 96, textAlignVertical: "top",
              }}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={() => setEditing(null)}
                style={{ flex: 1, padding: 12, borderRadius: radius.md, backgroundColor: t.surface, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={saveEditing}
                disabled={saving}
                style={{ flex: 1, padding: 12, borderRadius: radius.md, backgroundColor: t.accent, alignItems: "center", opacity: saving ? 0.6 : 1 }}
              >
                {saving ? (
                  <ActivityIndicator color={t.onAccent} />
                ) : (
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.onAccent }}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
