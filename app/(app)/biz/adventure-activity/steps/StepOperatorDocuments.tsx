import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { OPERATOR_DOCS } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";

const C = {
  violetMid: "#5B2D9E",
  border: "#DDD5EE", muted: "#6E6880", text: "#1C2B3A", cream2: "#EDE8F5",
  amber: "#E8A04A", amberMid: "#FDF0DC",
  blue: "#1565C0", blueBg: "#E8F1FB",
  green: "#1B7A55", greenBg: "#EAF6F1",
  red: "#C0392B", redBg: "#FDECEA",
};

type DocStatus = "done" | "pending" | "expiring";

function groupBySection(docs: typeof OPERATOR_DOCS) {
  const map: Record<string, typeof OPERATOR_DOCS> = {};
  for (const doc of docs) {
    if (!map[doc.section]) map[doc.section] = [];
    map[doc.section].push(doc);
  }
  return map;
}

export default function StepOperatorDocuments() {
  const { values, setFieldValue } = useAAForm();

  const sections = groupBySection(OPERATOR_DOCS);
  const mandatory = OPERATOR_DOCS.filter((d) => d.mandatory);
  const done = mandatory.filter((d) => (values.uploadedDocs[d.key] as DocStatus) === "done");
  const pct = Math.round((done.length / mandatory.length) * 100);

  function toggle(key: string) {
    const cur = (values.uploadedDocs[key] as DocStatus) ?? "pending";
    const next: DocStatus = cur === "done" ? "pending" : "done";
    setFieldValue(`uploadedDocs.${key}`, next);
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>All documents encrypted and reviewed by our safety & trust team. Verified operators get a 🛡️ badge and rank higher in adventure searches. Review takes 48–72 hrs due to safety checks.</Text>
      </View>

      {Object.entries(sections).map(([section, docs]) => (
        <View key={section}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{section}</Text>
            {docs.some((d) => d.mandatory) && (
              <View style={{ backgroundColor: C.redBg, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 }}>
                <Text style={{ fontSize: 8, fontWeight: "700", color: C.red }}>{section === "Professional certifications" ? "MANDATORY PER ACTIVITY" : "MANDATORY"}</Text>
              </View>
            )}
          </View>
          {docs.map((doc) => {
            const status = (values.uploadedDocs[doc.key] as DocStatus) ?? "pending";
            return (
              <TouchableOpacity key={doc.key} onPress={() => toggle(doc.key)} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 12, marginBottom: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 17 }}>{doc.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>
                    {doc.label}
                    {doc.mandatory ? <Text style={{ color: C.red }}> *</Text> : null}
                    {!doc.mandatory ? <Text style={{ fontSize: 9, color: C.amber }}> Recommended</Text> : null}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>{doc.sub}</Text>
                </View>
                {status === "done" ? (
                  <Text style={{ fontSize: 10, fontWeight: "700", color: C.green }}>✓ Done</Text>
                ) : status === "expiring" ? (
                  <View style={{ backgroundColor: C.amberMid, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 9, fontWeight: "700", color: "#C47E2A" }}>Exp Soon</Text>
                  </View>
                ) : (
                  <Text style={{ fontSize: 10, color: "#B0AAC0" }}>Upload</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {/* Progress bar */}
      <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: C.border, marginTop: 8 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>{done.length} of {mandatory.length} mandatory docs uploaded</Text>
          <Text style={{ fontSize: 11, fontWeight: "700", color: pct < 100 ? C.amber : C.green }}>{pct}%</Text>
        </View>
        <View style={{ backgroundColor: C.border, borderRadius: 4, height: 6, overflow: "hidden" }}>
          <View style={{ width: `${pct}%` as any, height: "100%", borderRadius: 4, backgroundColor: C.violetMid }} />
        </View>
        {done.length < mandatory.length && (
          <Text style={{ fontSize: 10, color: C.muted, marginTop: 6 }}>
            Still needed:{" "}
            {OPERATOR_DOCS.filter((d) => d.mandatory && (values.uploadedDocs[d.key] as DocStatus) !== "done").slice(0, 3).map((d) => d.label).join(" · ")}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

