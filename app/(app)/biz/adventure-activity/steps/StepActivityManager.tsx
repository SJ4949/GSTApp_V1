import { DataIcon } from "@/components/ui/DataIcon";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { ACTIVITY_CATEGORIES } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import type { ActivityCard } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

// token names — resolved against the live palette at render time
const STATUS_COLORS: Record<string, { bg: keyof StepColors; color: keyof StepColors; label: string }> = {
  live: { bg: "greenBg", color: "green", label: "🟢 Live" },
  draft: { bg: "amberLight", color: "amber", label: "Draft" },
  review: { bg: "blueBg", color: "blue", label: "In Review" },
};

const BANNER_COLORS: Record<string, string> = {
  paragliding: "#C8D8F5", scuba: "#A8D8E8", surfing: "#88B8D0",
  climbing: "#D8C8B8", biking: "#C8E8C8", rafting: "#A8D8F8",
  bungee: "#D0C8E8", kayaking: "#C8E8D8", camping: "#E8D8B8",
};

export default function StepActivityManager() {
  const C = useStepColors();
  const { values, setFieldValue } = useAAForm();

  function addActivity() {
    const cat = ACTIVITY_CATEGORIES.find((c) => c.key === values.selectedCategoryForNew);
    if (!cat) return;
    const newCard: ActivityCard = {
      id: Date.now().toString(),
      name: `New ${cat.label}`,
      category: cat.key,
      emoji: cat.emoji,
      format: "Group",
      duration: "—",
      difficulty: "Moderate",
      adultPrice: "—",
      maxPerSession: "—",
      status: "draft",
    };
    setFieldValue("activities", [...values.activities, newCard]);
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🎯</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Each activity has its own pricing, safety details, photos, and participant limits. Use <Text style={{ fontWeight: "700" }}>Clone</Text> to quickly copy similar activities (e.g., beginner vs advanced paragliding).
        </Text>
      </View>

      {/* Existing activity cards */}
      {values.activities.length > 0 && (
        <>
          <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
            Your activities ({values.activities.length} added)
          </Text>
          {values.activities.map((act) => {
            const st = STATUS_COLORS[act.status] ?? STATUS_COLORS.draft;
            const bannerColor = BANNER_COLORS[act.category] ?? "#C8C8E8";
            return (
              <View key={act.id} style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 16, overflow: "hidden", marginBottom: 12 }}>
                <View style={{ height: 80, backgroundColor: bannerColor, alignItems: "center", justifyContent: "center" }}>
                  <DataIcon glyph={act.emoji} size={26} color={C.blue} />
                  <View style={{ position: "absolute", top: 8, right: 8, backgroundColor: st.bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 9, fontWeight: "600", color: st.color }}>{st.label}</Text>
                  </View>
                </View>
                <View style={{ padding: 12 }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: C.text, marginBottom: 2 }}>{act.name}</Text>
                  <Text style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}>{act.emoji} {act.format} · {act.duration} · {act.difficulty}</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                    {[{ l: "Adult price", v: act.adultPrice }, { l: "Max per session", v: act.maxPerSession }].map(({ l, v }) => (
                      <View key={l} style={{ flex: 1, minWidth: "44%", backgroundColor: C.cream, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 6 }}>
                        <Text style={{ fontSize: 9, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 1 }}>{l}</Text>
                        <Text style={{ fontSize: 11, fontWeight: "600", color: l === "Adult price" ? C.violetMid : C.text }}>{v}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <View style={{ flexDirection: "row", gap: 6, paddingHorizontal: 14, paddingBottom: 10 }}>
                  {["✏️ Edit", "📋 Clone", "📅 Slots"].map((label, i) => (
                    <TouchableOpacity key={label} style={{ flex: 1, borderWidth: 1, borderColor: i === 2 ? C.violetMid : C.border, borderRadius: 8, paddingVertical: 6, alignItems: "center", backgroundColor: i === 2 ? C.violetMid : C.surface }}>
                      <Text style={{ fontSize: 10, fontWeight: "500", color: i === 2 ? "#fff" : C.muted }}>{label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          })}
        </>
      )}

      {/* Add new — category grid */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Add a new activity — choose category
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {ACTIVITY_CATEGORIES.map((cat) => {
          const sel = values.selectedCategoryForNew === cat.key;
          return (
            <TouchableOpacity key={cat.key} onPress={() => setFieldValue("selectedCategoryForNew", cat.key)} style={{ width: "30%", backgroundColor: sel ? C.violetLight : C.surface, borderRadius: 12, borderWidth: 1.5, borderColor: sel ? C.violetMid : C.border, padding: 10, alignItems: "center" }}>
              <DataIcon glyph={cat.emoji} size={22} color={C.blue} />
              <Text style={{ fontSize: 9, fontWeight: "500", color: C.text, textAlign: "center" }}>{cat.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity onPress={addActivity} style={{ backgroundColor: C.violetMid, borderRadius: 10, paddingVertical: 12, alignItems: "center", marginBottom: 10 }}>
        <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>
          + Add {ACTIVITY_CATEGORIES.find((c) => c.key === values.selectedCategoryForNew)?.label ?? "Activity"} →
        </Text>
      </TouchableOpacity>

      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12 }}>
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>Already added a similar activity? Use <Text style={{ fontWeight: "700" }}>Clone</Text> on any existing card — pre-fills all details. You only need to update the name and price.</Text>
      </View>
    </ScrollView>
  );
}
