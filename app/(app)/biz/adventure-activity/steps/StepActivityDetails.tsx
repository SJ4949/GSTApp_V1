import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { DIFFICULTY_LEVELS, MEDICAL_EXCLUSIONS, PRIOR_EXPERIENCE_OPTIONS, QUICK_INCLUSIONS_ACTIVITY } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import type { DifficultyLevel } from "../types";

const C = {
  violetMid: "#5B2D9E", violetLight: "#EEE8FA",
  border: "#DDD5EE", muted: "#6E6880", text: "#1C2B3A", cream2: "#EDE8F5",
  amber: "#E8A04A", amberLight: "#FDF8F1",
  green: "#1B7A55", red: "#C0392B",
};

function SectionLabel({ label, required }: { label: string; required?: boolean }) {
  return <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>{label}{required ? <Text style={{ color: C.amber }}> *</Text> : null}</Text>;
}

function Field({ label, value, onChange, placeholder, multiline, required }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; required?: boolean;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
        {label}{required ? <Text style={{ color: C.amber }}> *</Text> : null}
      </Text>
      <TextInput style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text, minHeight: multiline ? 62 : 42, textAlignVertical: multiline ? "top" : "center" }} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#B0AAC0" multiline={multiline} />
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.violetMid : "#fff", borderColor: active ? C.violetMid : C.border, marginBottom: 5 }}>
      <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function StepActivityDetails() {
  const { values, setFieldValue, errors, touched } = useAAForm();

  function toggleMedical(v: string) {
    const cur = values.medicalExclusions;
    setFieldValue("medicalExclusions", cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]);
  }
  function toggleInclusion(v: string) {
    const cur = values.quickInclusions;
    const newList = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    setFieldValue("quickInclusions", newList);
    if (!cur.includes(v)) setFieldValue("inclusions", [...values.inclusions, v]);
    else setFieldValue("inclusions", values.inclusions.filter((x) => x !== v));
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">

      <Field label="Activity name" value={values.activityName} onChange={(v) => setFieldValue("activityName", v)} placeholder="Paragliding — Arambol Hills" required />
      {touched.activityName && errors.activityName ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.activityName as string}</Text> : null}

      <Field label="Specific location / activity site" value={values.activitySite} onChange={(v) => setFieldValue("activitySite", v)} placeholder="Arambol Hills, North Goa · 📍 GPS pinned" required />
      {touched.activitySite && errors.activitySite ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.activitySite as string}</Text> : null}

      <Field label="Description" value={values.activityDescription} onChange={(v) => setFieldValue("activityDescription", v)} placeholder="Soar over the beach with an experienced tandem pilot. Experience breathtaking views…" multiline required />

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Duration" value={values.duration} onChange={(v) => setFieldValue("duration", v)} placeholder="20 minutes" required /></View>
        <View style={{ flex: 1 }}><Field label="Activity format" value={values.format} onChange={(v) => setFieldValue("format", v)} placeholder="Tandem / Group…" /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Min group size" value={values.minGroupSize} onChange={(v) => setFieldValue("minGroupSize", v)} placeholder="1" /></View>
        <View style={{ flex: 1 }}><Field label="Max group / session" value={values.maxGroupSize} onChange={(v) => setFieldValue("maxGroupSize", v)} placeholder="e.g. 6" required /></View>
      </View>
      {touched.maxGroupSize && errors.maxGroupSize ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.maxGroupSize as string}</Text> : null}

      <SectionLabel label="Difficulty & risk level" required />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
        {DIFFICULTY_LEVELS.map((d) => {
          const sel = values.difficulty === d.key;
          return (
            <TouchableOpacity key={d.key} onPress={() => setFieldValue("difficulty", d.key as DifficultyLevel)} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, backgroundColor: sel ? d.bg : "#fff", borderColor: sel ? d.borderColor : C.border }}>
              <Text style={{ fontSize: 11, fontWeight: "500", color: sel ? d.color : C.text }}>{d.emoji} {d.key}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={{ fontSize: 10, color: C.muted, marginBottom: 12 }}>
        {DIFFICULTY_LEVELS.find((d) => d.key === values.difficulty)?.key === "Moderate" ? "Moderate: supervised activity with trained instructor, minimal personal risk for participant" : `${values.difficulty} level activity`}
      </Text>

      <SectionLabel label="Participant requirements" required />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Min age" value={values.minAge} onChange={(v) => setFieldValue("minAge", v)} placeholder="10 yrs" /></View>
        <View style={{ flex: 1 }}><Field label="Max age" value={values.maxAge} onChange={(v) => setFieldValue("maxAge", v)} placeholder="65 yrs" /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Min weight" value={values.minWeight} onChange={(v) => setFieldValue("minWeight", v)} placeholder="30 kg" /></View>
        <View style={{ flex: 1 }}><Field label="Max weight" value={values.maxWeight} onChange={(v) => setFieldValue("maxWeight", v)} placeholder="110 kg" required /></View>
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>Medical exclusions <Text style={{ color: C.amber }}>*</Text></Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {MEDICAL_EXCLUSIONS.map((m) => <Chip key={m} label={m} active={values.medicalExclusions.includes(m)} onPress={() => toggleMedical(m)} />)}
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>Prior experience required</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {PRIOR_EXPERIENCE_OPTIONS.map((opt) => <Chip key={opt} label={opt} active={values.priorExperience === opt} onPress={() => setFieldValue("priorExperience", opt)} />)}
      </View>

      <SectionLabel label="What's included & excluded" required />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {QUICK_INCLUSIONS_ACTIVITY.map((item) => <Chip key={item} label={item} active={values.quickInclusions.includes(item)} onPress={() => toggleInclusion(item)} />)}
      </View>

      {/* Inc / Exc builder */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 10, borderWidth: 1.5, borderColor: C.border, borderTopWidth: 3, borderTopColor: C.green }}>
          <Text style={{ fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6, color: C.green, marginBottom: 6 }}>✅ Included</Text>
          {values.inclusions.map((item) => (
            <View key={item} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 3, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
              <Text style={{ fontSize: 10, color: C.text, flex: 1 }}>{item}</Text>
              <TouchableOpacity onPress={() => { setFieldValue("inclusions", values.inclusions.filter((x) => x !== item)); setFieldValue("quickInclusions", values.quickInclusions.filter((x) => x !== item)); }}><Text style={{ color: C.muted, fontSize: 14 }}>×</Text></TouchableOpacity>
            </View>
          ))}
          <TextInput style={{ fontSize: 10, color: C.muted, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: C.border }} placeholder="Add item…" placeholderTextColor="#B0AAC0" onSubmitEditing={(e) => { if (e.nativeEvent.text.trim()) setFieldValue("inclusions", [...values.inclusions, e.nativeEvent.text.trim()]); }} returnKeyType="done" />
        </View>
        <View style={{ flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 10, borderWidth: 1.5, borderColor: C.border, borderTopWidth: 3, borderTopColor: C.red }}>
          <Text style={{ fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6, color: C.red, marginBottom: 6 }}>❌ Excluded</Text>
          {values.exclusions.map((item) => (
            <View key={item} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 3, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
              <Text style={{ fontSize: 10, color: C.text, flex: 1 }}>{item}</Text>
              <TouchableOpacity onPress={() => setFieldValue("exclusions", values.exclusions.filter((x) => x !== item))}><Text style={{ color: C.muted, fontSize: 14 }}>×</Text></TouchableOpacity>
            </View>
          ))}
          <TextInput style={{ fontSize: 10, color: C.muted, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: C.border }} placeholder="Add item…" placeholderTextColor="#B0AAC0" onSubmitEditing={(e) => { if (e.nativeEvent.text.trim()) setFieldValue("exclusions", [...values.exclusions, e.nativeEvent.text.trim()]); }} returnKeyType="done" />
        </View>
      </View>

      <SectionLabel label="Activity photos" required />
      <View style={{ backgroundColor: C.amberLight, borderLeftWidth: 3, borderLeftColor: C.amber, borderRadius: 6, padding: 10, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15 }}><Text style={{ fontWeight: "700", color: "#C47E2A" }}>Required shots:</Text> Activity in action, participant experience, safety briefing / equipment, view from activity site.</Text>
      </View>
      <View style={{ borderWidth: 2, borderStyle: "dashed", borderColor: C.border, borderRadius: 14, padding: 16, alignItems: "center", backgroundColor: "#F8F5FC" }}>
        <Text style={{ fontSize: 26, marginBottom: 6 }}>📸</Text>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}>Add activity photos</Text>
        <Text style={{ fontSize: 10, color: C.muted, marginBottom: 10 }}>Min 4 photos · JPG/PNG · max 10MB each</Text>
        <TouchableOpacity style={{ backgroundColor: C.violetMid, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Text style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}>Choose Photos</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
