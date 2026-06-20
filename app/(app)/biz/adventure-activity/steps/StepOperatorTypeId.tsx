import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ACTIVITY_CATEGORY_CHIPS, CERTIFICATIONS, OPERATOR_TYPES, YEARS_OF_OPERATION } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";

const C = {
  violet: "#3A1A6B", violetMid: "#5B2D9E", violetLight: "#EEE8FA", violetPale: "#D4C2F0", violetAccent: "#8B5CF6",
  border: "#DDD5EE", muted: "#6E6880", text: "#1C2B3A", cream2: "#EDE8F5",
  blue: "#1565C0", blueBg: "#E8F1FB", amber: "#E8A04A",
};

const OPERATOR_ID = "ADV-IN-07231-SK";

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.violetMid : "#fff", borderColor: active ? C.violetMid : C.border, marginBottom: 6 }}>
      <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function StepOperatorTypeId() {
  const { values, setFieldValue, errors, touched } = useAAForm();

  function toggle(field: "activityCategories" | "certifications", val: string) {
    const cur = values[field] as string[];
    setFieldValue(field, cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]);
  }

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
      {/* Operator ID Banner */}
      <View style={{ backgroundColor: C.violet, paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Your Unique Operator ID</Text>
          <Text style={{ fontSize: 14, fontWeight: "600", color: C.violetAccent, letterSpacing: 1, fontFamily: "monospace" }}>{OPERATOR_ID}</Text>
        </View>
        <Text style={{ fontSize: 10, color: C.amber }}>Copy ID</Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        {/* Info */}
        <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
          <Text style={{ fontSize: 14 }}>🪪</Text>
          <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
            Your Operator ID <Text style={{ fontWeight: "700" }}>{OPERATOR_ID}</Text> is permanent. Adventurers can find and re-book you directly by this ID. Appears on all booking confirmations and waivers.
          </Text>
        </View>

        {/* Type cards */}
        {OPERATOR_TYPES.map((type) => {
          const sel = values.operatorType === type.label;
          return (
            <TouchableOpacity key={type.label} onPress={() => setFieldValue("operatorType", type.label)} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: sel ? C.violetLight : "#fff", borderRadius: 14, borderWidth: 1.5, borderColor: sel ? C.violetMid : C.border, padding: 13, marginBottom: 9 }}>
              <View style={{ width: 42, height: 42, borderRadius: 11, backgroundColor: sel ? C.violetPale : C.cream2, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 21 }}>{type.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: "500", color: C.text, marginBottom: 2 }}>{type.label}</Text>
                <Text style={{ fontSize: 10, color: C.muted }}>{type.desc}</Text>
              </View>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? C.violetMid : C.border, backgroundColor: sel ? C.violetMid : "transparent", alignItems: "center", justifyContent: "center" }}>
                {sel && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff" }} />}
              </View>
            </TouchableOpacity>
          );
        })}
        {touched.operatorType && errors.operatorType ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.operatorType as string}</Text> : null}

        {/* Years of operation */}
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
          Years of operation <Text style={{ color: C.amber }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {YEARS_OF_OPERATION.map((opt) => (
            <Chip key={opt} label={opt} active={values.yearsOfOperation === opt} onPress={() => setFieldValue("yearsOfOperation", opt)} />
          ))}
        </View>
        {touched.yearsOfOperation && errors.yearsOfOperation ? <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 6 }}>{errors.yearsOfOperation as string}</Text> : null}

        {/* Activity categories */}
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
          Activity categories you offer <Text style={{ color: C.amber }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {ACTIVITY_CATEGORY_CHIPS.map((cat) => (
            <Chip key={cat} label={cat} active={values.activityCategories.includes(cat)} onPress={() => toggle("activityCategories", cat)} />
          ))}
        </View>
        {touched.activityCategories && errors.activityCategories ? <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 6 }}>{errors.activityCategories as string}</Text> : null}

        {/* Certifications */}
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
          Certifications held <Text style={{ fontSize: 9, color: "#B0AAC0", fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>optional — adds trust badges</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {CERTIFICATIONS.map((cert) => (
            <Chip key={cert} label={cert} active={values.certifications.includes(cert)} onPress={() => toggle("certifications", cert)} />
          ))}
        </View>

        <View style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
            Other certification <Text style={{ fontSize: 9, color: "#B0AAC0", fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>(enter manually)</Text>
          </Text>
          <TextInput style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text }} value={values.otherCertification} onChangeText={(v) => setFieldValue("otherCertification", v)} placeholder="Type certification name…" placeholderTextColor="#B0AAC0" />
        </View>
      </View>
    </ScrollView>
  );
}
