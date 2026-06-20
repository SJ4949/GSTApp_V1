import { Switch } from "react-native";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SAFETY_TOGGLE_ITEMS } from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";
import type { SafetyToggles } from "../types";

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

export default function StepSafetyDetails() {
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();

  const setSafetyField = (key: keyof SafetyToggles, val: boolean) => {
    setFieldValue("safety", { ...values.safety, [key]: val });
  };

  // Summary card (preview of what trekkers see)
  const safetyEntries = SAFETY_TOGGLE_ITEMS.map((item) => ({
    label: item.emoji + " " + item.label,
    value: values.safety[item.key as keyof SafetyToggles],
  }));

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Safety alert */}
      <View
        style={{
          backgroundColor: C.forestLight,
          borderLeftWidth: 3,
          borderLeftColor: C.forestMid,
          borderRadius: 6,
          padding: 10,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 10, color: C.forest, lineHeight: 16 }}>
          🛡️ Safety information is{" "}
          <Text style={{ fontWeight: "700" }}>mandatory</Text> for all trek
          listings and is shown as a dedicated section on your public listing.
          Trekkers rely on this to make informed decisions.
        </Text>
      </View>

      {/* Safety summary card */}
      <SectionLabel label="Safety equipment & training" />
      <View
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 12,
          padding: 12,
          marginBottom: 10,
        }}
      >
        {safetyEntries.map(({ label, value }) => (
          <View
            key={label}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingVertical: 6,
              borderBottomWidth: 1,
              borderBottomColor: C.cream2,
            }}
          >
            <Text style={{ fontSize: 11, color: C.text }}>{label}</Text>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: value ? C.green : C.muted,
              }}
            >
              {value ? "Yes ✓" : "No"}
            </Text>
          </View>
        ))}
      </View>

      {/* Toggle controls */}
      {SAFETY_TOGGLE_ITEMS.map((item) => {
        const val = values.safety[item.key as keyof SafetyToggles];
        return (
          <View
            key={item.key}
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
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: C.text,
                }}
              >
                {item.emoji} {item.label}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
                {item.desc}
              </Text>
            </View>
            <Switch
              value={val}
              onValueChange={(v) =>
                setSafetyField(item.key as keyof SafetyToggles, v)
              }
              trackColor={{ false: "#C8C0B4", true: C.forestMid }}
              thumbColor="#fff"
            />
          </View>
        );
      })}

      {/* Evacuation plan */}
      <SectionLabel label="Emergency evacuation plan" />
      <TextInput
        value={values.evacuationPlanText}
        onChangeText={(v) => setFieldValue("evacuationPlanText", v)}
        placeholder="In case of medical emergency: Trekker is stabilised at camp · Guide contacts rescue team via satellite phone · Nearest helicopter landing zone: … · Nearest hospital: …"
        placeholderTextColor="#B0A898"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          padding: 12,
          fontSize: 11,
          color: C.text,
          minHeight: 88,
          marginBottom: 14,
          lineHeight: 17,
        }}
      />

      {/* SOS section */}
      <SectionLabel label="SOS & emergency contact" />

      {/* SOS summary card */}
      {(values.sosContactName || values.sosPhone || values.nearestHospital) ? (
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderLeftWidth: 3,
            borderColor: C.border,
            borderLeftColor: C.red,
            borderRadius: 12,
            padding: 12,
            marginBottom: 10,
          }}
        >
          {[
            { key: "SOS contact name", val: values.sosContactName },
            { key: "SOS phone", val: values.sosPhone },
            { key: "Nearest rescue facility", val: values.nearestHospital },
          ].map(
            ({ key, val }) =>
              val ? (
                <View
                  key={key}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingVertical: 6,
                    borderBottomWidth: 1,
                    borderBottomColor: C.cream2,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "600",
                      color: C.muted,
                    }}
                  >
                    {key}
                  </Text>
                  <Text style={{ fontSize: 11, color: C.text }}>{val}</Text>
                </View>
              ) : null,
          )}
        </View>
      ) : null}

      {[
        {
          field: "sosContactName",
          label: "SOS / base camp contact name *",
          ph: "Someone reachable at base during trek…",
          kb: "default",
          err: errors.sosContactName,
          touch: touched.sosContactName,
        },
        {
          field: "sosPhone",
          label: "SOS phone number *",
          ph: "Always-available contact…",
          kb: "phone-pad",
          err: errors.sosPhone,
          touch: touched.sosPhone,
        },
        {
          field: "nearestHospital",
          label: "Nearest hospital / rescue facility",
          ph: "Name + estimated distance…",
          kb: "default",
          err: undefined,
          touch: undefined,
        },
      ].map(({ field, label, ph, kb, err, touch }) => (
        <View key={field}>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "700",
              letterSpacing: 0.6,
              textTransform: "uppercase",
              color: C.muted,
              marginBottom: 5,
            }}
          >
            {label}
          </Text>
          <TextInput
            value={values[field as keyof typeof values] as string}
            onChangeText={(v) => setFieldValue(field, v)}
            placeholder={ph}
            placeholderTextColor="#B0A898"
            keyboardType={kb as any}
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 12,
              color: C.text,
              minHeight: 40,
              marginBottom: 12,
            }}
          />
          {touch && err ? (
            <Text
              style={{
                color: C.red,
                fontSize: 12,
                marginTop: -8,
                marginBottom: 8,
              }}
            >
              {err}
            </Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
