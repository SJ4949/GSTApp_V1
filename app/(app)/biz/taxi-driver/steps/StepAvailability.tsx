import { Switch } from "react-native";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MIN_ADVANCE_HOURS } from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  cream: "#F7F6F2",
  cream2: "#EEEAE0",
  red: "#C0392B",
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

export default function StepAvailability() {
  const { values, setFieldValue } = useTaxiDriverForm();

  function toggleDay(index: number) {
    const newAvail = values.weeklyAvailability.map((d, i) =>
      i === index ? { ...d, available: !d.available } : d,
    );
    setFieldValue("weeklyAvailability", newAvail);
  }

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Weekly schedule */}
      <SectionLabel label="Weekly availability" note="*" />
      <Text style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}>
        Tap toggle to mark unavailable.
      </Text>

      {values.weeklyAvailability.map((day, i) => (
        <View
          key={day.day}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 8,
            opacity: day.available ? 1 : 0.5,
          }}
        >
          <View>
            <Text
              style={{ fontSize: 12, fontWeight: "500", color: C.text }}
            >
              {day.day}
            </Text>
            <Text style={{ fontSize: 11, color: C.muted }}>
              {day.available
                ? `${day.startTime} – ${day.endTime}`
                : "Unavailable"}
            </Text>
          </View>
          <Switch
            value={day.available}
            onValueChange={() => toggleDay(i)}
            trackColor={{ false: "#C8C4B8", true: C.royalMid }}
            thumbColor="#fff"
          />
        </View>
      ))}

      {/* Booking settings */}
      <SectionLabel label="Booking settings" />
      <ToggleRow
        label="Advance booking only"
        sub="Min 2 hours before trip — no instant bookings"
        value={values.advanceBookingOnly}
        onChange={(v) => setFieldValue("advanceBookingOnly", v)}
      />
      <ToggleRow
        label="Instant / same-day bookings"
        sub="Accept bookings under 2 hours before pickup"
        value={values.instantBookings}
        onChange={(v) => setFieldValue("instantBookings", v)}
      />
      <ToggleRow
        label="Manual booking approval"
        sub="You confirm each request (recommended)"
        value={values.manualApproval}
        onChange={(v) => setFieldValue("manualApproval", v)}
      />
      <ToggleRow
        label="24-hour availability option"
        sub="Show as available round the clock"
        value={values.available24Hours}
        onChange={(v) => setFieldValue("available24Hours", v)}
      />

      {/* Min advance hours */}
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
          Minimum advance booking (hours){" "}
          <Text style={{ color: "#E8A04A" }}>*</Text>
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {MIN_ADVANCE_HOURS.map((opt) => {
            const sel = values.minAdvanceHours === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => setFieldValue("minAdvanceHours", opt)}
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

      {/* Block dates */}
      <SectionLabel
        label="Block dates"
        note="(leaves, maintenance, personal)"
      />

      {values.blockedDates.map((bd, i) => (
        <View
          key={i}
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 8,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>
            {bd.range}
          </Text>
          <Text style={{ fontSize: 11, color: C.muted }}>
            {bd.label} ·{" "}
            <Text
              style={{ color: C.red }}
              onPress={() => {
                const newDates = values.blockedDates.filter((_, j) => j !== i);
                setFieldValue("blockedDates", newDates);
              }}
            >
              Remove
            </Text>
          </Text>
        </View>
      ))}

      <TouchableOpacity
        onPress={() =>
          setFieldValue("blockedDates", [
            ...values.blockedDates,
            { label: "Personal leave", range: "New date range" },
          ])
        }
        style={{
          width: "100%",
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 12,
          paddingVertical: 12,
          alignItems: "center",
          marginBottom: 10,
          flexDirection: "row",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <Text style={{ fontSize: 13, color: C.muted }}>+</Text>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>
          Block a date or date range
        </Text>
      </TouchableOpacity>

      {/* Max concurrent bookings */}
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
          Max simultaneous bookings (fleet only)
        </Text>
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 12, color: C.text }}>
            {values.maxConcurrentBookings}
          </Text>
          <Text style={{ fontSize: 12, color: C.muted }}>›</Text>
        </View>
      </View>
    </ScrollView>
  );
}
