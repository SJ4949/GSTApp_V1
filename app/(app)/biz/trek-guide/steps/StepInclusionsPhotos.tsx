import { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { EQUIPMENT_OPTIONS, QUICK_INCLUSIONS } from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream2: "#EEE8DF",
  red: "#C0392B",
};

function SectionLabel({ label, note }: { label: string; note?: string }) {
  return (
    <Text
      style={{
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 0.7,
        textTransform: "uppercase",
        color: C.muted,
        marginTop: 16,
        marginBottom: 8,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
      }}
    >
      {label}{" "}
      {note && (
        <Text style={{ fontSize: 9, color: "#B0A898", fontWeight: "400" }}>
          {note}
        </Text>
      )}
    </Text>
  );
}

// ── Inc/Exc builder column ────────────────────────────────────────────────

function IncExcColumn({
  title,
  titleColor,
  topBorderColor,
  items,
  onRemove,
  onAdd,
}: {
  title: string;
  titleColor: string;
  topBorderColor: string;
  items: string[];
  onRemove: (item: string) => void;
  onAdd: (item: string) => void;
}) {
  const [input, setInput] = useState("");

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#fff",
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: C.border,
        borderTopWidth: 3,
        borderTopColor: topBorderColor,
        padding: 10,
      }}
    >
      <Text
        style={{
          fontSize: 10,
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: 0.6,
          color: titleColor,
          marginBottom: 6,
        }}
      >
        {title}
      </Text>

      {items.map((item) => (
        <View
          key={item}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 4,
            borderBottomWidth: 1,
            borderBottomColor: C.cream2,
          }}
        >
          <Text style={{ fontSize: 10, color: C.text, flex: 1 }}>{item}</Text>
          <TouchableOpacity onPress={() => onRemove(item)}>
            <Text style={{ color: C.muted, fontSize: 14 }}>×</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          marginTop: 6,
          paddingTop: 6,
          borderTopWidth: 1,
          borderTopColor: C.border,
        }}
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Add item…"
          placeholderTextColor="#B0A898"
          style={{
            flex: 1,
            fontSize: 10,
            color: C.muted,
            padding: 0,
          }}
        />
        <TouchableOpacity
          onPress={() => {
            if (input.trim()) {
              onAdd(input.trim());
              setInput("");
            }
          }}
        >
          <Text
            style={{
              fontSize: 18,
              color: C.forestMid,
              fontWeight: "700",
              lineHeight: 22,
            }}
          >
            +
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function StepInclusionsPhotos() {
  const { values, setFieldValue } = useTrekGuideForm();

  const toggleQuickInclusion = (label: string) => {
    const current = values.quickInclusions;
    const updated = current.includes(label)
      ? current.filter((i) => i !== label)
      : [...current, label];
    setFieldValue("quickInclusions", updated);
  };

  const toggleEquipment = (label: string) => {
    const current = values.equipment;
    const updated = current.includes(label)
      ? current.filter((i) => i !== label)
      : [...current, label];
    setFieldValue("equipment", updated);
  };

  const addInclusion = (item: string) => {
    setFieldValue("inclusions", [...values.inclusions, `✅ ${item}`]);
  };

  const removeInclusion = (item: string) => {
    setFieldValue(
      "inclusions",
      values.inclusions.filter((i) => i !== item),
    );
  };

  const addExclusion = (item: string) => {
    setFieldValue("exclusions", [...values.exclusions, `❌ ${item}`]);
  };

  const removeExclusion = (item: string) => {
    setFieldValue(
      "exclusions",
      values.exclusions.filter((i) => i !== item),
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Quick-select inclusions */}
      <SectionLabel label="Quick-select inclusions" note="tap to toggle" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {QUICK_INCLUSIONS.map(({ emoji, label }) => {
          const active = values.quickInclusions.includes(label);
          return (
            <TouchableOpacity
              key={label}
              onPress={() => toggleQuickInclusion(label)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: active ? C.forest : "#fff",
                borderColor: active ? C.forest : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: active ? "#fff" : C.text,
                  fontWeight: active ? "600" : "400",
                }}
              >
                {emoji} {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Inc / Exc builder */}
      <SectionLabel label="Inclusions & exclusions builder" />
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <IncExcColumn
          title="✅ Included"
          titleColor={C.forestMid}
          topBorderColor={C.forestMid}
          items={values.inclusions}
          onRemove={removeInclusion}
          onAdd={addInclusion}
        />
        <IncExcColumn
          title="❌ Excluded"
          titleColor={C.red}
          topBorderColor={C.red}
          items={values.exclusions}
          onRemove={removeExclusion}
          onAdd={addExclusion}
        />
      </View>

      {/* Equipment */}
      <SectionLabel label="Equipment provided by guide" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {EQUIPMENT_OPTIONS.map(({ emoji, label }) => {
          const active = values.equipment.includes(label);
          return (
            <TouchableOpacity
              key={label}
              onPress={() => toggleEquipment(label)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: active ? C.forest : "#fff",
                borderColor: active ? C.forest : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: active ? "#fff" : C.text,
                  fontWeight: active ? "600" : "400",
                }}
              >
                {emoji} {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Trek photos */}
      <SectionLabel label="Trek photos" note="* min 3 photos for this trek" />
      <View
        style={{
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 14,
          padding: 16,
          alignItems: "center",
          backgroundColor: "#F8F6F2",
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 24, marginBottom: 6 }}>📸</Text>
        <Text
          style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}
        >
          Add photos of this trek
        </Text>
        <Text style={{ fontSize: 10, color: C.muted, marginBottom: 10 }}>
          JPG/PNG · min 1280×720px · max 10MB
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: C.forestMid,
            borderRadius: 8,
            paddingHorizontal: 16,
            paddingVertical: 8,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}>
            Choose Photos
          </Text>
        </TouchableOpacity>
      </View>

      {/* Photo grid preview */}
      {values.trekPhotos.length > 0 ? (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 7,
          }}
        >
          {values.trekPhotos.map((photo, idx) => (
            <View
              key={idx}
              style={{
                width: "30%",
                aspectRatio: 4 / 3,
                borderRadius: 10,
                backgroundColor: C.cream2,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 20 }}>🏔️</Text>
              {photo.isCover && (
                <View
                  style={{
                    position: "absolute",
                    bottom: 5,
                    left: 5,
                    backgroundColor: C.forestMid,
                    borderRadius: 4,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 8,
                      fontWeight: "700",
                    }}
                  >
                    COVER
                  </Text>
                </View>
              )}
            </View>
          ))}
          {/* Add more tile */}
          <TouchableOpacity
            style={{
              width: "30%",
              aspectRatio: 4 / 3,
              borderRadius: 10,
              borderWidth: 1.5,
              borderStyle: "dashed",
              borderColor: C.border,
              backgroundColor: "#F8F6F2",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            <Text style={{ fontSize: 18 }}>+</Text>
            <Text style={{ fontSize: 10, color: "#B0A898" }}>Add</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </ScrollView>
  );
}
