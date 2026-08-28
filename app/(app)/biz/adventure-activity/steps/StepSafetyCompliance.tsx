import { Switch } from "react-native";
import { ScrollView, Text, TextInput, View } from "react-native";
import { SAFETY_FEATURES } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import { useStepColors } from "@/theme/stepColors";

function SectionLabel({ label, required }: { label: string; required?: boolean }) {
  const C = useStepColors();
  return <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>{label}{required ? <Text style={{ color: C.amber }}> *</Text> : null}</Text>;
}

function Field({ label, value, onChange, placeholder, multiline, required }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; required?: boolean;
}) {
  const C = useStepColors();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
        {label}{required ? <Text style={{ color: C.amber }}> *</Text> : null}
      </Text>
      <TextInput style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text, minHeight: multiline ? 72 : 42, textAlignVertical: multiline ? "top" : "center" }} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.faint} multiline={multiline} />
    </View>
  );
}

export default function StepSafetyCompliance() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched, setField } = useAAForm();

  const safetyValues: Record<string, boolean> = {
    firstAidStaff: values.firstAidStaff,
    evacuationPlan: values.evacuationPlan,
    emergencyCommsDevice: values.emergencyCommsDevice,
    participantInsurance: values.participantInsurance,
    digitalWaiver: values.digitalWaiver,
    weatherCheck: values.weatherCheck,
    equipmentInspectionLog: values.equipmentInspectionLog,
    ageWeightVerified: values.ageWeightVerified,
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      {/* Critical alert */}
      <View style={{ backgroundColor: C.orangeBg, borderLeftWidth: 3, borderLeftColor: C.orange, borderRadius: 6, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 10, color: "#6A2E08", lineHeight: 17 }}>
          <Text style={{ fontWeight: "700", color: C.orange }}>⚠️ Critical section: </Text>
          Adventure activities carry inherent risk. Your safety information is reviewed by our team before approval. Inaccurate safety claims result in immediate suspension. All details are shown to participants before they book.
        </Text>
      </View>

      {/* Safety at a glance */}
      <SectionLabel label="Safety at a glance — live summary" />
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 14 }}>
        {SAFETY_FEATURES.map((f) => {
          const isOn = safetyValues[f.key] ?? false;
          return (
            <View key={f.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
              <Text style={{ fontSize: 11, color: C.text }}>{f.label.split(" ").slice(0, 4).join(" ")}</Text>
              <Text style={{ fontSize: 11, fontWeight: "600", color: isOn ? C.green : C.muted }}>{isOn ? "Yes ✓" : "No"}</Text>
            </View>
          );
        })}
      </View>

      {/* Safety toggles */}
      <SectionLabel label="Safety features — toggle each" />
      {SAFETY_FEATURES.map((f) => {
        const val = safetyValues[f.key] ?? false;
        return (
          <View key={f.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{f.label}</Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{f.sub}</Text>
            </View>
            <Switch value={val} onValueChange={(v) => setField(f.key, v)} trackColor={{ false: C.border, true: C.violetMid }} thumbColor="#fff" />
          </View>
        );
      })}

      {/* Evacuation plan */}
      <SectionLabel label="Emergency evacuation plan" required />
      <Field label="Evacuation plan details" value={values.evacuationPlanDetails} onChange={(v) => setFieldValue("evacuationPlanDetails", v)} placeholder="Participant assessed at launch site → Guide contacts coast guard via VHF radio → Nearest hospital: Name (XX km) · Helicopter LZ: Location…" multiline />

      {/* SOS contacts */}
      <SectionLabel label="SOS & emergency contacts" />
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: C.red, padding: 12, marginBottom: 14 }}>
        {[
          { label: "SOS / base contact", value: values.sosContactName || "—" },
          { label: "SOS phone", value: values.sosPhone || "—" },
          { label: "Nearest hospital", value: values.nearestHospital || "—" },
          { label: "Rescue authority", value: values.rescueAuthority || "—" },
        ].map(({ label, value }) => (
          <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{label}</Text>
            <Text style={{ fontSize: 11, color: C.muted }}>{value}</Text>
          </View>
        ))}
      </View>

      <Field label="SOS contact name" value={values.sosContactName} onChange={(v) => setFieldValue("sosContactName", v)} placeholder="Base camp or backup contact during activity…" required />
      {touched.sosContactName && errors.sosContactName ? <Text style={{ color: C.red, fontSize: 12, marginBottom: 8 }}>{errors.sosContactName as string}</Text> : null}
      <Field label="SOS phone number" value={values.sosPhone} onChange={(v) => setFieldValue("sosPhone", v)} placeholder="Always-available during activity sessions…" required />
      {touched.sosPhone && errors.sosPhone ? <Text style={{ color: C.red, fontSize: 12, marginBottom: 8 }}>{errors.sosPhone as string}</Text> : null}
      <Field label="Nearest hospital / rescue facility" value={values.nearestHospital} onChange={(v) => setFieldValue("nearestHospital", v)} placeholder="Name + estimated distance / time…" />
      <Field label="Relevant rescue authority" value={values.rescueAuthority} onChange={(v) => setFieldValue("rescueAuthority", v)} placeholder="Coast guard, mountain rescue, NDRF, etc." />
    </ScrollView>
  );
}
