import { Switch } from "react-native";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ADVANCE_PERCENT_OPTIONS,
  FARE_INCLUSIONS,
  PAYMENT_MODES,
} from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  cream: "#F7F6F2",
  cream2: "#EEEAE0",
};

function SectionLabel({ label, note }: { label: string; note?: string }) {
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
      {note ? (
        <Text style={{ fontSize: 9, color: "#B0ABA0" }}>{note}</Text>
      ) : null}
    </View>
  );
}

function FareBlock({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; fieldKey: string; placeholder: string }[];
}) {
  const { values, setFieldValue } = useTaxiDriverForm();

  return (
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
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>
          {title}
        </Text>
        <Text style={{ fontSize: 10, color: C.royalMid }}>Edit ✏️</Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        {rows.map((row) => (
          <View
            key={row.fieldKey}
            style={{
              width: "47%",
              backgroundColor: C.cream,
              borderRadius: 8,
              padding: 8,
            }}
          >
            <Text
              style={{
                fontSize: 9,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: 0.5,
                marginBottom: 2,
              }}
            >
              {row.label}
            </Text>
            <TextInput
              style={{ fontSize: 12, fontWeight: "600", color: C.royalMid }}
              value={(values as any)[row.fieldKey] || ""}
              onChangeText={(v) => setFieldValue(row.fieldKey, v)}
              placeholder={row.placeholder}
              placeholderTextColor="#B0ABA0"
            />
          </View>
        ))}
      </View>
    </View>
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

export default function StepFaresPricing() {
  const { values, setFieldValue, errors, touched } = useTaxiDriverForm();

  const togglePayment = (mode: string) => {
    const cur = values.paymentModes;
    setFieldValue(
      "paymentModes",
      cur.includes(mode) ? cur.filter((x) => x !== mode) : [...cur, mode],
    );
  };

  const toggleInclusion = (inc: string) => {
    const cur = values.fareInclusions;
    setFieldValue(
      "fareInclusions",
      cur.includes(inc) ? cur.filter((x) => x !== inc) : [...cur, inc],
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Base fare */}
      <FareBlock
        title="Base fare structure"
        rows={[
          {
            label: "Base fare (first 2 km)",
            fieldKey: "baseFare",
            placeholder: "₹80",
          },
          {
            label: "Per km after base",
            fieldKey: "perKmRate",
            placeholder: "₹14/km",
          },
          {
            label: "Per min waiting",
            fieldKey: "waitingCharge",
            placeholder: "₹1.50/min",
          },
          {
            label: "Night surcharge",
            fieldKey: "nightSurcharge",
            placeholder: "1.2× (10PM–5AM)",
          },
        ]}
      />
      {touched.baseFare && errors.baseFare ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.baseFare as string}
        </Text>
      ) : null}

      {/* Outstation rates */}
      <FareBlock
        title="Outstation / day trip rates"
        rows={[
          {
            label: "One-way (per km)",
            fieldKey: "outstationOneWayRate",
            placeholder: "₹12/km",
          },
          {
            label: "Round trip (per km)",
            fieldKey: "outstationRoundRate",
            placeholder: "₹10/km",
          },
          {
            label: "Full day hire (8hr/80km)",
            fieldKey: "fullDayHireRate",
            placeholder: "₹2,200",
          },
          {
            label: "Driver allowance / night",
            fieldKey: "driverAllowance",
            placeholder: "₹400",
          },
        ]}
      />

      {/* Fare inclusions */}
      <SectionLabel label="What's included in fare" note="*" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {FARE_INCLUSIONS.map((inc) => {
          const active = values.fareInclusions.includes(inc);
          return (
            <TouchableOpacity
              key={inc}
              onPress={() => toggleInclusion(inc)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: active ? C.royalMid : "#fff",
                borderColor: active ? C.royalMid : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: active ? "#fff" : C.text,
                  fontWeight: active ? "600" : "400",
                }}
              >
                {inc}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Payment info */}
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
        <Text style={{ fontSize: 14 }}>💳</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          <Text style={{ fontWeight: "700" }}>
            Payment method is the passenger's choice.
          </Text>{" "}
          They decide platform payment or direct. You set the advance % required
          to confirm a booking.
        </Text>
      </View>

      {/* Advance % */}
      <View style={{ marginBottom: 12 }}>
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 0.7,
            textTransform: "uppercase",
            color: C.muted,
            marginBottom: 6,
          }}
        >
          Advance % to confirm booking <Text style={{ color: "#E8A04A" }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {ADVANCE_PERCENT_OPTIONS.map((opt) => {
            const sel = values.advancePercent === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => setFieldValue("advancePercent", opt)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 20,
                  borderWidth: 1,
                  backgroundColor: sel ? C.royalMid : "#fff",
                  borderColor: sel ? C.royalMid : C.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    color: sel ? "#fff" : C.text,
                    fontWeight: sel ? "600" : "400",
                  }}
                >
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Payment modes */}
      <SectionLabel label="Accepted payment modes" note="*" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {PAYMENT_MODES.map((mode) => {
          const active = values.paymentModes.includes(mode);
          return (
            <TouchableOpacity
              key={mode}
              onPress={() => togglePayment(mode)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: active ? C.royalMid : "#fff",
                borderColor: active ? C.royalMid : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: active ? "#fff" : C.text,
                  fontWeight: active ? "600" : "400",
                }}
              >
                {mode}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {touched.paymentModes && errors.paymentModes ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.paymentModes as string}
        </Text>
      ) : null}

      <View style={{ marginBottom: 12 }}>
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 0.7,
            textTransform: "uppercase",
            color: C.muted,
            marginBottom: 5,
          }}
        >
          UPI ID
        </Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            padding: 11,
            fontSize: 12,
            color: C.text,
          }}
          value={values.upiId}
          onChangeText={(v) => setFieldValue("upiId", v)}
          placeholder="yourname@bank"
          placeholderTextColor="#B0ABA0"
        />
      </View>

      {/* Special pricing */}
      <SectionLabel label="Special pricing" />
      <ToggleRow
        label="Festival / peak season surcharge"
        sub="1.5× during Diwali, Holi, long weekends"
        value={values.festivalSurcharge}
        onChange={(v) => setFieldValue("festivalSurcharge", v)}
      />
      <ToggleRow
        label="AC charges (if requested separately)"
        sub="Add ₹100–200 for non-AC booking"
        value={values.acChargesSeparate}
        onChange={(v) => setFieldValue("acChargesSeparate", v)}
      />

      <View style={{ marginBottom: 10 }}>
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 0.7,
            textTransform: "uppercase",
            color: C.muted,
            marginBottom: 5,
          }}
        >
          GST number (if registered)
        </Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            padding: 11,
            fontSize: 12,
            color: C.text,
          }}
          value={values.gstNumber}
          onChangeText={(v) => setFieldValue("gstNumber", v)}
          placeholder="15-char GSTIN…"
          placeholderTextColor="#B0ABA0"
        />
      </View>
    </ScrollView>
  );
}
