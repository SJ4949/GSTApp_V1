import { Switch } from "react-native";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CANCELLATION_POLICIES } from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";
import type { CancellationPolicyKey } from "../types";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  royalPale: "#C5D3F5",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  amber: "#E8A04A",
  amberMid: "#FDF0DC",
  cream2: "#EEEAE0",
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
  sub,
  value,
  onChange,
}: {
  label: string;
  sub: string;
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
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#C8C4B8", true: C.royalMid }}
        thumbColor="#fff"
      />
    </View>
  );
}

export default function StepPoliciesSafety() {
  const { values, setFieldValue } = useTaxiDriverForm();

  const selectedPolicy = CANCELLATION_POLICIES.find(
    (p) => p.key === values.cancellationPolicy,
  );

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Cancellation policy */}
      <SectionLabel label="Cancellation policy *" />
      <View style={{ gap: 9, marginBottom: 4 }}>
        {CANCELLATION_POLICIES.map((policy) => {
          const selected = values.cancellationPolicy === policy.key;
          return (
            <TouchableOpacity
              key={policy.key}
              onPress={() =>
                setFieldValue(
                  "cancellationPolicy",
                  policy.key as CancellationPolicyKey,
                )
              }
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 12,
                backgroundColor: selected ? C.royalLight : "#fff",
                borderWidth: 1.5,
                borderColor: selected ? C.royalMid : C.border,
                borderRadius: 14,
                padding: 14,
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  borderWidth: 2,
                  borderColor: selected ? C.royalMid : C.border,
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 2,
                  backgroundColor: selected ? C.royalMid : "transparent",
                }}
              >
                {selected && (
                  <View
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 4,
                      backgroundColor: "#fff",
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
                      fontWeight: "500",
                      color: C.text,
                    }}
                  >
                    {policy.label}
                  </Text>
                  {policy.badge && (
                    <View
                      style={{
                        backgroundColor:
                          policy.badgeColor === "green" ? C.greenBg : C.amberMid,
                        borderRadius: 5,
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9,
                          fontWeight: "700",
                          color:
                            policy.badgeColor === "green" ? C.green : "#C47E2A",
                        }}
                      >
                        {policy.badge}
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={{ fontSize: 10, color: C.muted, lineHeight: 15 }}
                >
                  {policy.desc}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Driver cancellation */}
      <SectionLabel label="If you (driver) cancel" />
      <ToggleRow
        label="Full refund on driver cancellation"
        sub="Passenger gets 100% back if you cancel"
        value={values.fullRefundOnDriverCancel}
        onChange={(v) => setFieldValue("fullRefundOnDriverCancel", v)}
      />

      {/* Passenger safety */}
      <SectionLabel label="Passenger safety features" />
      <ToggleRow
        label="Share live location during trip"
        sub="Passenger & emergency contact see live map"
        value={values.shareLiveLocation}
        onChange={(v) => setFieldValue("shareLiveLocation", v)}
      />
      <ToggleRow
        label="SOS button in app (passenger)"
        sub="Passenger can trigger emergency alert"
        value={values.sosButton}
        onChange={(v) => setFieldValue("sosButton", v)}
      />
      <ToggleRow
        label="Dashcam recording during trips"
        sub="Footage stored 24 hrs; accessible for disputes"
        value={values.dashcamRecording}
        onChange={(v) => setFieldValue("dashcamRecording", v)}
      />
      <ToggleRow
        label="Female-only rides (if female driver)"
        sub="Appear in women-only filter for safety"
        value={values.femaleOnlyRides}
        onChange={(v) => setFieldValue("femaleOnlyRides", v)}
      />

      {/* Conduct */}
      <SectionLabel label="Passenger conduct & comfort" />
      <ToggleRow
        label="No smoking inside vehicle"
        sub="Shown as policy on listing"
        value={values.noSmokingPolicy}
        onChange={(v) => setFieldValue("noSmokingPolicy", v)}
      />
      <ToggleRow
        label="Pets allowed"
        sub="In carrier/crate only"
        value={values.petsAllowed}
        onChange={(v) => setFieldValue("petsAllowed", v)}
      />
      <ToggleRow
        label="Eating/drinking allowed"
        sub="Non-messy items permitted"
        value={values.eatingDrinkingAllowed}
        onChange={(v) => setFieldValue("eatingDrinkingAllowed", v)}
      />

      {/* Policy preview */}
      <SectionLabel label="Passenger will see" />
      {selectedPolicy && (
        <View
          style={{
            backgroundColor: C.royalLight,
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            borderColor: C.royalPale,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "600",
              color: C.text,
              marginBottom: 6,
            }}
          >
            Cancellation: {selectedPolicy.label}
          </Text>
          <Text style={{ fontSize: 10, color: C.muted, lineHeight: 20 }}>
            ✅ Cancel 2+ hrs before pickup — Full refund{"\n"}
            ⚠️ Cancel within 2 hrs — 50% refund{"\n"}
            ❌ No-show — No refund{"\n"}
            🚗 Driver cancels — 100% refund to passenger
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
