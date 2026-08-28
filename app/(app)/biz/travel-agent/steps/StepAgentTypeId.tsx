import { Icon, IconName } from "@/components/ui/Icon";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import { PLACEHOLDER_LISTING_ID } from "../../constants/listingId";
import { Clipboard, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ACCREDITATIONS, AGENT_TYPES, EXPERIENCE_OPTIONS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";
import { useStepColors } from "@/theme/stepColors";

const AGENT_ID = PLACEHOLDER_LISTING_ID.agent;

function SectionLabel({ label, note }: { label: string; note?: string }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, marginTop: 14, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, gap: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{label}</Text>
      {note ? <Text style={{ fontSize: 9, color: C.faint }}>{note}</Text> : null}
    </View>
  );
}

function ChipGroup({ options, selected, onToggle, single }: { options: string[]; selected: string[]; onToggle: (v: string) => void; single?: boolean }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map((opt) => {
        const active = single ? selected[0] === opt : selected.includes(opt);
        return (
          <TouchableOpacity key={opt} onPress={() => onToggle(opt)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.teal : C.surface, borderColor: active ? C.teal : C.border }}>
            <Text style={{ fontSize: 11, color: active ? "#fff" : C.text, fontWeight: active ? "600" : "400" }}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function StepAgentTypeId() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useTravelAgentForm();

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">

      <UniqueIdBanner label="Your unique agent ID" id={AGENT_ID} />

      <View style={{ paddingHorizontal: 0 }}>
        {/* Info alert */}
        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
          <Text style={{ fontSize: 14 }}>🪪</Text>
          <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
            Your Agent ID <Text style={{ fontWeight: "700" }}>{AGENT_ID}</Text> is permanent and unique to you. Even if another agent has the same name, your ID differentiates you. Share it with customers for direct lookups.
          </Text>
        </View>

        {/* Agent type cards */}
        {AGENT_TYPES.map((type) => (
          <TypeCard
            key={type.label}
            icon={type.emoji as IconName}
            title={type.label}
            desc={type.desc}
            selected={values.agentType === type.label}
            onPress={() => setFieldValue("agentType", type.label)}
          />
        ))}
        {touched.agentType && errors.agentType ? <Text style={{ color: C.red, fontSize: 12, marginBottom: 8 }}>{errors.agentType as string}</Text> : null}

        {/* Experience */}
        <SectionLabel label="Years of experience" note="*" />
        <ChipGroup options={EXPERIENCE_OPTIONS} selected={values.experience ? [values.experience] : []} onToggle={(v) => setFieldValue("experience", v)} single />
        {touched.experience && errors.experience ? <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.experience as string}</Text> : null}

        {/* Accreditations */}
        <SectionLabel label="Industry accreditations" note="optional · adds trust badges" />
        <ChipGroup options={ACCREDITATIONS} selected={values.accreditations} onToggle={(v) => { const cur = values.accreditations; setFieldValue("accreditations", cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]); }} />

        <View style={{ marginTop: 12, marginBottom: 4 }}>
          <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>Accreditation / Membership number <Text style={{ color: C.faint, fontWeight: "400", fontSize: 9, textTransform: "none", letterSpacing: 0 }}>optional</Text></Text>
          <TextInput style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, fontSize: 12, color: C.text }} value={values.accreditationNumber} onChangeText={(v) => setFieldValue("accreditationNumber", v)} placeholder="e.g. IATA 12-34567" placeholderTextColor={C.faint} />
        </View>
      </View>
    </ScrollView>
  );
}
