import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { AGENT_DOCS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";

const C = {
  teal: "#0D7377", tealBg: "#E0F4F4",
  border: "#E8E0D5", muted: "#8B8078", text: "#1C2B3A",
  cream2: "#F4EFE8", blue: "#1565C0", blueBg: "#E8F1FB",
  amber: "#E8A04A", amberMid: "#FDF0DC",
  green: "#1B7A55", greenBg: "#EAF6F1",
  red: "#C0392B", redBg: "#FDECEA",
};

type DocStatus = "done" | "pending";

function groupBySection(docs: typeof AGENT_DOCS) {
  const map: Record<string, typeof AGENT_DOCS> = {};
  for (const doc of docs) {
    if (!map[doc.section]) map[doc.section] = [];
    map[doc.section].push(doc);
  }
  return map;
}

export default function StepVerificationDocs() {
  const { values, setFieldValue } = useTravelAgentForm();
  const sections = groupBySection(AGENT_DOCS);

  const mandatory = AGENT_DOCS.filter((d) => d.mandatory);
  const done = mandatory.filter((d) => values.uploadedDocs[d.key] === "done");
  const pct = Math.round((done.length / mandatory.length) * 100);

  function toggle(key: string) {
    const cur = values.uploadedDocs[key] as DocStatus;
    setFieldValue(`uploadedDocs.${key}`, cur === "done" ? "pending" : "done");
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      {/* Security info */}
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>All documents are encrypted and reviewed only by our trust & safety team. Verified agents rank higher in search and display a trust badge.</Text>
      </View>

      {Object.entries(sections).map(([section, docs]) => (
        <View key={section}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 10, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{section}</Text>
            {docs.some((d) => d.mandatory) && (
              <View style={{ backgroundColor: C.redBg, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 }}>
                <Text style={{ fontSize: 8, fontWeight: "700", color: C.red }}>MANDATORY</Text>
              </View>
            )}
          </View>
          {docs.map((doc) => {
            const isDone = values.uploadedDocs[doc.key] === "done";
            return (
              <TouchableOpacity key={doc.key} onPress={() => toggle(doc.key)} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 12, marginBottom: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 17 }}>{doc.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>
                    {doc.label} {doc.mandatory && <Text style={{ color: C.red }}>*</Text>}
                    {!doc.mandatory && <Text style={{ color: C.muted, fontSize: 9 }}> Optional</Text>}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>{doc.sub}</Text>
                </View>
                {isDone ? (
                  <Text style={{ fontSize: 10, fontWeight: "700", color: C.green }}>✓ Done</Text>
                ) : (
                  <Text style={{ fontSize: 10, color: "#B8AFA6" }}>Upload</Text>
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
          <View style={{ width: `${pct}%` as any, height: "100%", borderRadius: 4, backgroundColor: C.teal }} />
        </View>
        {done.length < mandatory.length && (
          <Text style={{ fontSize: 10, color: C.muted, marginTop: 6, lineHeight: 15 }}>
            Still needed:{" "}
            {AGENT_DOCS.filter((d) => d.mandatory && values.uploadedDocs[d.key] !== "done").slice(0, 2).map((d) => d.label).join(" & ")}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
