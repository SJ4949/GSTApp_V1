import { Switch } from "react-native";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  COVERAGE_RADIUS_OPTIONS,
  OUTSTATION_DESTINATIONS,
  TRIP_TYPES,
} from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  royalPale: "#C5D3F5",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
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

export default function StepServiceArea() {
  const { values, setFieldValue, errors, touched } = useTaxiDriverForm();

  const toggleTripType = (type: string) => {
    const cur = values.tripTypes;
    setFieldValue(
      "tripTypes",
      cur.includes(type) ? cur.filter((x) => x !== type) : [...cur, type],
    );
  };

  const toggleDestination = (dest: string) => {
    const cur = values.outstationDestinations;
    setFieldValue(
      "outstationDestinations",
      cur.includes(dest) ? cur.filter((x) => x !== dest) : [...cur, dest],
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Home base */}
      <SectionLabel label="Home base / pickup city" note="*" />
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
          Primary city <Text style={{ color: "#E8A04A" }}>*</Text>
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
          value={values.primaryCity}
          onChangeText={(v) => setFieldValue("primaryCity", v)}
          placeholder="e.g. Pune, Maharashtra"
          placeholderTextColor="#B0ABA0"
        />
        {touched.primaryCity && errors.primaryCity ? (
          <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 4 }}>
            {errors.primaryCity as string}
          </Text>
        ) : null}
      </View>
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
          Airport serving this city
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
          value={values.airportServing}
          onChangeText={(v) => setFieldValue("airportServing", v)}
          placeholder="e.g. Pune Airport (PNQ)"
          placeholderTextColor="#B0ABA0"
        />
      </View>

      {/* Coverage zone */}
      <SectionLabel label="Coverage zone — radius from home city" />
      <View
        style={{
          backgroundColor: C.royalPale,
          borderRadius: 12,
          height: 120,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 24, marginBottom: 4 }}>📍</Text>
        <Text
          style={{ fontSize: 11, fontWeight: "500", color: C.royalMid }}
        >
          {values.primaryCity || "Your City"}
        </Text>
        <Text style={{ fontSize: 10, color: "rgba(26,60,143,0.6)" }}>
          {values.coverageRadius} radius · Tap below to change
        </Text>
      </View>

      <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
        {COVERAGE_RADIUS_OPTIONS.map((opt) => {
          const sel = values.coverageRadius === opt;
          return (
            <TouchableOpacity
              key={opt}
              onPress={() => setFieldValue("coverageRadius", opt)}
              style={{
                flex: 1,
                alignItems: "center",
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

      {/* Trip types */}
      <SectionLabel label="Types of trips offered" note="*" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {TRIP_TYPES.map((type) => {
          const active = values.tripTypes.includes(type);
          return (
            <TouchableOpacity
              key={type}
              onPress={() => toggleTripType(type)}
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
                {type}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {touched.tripTypes && errors.tripTypes ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.tripTypes as string}
        </Text>
      ) : null}

      {/* Outstation destinations */}
      <SectionLabel label="Outstation destinations covered" note="(for vacation travellers)" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {OUTSTATION_DESTINATIONS.map((dest) => {
          const active = values.outstationDestinations.includes(dest);
          return (
            <TouchableOpacity
              key={dest}
              onPress={() => toggleDestination(dest)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 20,
                borderWidth: 1.5,
                backgroundColor: active ? C.royalLight : "#fff",
                borderColor: active ? C.royalMid : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: active ? C.royalMid : C.text,
                  fontWeight: active ? "500" : "400",
                }}
              >
                {dest}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Permit coverage */}
      <SectionLabel label="Permit coverage" />
      <ToggleRow
        label="All-India Tourist Permit held"
        sub="Can do inter-state trips across India"
        value={values.allIndiaTouristPermit}
        onChange={(v) => setFieldValue("allIndiaTouristPermit", v)}
      />
      <ToggleRow
        label="Pick up from other cities"
        sub="Accept trip requests starting outside home city"
        value={values.pickupFromOtherCities}
        onChange={(v) => setFieldValue("pickupFromOtherCities", v)}
      />
      <ToggleRow
        label="Return trips / driver return"
        sub="One-way trips where you drive back empty"
        value={values.returnTrips}
        onChange={(v) => setFieldValue("returnTrips", v)}
      />
    </ScrollView>
  );
}
