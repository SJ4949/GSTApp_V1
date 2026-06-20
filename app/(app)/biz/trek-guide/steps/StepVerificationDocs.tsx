import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { TREK_LEGAL_DOCS } from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream2: "#EEE8DF",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  red: "#C0392B",
  redBg: "#FDECEA",
  amber: "#E8A04A",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
};

const DOC_SECTIONS = [
  {
    key: "identity",
    label: "Identity verification",
    tag: "MANDATORY",
    tagColor: C.red,
  },
  {
    key: "professional",
    label: "Professional credentials",
    tag: "MANDATORY FOR GUIDES",
    tagColor: C.red,
  },
  {
    key: "financial",
    label: "Financial verification",
    tag: "MANDATORY",
    tagColor: C.red,
  },
  {
    key: "company",
    label: "Company documents",
    tag: "required for Trek Companies",
    tagColor: C.muted,
  },
];

function SectionLabel({
  label,
  tag,
  tagColor,
}: {
  label: string;
  tag?: string;
  tagColor?: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 16,
        marginBottom: 8,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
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
      {tag && (
        <Text
          style={{
            fontSize: 9,
            fontWeight: "700",
            color: tagColor ?? C.muted,
          }}
        >
          {tag}
        </Text>
      )}
    </View>
  );
}

function DocRow({
  emoji,
  label,
  desc,
  status,
  optional,
  onPress,
}: {
  emoji: string;
  label: string;
  desc: string;
  status: "done" | "pending" | "upload";
  optional?: boolean;
  onPress: () => void;
}) {
  const statusEl =
    status === "done" ? (
      <Text style={{ fontSize: 10, fontWeight: "700", color: C.green }}>
        ✓ Done
      </Text>
    ) : status === "pending" ? (
      <Text style={{ fontSize: 10, fontWeight: "700", color: C.amber }}>
        ⚠️ Pending
      </Text>
    ) : (
      <TouchableOpacity onPress={onPress}>
        <Text style={{ fontSize: 10, color: "#B0A898" }}>Upload</Text>
      </TouchableOpacity>
    );

  return (
    <TouchableOpacity
      onPress={onPress}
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
        <Text style={{ fontSize: 17 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "500",
              color: C.text,
            }}
          >
            {label}
          </Text>
          {optional && (
            <Text style={{ fontSize: 9, color: C.muted }}>Optional</Text>
          )}
        </View>
        <Text style={{ fontSize: 10, color: C.muted }}>{desc}</Text>
      </View>
      {statusEl}
    </TouchableOpacity>
  );
}

export default function StepVerificationDocs() {
  const { values, setFieldValue } = useTrekGuideForm();

  const uploaded = values.uploadedDocs;

  // Determine status per doc
  const getStatus = (key: string): "done" | "pending" | "upload" => {
    if (uploaded[key]) return "done";
    if (key === "bank_proof") return "pending"; // example
    return "upload";
  };

  const handleUpload = (key: string) => {
    // Placeholder — real impl would call ImagePicker
    setFieldValue("uploadedDocs", {
      ...uploaded,
      [key]: `file://mock_${key}.pdf`,
    });
  };

  // Count mandatory docs
  const mandatoryDocs = TREK_LEGAL_DOCS.filter(
    (d) => d.required && !d.optional,
  );
  const uploadedCount = mandatoryDocs.filter((d) => !!uploaded[d.key]).length;
  const totalMandatory = mandatoryDocs.length;
  const percent = Math.round((uploadedCount / totalMandatory) * 100);

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Info alert */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          All documents are encrypted. Reviewed only by our trust & safety team.
          Verified guides show a 🛡️ badge and rank higher in search results.
        </Text>
      </View>

      {/* Document sections */}
      {DOC_SECTIONS.map((section) => {
        const docs = TREK_LEGAL_DOCS.filter(
          (d) => d.section === section.key,
        );
        return (
          <View key={section.key}>
            <SectionLabel
              label={section.label}
              tag={section.tag}
              tagColor={section.tagColor}
            />
            {docs.map((doc) => (
              <DocRow
                key={doc.key}
                emoji={doc.emoji}
                label={doc.label}
                desc={doc.desc}
                status={getStatus(doc.key)}
                optional={doc.optional}
                onPress={() => handleUpload(doc.key)}
              />
            ))}
          </View>
        );
      })}

      {/* Verification progress */}
      <SectionLabel label="Verification progress" />
      <View
        style={{
          backgroundColor: "#fff",
          borderRadius: 12,
          padding: 12,
          borderWidth: 1.5,
          borderColor: C.border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text
            style={{ fontSize: 11, fontWeight: "500", color: C.text }}
          >
            {uploadedCount} of {totalMandatory} mandatory docs uploaded
          </Text>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: percent >= 100 ? C.green : C.amber,
            }}
          >
            {percent}%
          </Text>
        </View>

        {/* Progress bar */}
        <View
          style={{
            height: 6,
            backgroundColor: C.border,
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${percent}%`,
              backgroundColor: C.forestMid,
              borderRadius: 4,
            }}
          />
        </View>

        {uploadedCount < totalMandatory && (
          <Text
            style={{ fontSize: 10, color: C.muted, marginTop: 6 }}
          >
            Still needed:{" "}
            {mandatoryDocs
              .filter((d) => !uploaded[d.key])
              .map((d) => (
                <Text
                  key={d.key}
                  style={{ fontWeight: "700", color: C.text }}
                >
                  {d.label}
                </Text>
              ))
              .reduce((acc: any[], el, i, arr) => {
                acc.push(el);
                if (i < arr.length - 1) acc.push(" & ");
                return acc;
              }, [])}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
