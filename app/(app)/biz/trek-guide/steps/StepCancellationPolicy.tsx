import { useState } from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { NO_SHOW_OPTIONS, TREK_CANCELLATION_POLICIES } from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";
import type { TrekCancellationPolicyKey } from "../types";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  forestPale: "#C8E6D0",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream2: "#EEE8DF",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
};

function SectionLabel({ label }: { label: string }) {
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
      {label}
    </Text>
  );
}

function ToggleRow({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: C.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8,
      }}
    >
      <View style={{ flex: 1, marginRight: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>
          {label}
        </Text>
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
          {desc}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#C8C0B4", true: C.forestMid }}
        thumbColor="#fff"
      />
    </View>
  );
}

export default function StepCancellationPolicy() {
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();
  const [showNoShow, setShowNoShow] = useState(false);

  const selectedPolicy = TREK_CANCELLATION_POLICIES.find(
    (p) => p.key === values.cancellationPolicy,
  );

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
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
        <Text style={{ fontSize: 14 }}>📋</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          A clear cancellation policy builds trust. Treks involve significant
          upfront costs — be specific about your refund windows.
        </Text>
      </View>

      {/* Policy selector */}
      <SectionLabel label="Cancellation policy" />
      <View style={{ gap: 10, marginBottom: 4 }}>
        {TREK_CANCELLATION_POLICIES.map((policy) => {
          const selected = values.cancellationPolicy === policy.key;
          return (
            <TouchableOpacity
              key={policy.key}
              onPress={() =>
                setFieldValue(
                  "cancellationPolicy",
                  policy.key as TrekCancellationPolicyKey,
                )
              }
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 12,
                backgroundColor: selected ? C.forestLight : "#fff",
                borderRadius: 14,
                borderWidth: 1.5,
                borderColor: selected ? C.forestMid : C.border,
                padding: 14,
              }}
            >
              {/* Radio */}
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  borderWidth: 2,
                  borderColor: selected ? C.forestMid : C.border,
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 2,
                }}
              >
                {selected && (
                  <View
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 4,
                      backgroundColor: C.forestMid,
                    }}
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 3,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: C.text,
                    }}
                  >
                    {policy.label}
                  </Text>
                  <View
                    style={{
                      backgroundColor: policy.badgeColor,
                      borderRadius: 5,
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "700",
                        color: policy.badgeTextColor,
                      }}
                    >
                      {policy.badge}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 10, color: C.muted, lineHeight: 15 }}>
                  {policy.desc}
                </Text>

                {selected && policy.key === "custom" && (
                  <TextInput
                    value={values.customPolicyText}
                    onChangeText={(v) => setFieldValue("customPolicyText", v)}
                    placeholder="Describe your cancellation terms, refund window and conditions…"
                    placeholderTextColor="#B0A898"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    style={{
                      marginTop: 12,
                      backgroundColor: "#F8F6F2",
                      borderRadius: 10,
                      padding: 12,
                      fontSize: 12,
                      color: C.text,
                      minHeight: 90,
                      borderWidth: 1,
                      borderColor: C.border,
                    }}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {touched.cancellationPolicy && errors.cancellationPolicy ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 4 }}>
          {errors.cancellationPolicy}
        </Text>
      ) : null}

      {/* Weather & force majeure */}
      <SectionLabel label="Weather & force majeure" />
      <ToggleRow
        label="Full refund for weather cancellation"
        desc="Guide cancels due to dangerous conditions"
        value={values.weatherRefund}
        onChange={(v) => setFieldValue("weatherRefund", v)}
      />
      <ToggleRow
        label="Reschedule to next available date"
        desc="Alternative to refund if weather-cancelled"
        value={values.allowReschedule}
        onChange={(v) => setFieldValue("allowReschedule", v)}
      />

      {/* No-show */}
      <SectionLabel label="No-show policy" />
      <TouchableOpacity
        onPress={() => setShowNoShow(!showNoShow)}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 12,
          marginBottom: showNoShow ? 0 : 14,
        }}
      >
        <Text style={{ fontSize: 11, color: C.text }}>No-show charge</Text>
        <Text style={{ fontSize: 11, fontWeight: "700", color: C.text }}>
          {values.noShowCharge}{" "}
          <Text style={{ color: "#B0A898", fontSize: 12 }}>›</Text>
        </Text>
      </TouchableOpacity>

      {showNoShow && (
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderTopWidth: 0,
            borderColor: C.border,
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
            marginBottom: 14,
          }}
        >
          {NO_SHOW_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() => {
                setFieldValue("noShowCharge", opt);
                setShowNoShow(false);
              }}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: C.cream2,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color:
                    values.noShowCharge === opt ? C.forestMid : C.text,
                  fontWeight: values.noShowCharge === opt ? "700" : "400",
                }}
              >
                {opt}
              </Text>
              {values.noShowCharge === opt && (
                <Text style={{ color: C.forestMid }}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Policy preview */}
      <SectionLabel label="Trekker will see" />
      {selectedPolicy && (
        <View
          style={{
            backgroundColor: C.forestLight,
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: C.forestPale,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: C.text,
              marginBottom: 8,
            }}
          >
            Cancellation Policy: {selectedPolicy.label}
          </Text>
          {selectedPolicy.previewLines.map((line, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 6, marginBottom: 4 }}>
              <Text style={{ fontSize: 11 }}>
                {line.icon === "check"
                  ? "✅"
                  : line.icon === "warn"
                    ? "⚠️"
                    : "❌"}
              </Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: 10,
                  color: C.muted,
                  lineHeight: 16,
                }}
              >
                {line.text}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
