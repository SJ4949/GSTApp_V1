import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ACCREDITATIONS, AGENT_TYPES, EXPERIENCE_OPTIONS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";

const C = {
  teal: "#0D7377",
  tealBg: "#E0F4F4",
  tealLight: "#C5ECEC",
  tealAccent: "#4DD9DC",
  border: "#E8E0D5",
  muted: "#8B8078",
  text: "#1C2B3A",
  navy: "#1C2B3A",
  cream2: "#F4EFE8",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  amber: "#E8A04A",
};

const AGENT_ID = "AGT-IN-20489-RK";

function SectionLabel({ label, note }: { label: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, marginTop: 14, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, gap: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{label}</Text>
      {note ? <Text style={{ fontSize: 9, color: "#B8AFA6" }}>{note}</Text> : null}
    </View>
  );
}

function ChipGroup({ options, selected, onToggle, single }: { options: string[]; selected: string[]; onToggle: (v: string) => void; single?: boolean }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map((opt) => {
        const active = single ? selected[0] === opt : selected.includes(opt);
        return (
          <TouchableOpacity key={opt} onPress={() => onToggle(opt)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.teal : "#fff", borderColor: active ? C.teal : C.border }}>
            <Text style={{ fontSize: 11, color: active ? "#fff" : C.text, fontWeight: active ? "600" : "400" }}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function StepAgentTypeId() {
  const { values, setFieldValue, errors, touched } = useTravelAgentForm();

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 0 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">

      {/* Agent ID Banner */}
      <View style={{ backgroundColor: C.navy, paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <View>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Your Unique Agent ID</Text>
          <Text style={{ fontSize: 14, fontWeight: "600", color: C.tealAccent, letterSpacing: 1, fontFamily: "monospace" }}>{AGENT_ID}</Text>
        </View>
        <Text style={{ fontSize: 10, color: C.amber }}>Copy ID</Text>
      </View>

      <View style={{ paddingHorizontal: 0 }}>
        {/* Info alert */}
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
          <Text style={{ fontSize: 14 }}>🪪</Text>
          <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
            Your Agent ID <Text style={{ fontWeight: "700" }}>{AGENT_ID}</Text> is permanent and unique to you. Even if another agent has the same name, your ID differentiates you. Share it with customers for direct lookups.
          </Text>
        </View>

        {/* Agent type cards */}
        {AGENT_TYPES.map((type) => {
          const selected = values.agentType === type.label;
          return (
            <TouchableOpacity key={type.label} onPress={() => setFieldValue("agentType", type.label)} style={{ flexDirection: "row", alignItems: "center", backgroundColor: selected ? C.tealBg : "#fff", borderRadius: 14, borderWidth: 1.5, borderColor: selected ? C.teal : C.border, padding: 13, marginBottom: 9 }}>
              <View style={{ width: 42, height: 42, borderRadius: 11, backgroundColor: selected ? C.tealLight : C.cream2, alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                <Text style={{ fontSize: 21 }}>{type.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: "500", color: C.text, marginBottom: 2 }}>{type.label}</Text>
                <Text style={{ fontSize: 10, color: C.muted }}>{type.desc}</Text>
              </View>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: selected ? C.teal : C.border, alignItems: "center", justifyContent: "center", backgroundColor: selected ? C.teal : "transparent" }}>
                {selected && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff" }} />}
              </View>
            </TouchableOpacity>
          );
        })}
        {touched.agentType && errors.agentType ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.agentType as string}</Text> : null}

        {/* Experience */}
        <SectionLabel label="Years of experience" note="*" />
        <ChipGroup options={EXPERIENCE_OPTIONS} selected={values.experience ? [values.experience] : []} onToggle={(v) => setFieldValue("experience", v)} single />
        {touched.experience && errors.experience ? <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 6 }}>{errors.experience as string}</Text> : null}

        {/* Accreditations */}
        <SectionLabel label="Industry accreditations" note="optional · adds trust badges" />
        <ChipGroup options={ACCREDITATIONS} selected={values.accreditations} onToggle={(v) => { const cur = values.accreditations; setFieldValue("accreditations", cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]); }} />

        <View style={{ marginTop: 12, marginBottom: 4 }}>
          <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>Accreditation / Membership number <Text style={{ color: "#B8AFA6", fontWeight: "400", fontSize: 9, textTransform: "none", letterSpacing: 0 }}>optional</Text></Text>
          <TextInput style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, fontSize: 12, color: C.text }} value={values.accreditationNumber} onChangeText={(v) => setFieldValue("accreditationNumber", v)} placeholder="e.g. IATA 12-34567" placeholderTextColor="#B8AFA6" />
        </View>
      </View>
    </ScrollView>
  );
}
