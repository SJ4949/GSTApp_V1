import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { DRIVER_DOCS } from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";
import type { DocStatus } from "../types";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  royalPale: "#C5D3F5",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  cream2: "#EEEAE0",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  red: "#C0392B",
  redBg: "#FDECEA",
  amber: "#E8A04A",
  amberMid: "#FDF0DC",
};

function SectionLabel({
  label,
  badge,
}: {
  label: string;
  badge?: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
        marginTop: 14,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        gap: 6,
      }}
    >
      <Text
        style={{
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.7,
          textTransform: "uppercase",
          color: C.muted,
        }}
      >
        {label}
      </Text>
      {badge ? (
        <View
          style={{
            backgroundColor: C.redBg,
            borderRadius: 4,
            paddingHorizontal: 6,
            paddingVertical: 1,
          }}
        >
          <Text style={{ fontSize: 8, fontWeight: "700", color: C.red }}>
            {badge}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function groupDocsBySection(docs: typeof DRIVER_DOCS) {
  const sections: Record<string, typeof DRIVER_DOCS> = {};
  for (const doc of docs) {
    if (!sections[doc.section]) sections[doc.section] = [];
    sections[doc.section].push(doc);
  }
  return sections;
}

export default function StepDriverDocs() {
  const { values, setFieldValue } = useTaxiDriverForm();

  const sections = groupDocsBySection(DRIVER_DOCS);

  const mandatoryDocs = DRIVER_DOCS.filter((d) => d.mandatory);
  const doneDocs = mandatoryDocs.filter(
    (d) => values.driverDocs[d.key] === "done",
  );
  const progressPct = Math.round(
    (doneDocs.length / mandatoryDocs.length) * 100,
  );

  function toggleDoc(key: string) {
    const current = values.driverDocs[key] as DocStatus;
    setFieldValue(
      `driverDocs.${key}`,
      current === "done" ? "pending" : "done",
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Info */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          alignItems: "flex-start",
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          All documents are encrypted and verified by our safety team. A
          background check is initiated automatically after document approval.
          Driver badge unlocked post-verification.
        </Text>
      </View>

      {Object.entries(sections).map(([section, docs]) => (
        <View key={section}>
          <SectionLabel
            label={section}
            badge={docs.some((d) => d.mandatory) ? "MANDATORY" : undefined}
          />
          {docs.map((doc) => {
            const status = (values.driverDocs[doc.key] ?? "pending") as DocStatus;
            const isDone = status === "done";
            const isPending = status === "pending";

            return (
              <TouchableOpacity
                key={doc.key}
                onPress={() => toggleDoc(doc.key)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    backgroundColor: C.cream2,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 17 }}>{doc.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "500",
                      color: C.text,
                    }}
                  >
                    {doc.label}{" "}
                    {doc.mandatory && (
                      <Text style={{ color: C.red }}>*</Text>
                    )}
                    {!doc.mandatory && (
                      <Text style={{ color: C.muted, fontSize: 9 }}>
                        {" "}Optional
                      </Text>
                    )}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {doc.sub}
                  </Text>
                </View>
                {isDone ? (
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "700",
                      color: C.green,
                    }}
                  >
                    ✓ Done
                  </Text>
                ) : (
                  <Text style={{ fontSize: 10, color: "#B0ABA0" }}>
                    Upload
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {/* DigiLocker highlight */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: C.royalLight,
          borderWidth: 1.5,
          borderColor: C.royalPale,
          borderRadius: 10,
          padding: 12,
          marginBottom: 12,
          marginTop: 4,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 9,
            backgroundColor: C.royalPale,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 17 }}>📱</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{ fontSize: 11, fontWeight: "500", color: C.royalMid }}
          >
            DigiLocker DL verification{" "}
            <View
              style={{
                backgroundColor: C.greenBg,
                borderRadius: 5,
                paddingHorizontal: 5,
                paddingVertical: 1,
              }}
            >
              <Text
                style={{ fontSize: 8, fontWeight: "700", color: C.green }}
              >
                Preferred
              </Text>
            </View>
          </Text>
          <Text style={{ fontSize: 10, color: C.muted }}>
            Instant verification via government DigiLocker
          </Text>
        </View>
        <Text
          style={{ fontSize: 10, color: C.royalMid, fontWeight: "700" }}
        >
          Verify →
        </Text>
      </View>

      {/* Progress bar */}
      <View
        style={{
          backgroundColor: "#fff",
          borderRadius: 12,
          padding: 12,
          borderWidth: 1.5,
          borderColor: C.border,
          marginBottom: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>
            {doneDocs.length} of {mandatoryDocs.length} mandatory docs uploaded
          </Text>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: progressPct < 100 ? C.amber : C.green,
            }}
          >
            {progressPct}%
          </Text>
        </View>
        <View
          style={{
            backgroundColor: C.border,
            borderRadius: 4,
            height: 6,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${progressPct}%`,
              height: "100%",
              borderRadius: 4,
              backgroundColor: C.royalMid,
            }}
          />
        </View>
        {doneDocs.length < mandatoryDocs.length && (
          <Text
            style={{
              fontSize: 10,
              color: C.muted,
              marginTop: 6,
              lineHeight: 15,
            }}
          >
            Still needed:{" "}
            {DRIVER_DOCS.filter(
              (d) => d.mandatory && values.driverDocs[d.key] !== "done",
            )
              .slice(0, 2)
              .map((d) => d.label)
              .join(" & ")}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
