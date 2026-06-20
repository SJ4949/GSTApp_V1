import { ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ADVANCE_PERCENT_OPTIONS, GST_OPTIONS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";
import type { DepartureSlot } from "../types";

const C = {
  teal: "#0D7377",
  border: "#E8E0D5",
  muted: "#8B8078",
  text: "#1C2B3A",
  cream2: "#F4EFE8",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  amber: "#E8A04A",
  amberMid: "#FDF0DC",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
};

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
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
      <View style={{ flex: 1, marginRight: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{label}</Text>
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: "#D4C9BE", true: C.teal }} thumbColor="#fff" />
    </View>
  );
}

export default function StepPricingAvailability() {
  const { currentPackage, setPackageField } = useTravelAgentForm();

  if (!currentPackage) {
    return null;
  }

  const pkg = currentPackage;

  function addDeparture() {
    const slot: DepartureSlot = {
      id: Date.now().toString(),
      startDate: "New date",
      endDate: "-",
      totalSeats: 20,
      bookedSeats: 0,
      note: "",
      status: "open",
    };
    setPackageField("departureDates", [...pkg.departureDates, slot]);
  }

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <View style={{ backgroundColor: "#fff", borderRadius: 12, borderWidth: 1.5, borderColor: C.border, padding: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, marginBottom: 10 }}>
          Package rates (per person)
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {[
            { label: "Adult rate", value: pkg.adultRate, field: "adultRate" as const },
            { label: "Child (5-12 yrs)", value: pkg.childRate, field: "childRate" as const },
            { label: "Single occupancy", value: pkg.singleOccupancy, field: "singleOccupancy" as const },
            { label: "Infant (under 5)", value: pkg.infantRate, field: "infantRate" as const },
          ].map(({ label, value, field }) => (
            <View key={label} style={{ width: "47%", backgroundColor: C.cream2, borderRadius: 8, padding: 8 }}>
              <Text style={{ fontSize: 9, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 }}>{label}</Text>
              <TextInput
                style={{ fontSize: 12, fontWeight: "600", color: label === "Adult rate" ? C.teal : C.text }}
                value={value}
                onChangeText={(val) => setPackageField(field, val)}
                placeholder="Rs 0"
                placeholderTextColor="#B8AFA6"
              />
            </View>
          ))}
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>GST applicable?</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {GST_OPTIONS.map((opt) => {
            const selected = pkg.gstHandling === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => setPackageField("gstHandling", opt)}
                style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, backgroundColor: selected ? C.teal : "#fff", borderColor: selected ? C.teal : C.border }}
              >
                <Text style={{ fontSize: 11, color: selected ? "#fff" : C.text }}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TextInput
        style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text, minHeight: 42, marginBottom: 12 }}
        value={pkg.earlyBirdDiscount}
        onChangeText={(v) => setPackageField("earlyBirdDiscount", v)}
        placeholder="Early bird discount, e.g. 10% off if booked 30+ days early"
        placeholderTextColor="#B8AFA6"
      />

      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 14 }}>Pay</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Customers decide whether to pay advance via the platform or arrange
          directly with you. Set the advance percentage required to confirm.
        </Text>
      </View>

      <View style={{ marginBottom: 14 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>
          Advance % required to confirm booking <Text style={{ color: C.amber }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {ADVANCE_PERCENT_OPTIONS.map((opt) => {
            const selected = pkg.advancePercent === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => setPackageField("advancePercent", opt)}
                style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, backgroundColor: selected ? C.teal : "#fff", borderColor: selected ? C.teal : C.border }}
              >
                <Text style={{ fontSize: 11, color: selected ? "#fff" : C.text, fontWeight: selected ? "600" : "400" }}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Departure dates & seat inventory
      </Text>
      {pkg.departureDates.map((slot) => (
        <View key={slot.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
          <View>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{slot.startDate} - {slot.endDate}</Text>
            <Text style={{ fontSize: 10, color: C.muted }}>{slot.bookedSeats} / {slot.totalSeats} seats - {slot.totalSeats - slot.bookedSeats} remaining</Text>
          </View>
          <View style={{ borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: slot.status === "open" ? C.greenBg : C.amberMid }}>
            <Text style={{ fontSize: 9, fontWeight: "600", color: slot.status === "open" ? C.green : "#C47E2A" }}>{slot.status === "open" ? "Open" : "Filling Fast"}</Text>
          </View>
        </View>
      ))}
      <TouchableOpacity
        onPress={addDeparture}
        style={{ width: "100%", borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, paddingVertical: 10, alignItems: "center", marginBottom: 12 }}
      >
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>Add departure date batch</Text>
      </TouchableOpacity>

      <ToggleRow label="Auto-close when full" sub="Stop bookings at seat limit automatically" value={pkg.autoCloseWhenFull} onChange={(v) => setPackageField("autoCloseWhenFull", v)} />
      <ToggleRow label="Waitlist when full" sub="Customers can join waitlist" value={pkg.enableWaitlist} onChange={(v) => setPackageField("enableWaitlist", v)} />
      <ToggleRow label="Accept custom date requests" sub="Customers can request flexible departure" value={pkg.acceptCustomDateRequests} onChange={(v) => setPackageField("acceptCustomDateRequests", v)} />
    </ScrollView>
  );
}
