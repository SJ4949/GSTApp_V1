import { DataIcon } from "@/components/ui/DataIcon";
import { Switch } from "react-native";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { OPERATING_MONTHS } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import { useStepColors } from "@/theme/stepColors";

const DISTRICTS_GOA = ["North Goa", "South Goa", "Baga / Calangute", "Anjuna / Vagator", "Arambol", "Palolem / Colva", "Panaji / Ponda"];

function SectionLabel({ label, note }: { label: string; note?: string }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{label}</Text>
      {note ? <Text style={{ fontSize: 9, color: C.faint }}>{note}</Text> : null}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.violetMid : C.surface, borderColor: active ? C.violetMid : C.border }}>
      <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

function ToggleRow({ label, sub, value, onChange }: { label: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
      <View style={{ flex: 1, marginRight: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{label}</Text>
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: C.border, true: C.violetMid }} thumbColor="#fff" />
    </View>
  );
}

export default function StepOperatingRegions() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useAAForm();

  function toggleDistrict(d: string) {
    const cur = values.districts;
    setFieldValue("districts", cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]);
  }
  function toggleMonth(m: string) {
    const cur = values.operatingMonths;
    setFieldValue("operatingMonths", cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]);
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>📍</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>Activities are searched by region. Different activities may happen at different sites — e.g., paragliding at Arambol Hills, scuba diving at Grande Island. Add exact sites per activity in Step 5.</Text>
      </View>

      <SectionLabel label="Primary operating state" />
      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>State <Text style={{ color: C.amber }}>*</Text></Text>
        <TextInput style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text }} value={values.primaryState} onChangeText={(v) => setFieldValue("primaryState", v)} placeholder="e.g. Goa" placeholderTextColor={C.faint} />
        {touched.primaryState && errors.primaryState ? <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.primaryState as string}</Text> : null}
      </View>

      <SectionLabel label="Districts & specific areas" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {DISTRICTS_GOA.map((d) => (
          <Chip key={d} label={d} active={values.districts.includes(d)} onPress={() => toggleDistrict(d)} />
        ))}
      </View>

      {/* Activity-specific sites preview */}
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 10 }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, marginBottom: 8 }}>
          Activity-specific sites <Text style={{ fontSize: 9, color: C.muted, fontWeight: "400" }}>(added per activity in Step 5)</Text>
        </Text>
        {[{ emoji: "adventure_activity", name: "Paragliding", site: "Arambol Hills, North Goa" }, { emoji: "water", name: "Scuba Diving", site: "Grande Island, Goa" }].map((item) => (
          <View key={item.name} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 7 }}>
            <DataIcon glyph={item.emoji} size={14} color={C.blue} />
            <Text style={{ fontSize: 11, color: C.violetMid, fontWeight: "500" }}>{item.name}</Text>
            <Text style={{ fontSize: 11, color: C.muted }}>→ {item.site}</Text>
          </View>
        ))}
        <Text style={{ fontSize: 11, color: C.faint }}>+ More sites added automatically when you create activities</Text>
      </View>

      <SectionLabel label="Additional regions" note="if you operate across multiple states" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.violetLight, borderWidth: 1.5, borderColor: C.violetPale, borderRadius: 10, padding: 12, marginBottom: 8 }}>
        <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: C.violetPale, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 16 }}>📍</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.violetMid }}>Region 1 — {values.primaryState || "Your state"}</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>Primary operating state · {values.districts.length} districts selected</Text>
        </View>
        <Text style={{ fontSize: 10, color: C.violetMid, fontWeight: "600" }}>Primary</Text>
      </View>
      <TouchableOpacity style={{ borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, paddingVertical: 10, alignItems: "center", justifyContent: "center", marginBottom: 14, backgroundColor: "transparent" }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>+ Add another operating region</Text>
      </TouchableOpacity>

      <SectionLabel label="Getting participants to the activity site" />
      <ToggleRow label="Hotel / accommodation pickup" sub="You or a partner transports participants to the site" value={values.hotelPickup} onChange={(v) => setFieldValue("hotelPickup", v)} />
      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>Pickup charge <Text style={{ fontSize: 9, color: C.faint, fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>(if applicable)</Text></Text>
        <TextInput style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text }} value={values.pickupCharge} onChangeText={(v) => setFieldValue("pickupCharge", v)} placeholder="e.g. ₹200 per person from Calangute beach…" placeholderTextColor={C.faint} />
      </View>
      <ToggleRow label="Meeting point only (no pickup)" sub="Participants come to activity site themselves" value={values.meetingPointOnly} onChange={(v) => setFieldValue("meetingPointOnly", v)} />

      <SectionLabel label="Operating months" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {OPERATING_MONTHS.map((m) => (
          <Chip key={m} label={m} active={values.operatingMonths.includes(m)} onPress={() => toggleMonth(m)} />
        ))}
      </View>
      {touched.operatingMonths && errors.operatingMonths ? <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.operatingMonths as string}</Text> : null}
    </ScrollView>
  );
}
