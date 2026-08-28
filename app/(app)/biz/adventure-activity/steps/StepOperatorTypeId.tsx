import { Icon, IconName } from "@/components/ui/Icon";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import { PLACEHOLDER_LISTING_ID } from "../../constants/listingId";
import { Clipboard, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ACTIVITY_CATEGORY_CHIPS, CERTIFICATIONS, OPERATOR_TYPES, YEARS_OF_OPERATION } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import { useStepColors } from "@/theme/stepColors";

const OPERATOR_ID = PLACEHOLDER_LISTING_ID.adventure;

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.violetMid : C.surface, borderColor: active ? C.violetMid : C.border, marginBottom: 6 }}>
      <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function StepOperatorTypeId() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useAAForm();

  function toggle(field: "activityCategories" | "certifications", val: string) {
    const cur = values[field] as string[];
    setFieldValue(field, cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]);
  }

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <UniqueIdBanner label="Your unique operator ID" id={OPERATOR_ID} />
        {/* Info */}
        <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
          <Text style={{ fontSize: 14 }}>🪪</Text>
          <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
            Your Operator ID <Text style={{ fontWeight: "700" }}>{OPERATOR_ID}</Text> is permanent. Adventurers can find and re-book you directly by this ID. Appears on all booking confirmations and waivers.
          </Text>
        </View>

        {/* Type cards */}
        {OPERATOR_TYPES.map((type) => (
          <TypeCard
            key={type.label}
            icon={type.emoji as IconName}
            title={type.label}
            desc={type.desc}
            selected={values.operatorType === type.label}
            onPress={() => setFieldValue("operatorType", type.label)}
          />
        ))}
        {touched.operatorType && errors.operatorType ? <Text style={{ color: C.red, fontSize: 12, marginBottom: 8 }}>{errors.operatorType as string}</Text> : null}

        {/* Years of operation */}
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
          Years of operation <Text style={{ color: C.amber }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {YEARS_OF_OPERATION.map((opt) => (
            <Chip key={opt} label={opt} active={values.yearsOfOperation === opt} onPress={() => setFieldValue("yearsOfOperation", opt)} />
          ))}
        </View>
        {touched.yearsOfOperation && errors.yearsOfOperation ? <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.yearsOfOperation as string}</Text> : null}

        {/* Activity categories */}
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
          Activity categories you offer <Text style={{ color: C.amber }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {ACTIVITY_CATEGORY_CHIPS.map((cat) => (
            <Chip key={cat} label={cat} active={values.activityCategories.includes(cat)} onPress={() => toggle("activityCategories", cat)} />
          ))}
        </View>
        {touched.activityCategories && errors.activityCategories ? <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.activityCategories as string}</Text> : null}

        {/* Certifications */}
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
          Certifications held <Text style={{ fontSize: 9, color: C.faint, fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>optional — adds trust badges</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {CERTIFICATIONS.map((cert) => (
            <Chip key={cert} label={cert} active={values.certifications.includes(cert)} onPress={() => toggle("certifications", cert)} />
          ))}
        </View>

        <View style={{ marginTop: 12 }}>
          <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
            Other certification <Text style={{ fontSize: 9, color: C.faint, fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>(enter manually)</Text>
          </Text>
          <TextInput style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text }} value={values.otherCertification} onChangeText={(v) => setFieldValue("otherCertification", v)} placeholder="Type certification name…" placeholderTextColor={C.faint} />
        </View>
      </View>
    </ScrollView>
  );
}
