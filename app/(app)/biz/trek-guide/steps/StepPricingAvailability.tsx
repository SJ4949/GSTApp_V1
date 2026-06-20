import { useState } from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ADVANCE_PERCENT_OPTIONS,
  GST_OPTIONS,
} from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";
import type { DepartureSlot, OtherTrek } from "../types";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  forestPale: "#C8E6D0",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream: "#F7F5F1",
  cream2: "#EEE8DF",
  amber: "#E8A04A",
  amberMid: "#FDF0DC",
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

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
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
      {label}{required && <Text style={{ color: C.amber }}> *</Text>}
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

function ChipSelector({
  options,
  selected,
  onSelect,
  single,
}: {
  options: string[];
  selected: string[];
  onSelect: (v: string) => void;
  single?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map((opt) => {
        const active = single ? selected[0] === opt : selected.includes(opt);
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onSelect(opt)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              borderWidth: 1,
              backgroundColor: active ? C.forest : "#fff",
              borderColor: active ? C.forest : C.border,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: active ? "#fff" : C.text,
                fontWeight: active ? "600" : "400",
              }}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function SlotPill({ status }: { status: DepartureSlot["status"] }) {
  const map = {
    filling: { label: "Filling Fast", bg: C.amberMid, color: "#C47E2A" },
    open: { label: "Open", bg: C.greenBg, color: C.green },
    blocked: { label: "Blocked", bg: C.cream2, color: C.muted },
  } as const;
  const s = map[status];
  return (
    <View
      style={{
        backgroundColor: s.bg,
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingVertical: 3,
      }}
    >
      <Text style={{ fontSize: 9, fontWeight: "700", color: s.color }}>
        {s.label}
      </Text>
    </View>
  );
}

function DiffBadge({ difficulty }: { difficulty: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    Easy: { bg: C.greenBg, color: C.green },
    Moderate: { bg: "#FEF0E7", color: "#D4580A" },
    Difficult: { bg: "#FDECEA", color: "#C0392B" },
    Expert: { bg: "#F3EDF9", color: "#6B3FA0" },
  };
  const s = map[difficulty] ?? { bg: C.cream2, color: C.muted };
  return (
    <View
      style={{
        backgroundColor: s.bg,
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
      }}
    >
      <Text style={{ fontSize: 9, fontWeight: "700", color: s.color }}>
        {difficulty}
      </Text>
    </View>
  );
}

export default function StepPricingAvailability() {
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [slotTotal, setSlotTotal] = useState("12");

  const addSlot = () => {
    if (!slotStart.trim() || !slotEnd.trim()) return;
    const slot: DepartureSlot = {
      id: String(Date.now()),
      startDate: slotStart.trim(),
      endDate: slotEnd.trim(),
      totalSlots: parseInt(slotTotal, 10) || 12,
      filledSlots: 0,
      status: "open",
      note: "",
    };
    setFieldValue("departureDates", [...values.departureDates, slot]);
    setShowAddSlot(false);
    setSlotStart("");
    setSlotEnd("");
    setSlotTotal("12");
  };

  const removeSlot = (id: string) => {
    setFieldValue(
      "departureDates",
      values.departureDates.filter((s) => s.id !== id),
    );
  };

  const removeOtherTrek = (id: string) => {
    setFieldValue(
      "otherTreks",
      values.otherTreks.filter((t: OtherTrek) => t.id !== id),
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Trek pricing */}
      <SectionLabel label="Trek pricing" />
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
          <Text style={{ fontSize: 11, fontWeight: "700", color: C.text }}>
            Per-person rates
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {[
            {
              label: "Base price (adult)",
              field: "basePrice",
              val: values.basePrice,
              color: C.forestMid,
              prefix: "₹",
            },
            {
              label: "Child (under 12)",
              field: "childPrice",
              val: values.childPrice,
              color: C.text,
              prefix: "₹",
            },
            {
              label: "Solo trekker",
              field: "soloPrice",
              val: values.soloPrice,
              color: C.text,
              prefix: "₹",
            },
            {
              label: "Group ≥ 8 (discount)",
              field: "groupDiscount",
              val: values.groupDiscount,
              color: C.forestMid,
              prefix: "",
            },
          ].map(({ label, field, val, color, prefix }) => (
            <View
              key={field}
              style={{
                flex: 1,
                minWidth: "45%",
                backgroundColor: C.cream,
                borderRadius: 7,
                padding: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  color: C.muted,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                  marginBottom: 3,
                }}
              >
                {label}
              </Text>
              <TextInput
                value={val}
                onChangeText={(v) => setFieldValue(field, v)}
                placeholder={prefix ? "0" : "e.g. 10% off"}
                placeholderTextColor="#B0A898"
                keyboardType={prefix ? "numeric" : "default"}
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color,
                  padding: 0,
                }}
              />
            </View>
          ))}
        </View>
      </View>

      {touched.basePrice && errors.basePrice ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.basePrice}
        </Text>
      ) : null}

      {/* GST */}
      <FieldLabel label="GST / tax" />
      <ChipSelector
        options={GST_OPTIONS}
        selected={[values.gstHandling]}
        onSelect={(v) => setFieldValue("gstHandling", v)}
        single
      />

      {/* Payment note */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginTop: 12,
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 14 }}>💳</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          <Text style={{ fontWeight: "700" }}>
            Payment method is trekker's choice
          </Text>{" "}
          — they decide whether to pay via the platform or directly. You set
          only the advance percentage required to confirm a slot.
        </Text>
      </View>

      {/* Advance % */}
      <FieldLabel label="Advance % to confirm booking" required />
      <ChipSelector
        options={ADVANCE_PERCENT_OPTIONS}
        selected={[values.advancePercent]}
        onSelect={(v) => setFieldValue("advancePercent", v)}
        single
      />
      {touched.advancePercent && errors.advancePercent ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 6 }}>
          {errors.advancePercent}
        </Text>
      ) : null}

      {/* Departure dates */}
      <SectionLabel label="Departure dates & slots" />

      {values.departureDates.map((slot) => (
        <View
          key={slot.id}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            padding: 12,
            marginBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontSize: 12, fontWeight: "500", color: C.text }}
            >
              {slot.startDate} – {slot.endDate}
            </Text>
            <Text style={{ fontSize: 10, color: C.muted }}>
              {slot.filledSlots} / {slot.totalSlots} slots filled ·{" "}
              {slot.totalSlots - slot.filledSlots} remaining
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <SlotPill status={slot.status} />
            <TouchableOpacity onPress={() => removeSlot(slot.id)}>
              <Text style={{ color: C.muted, fontSize: 16 }}>×</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {showAddSlot ? (
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.forestMid,
            borderRadius: 12,
            padding: 14,
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: C.text,
              marginBottom: 10,
            }}
          >
            Add departure date
          </Text>
          {[
            {
              label: "Start date",
              val: slotStart,
              set: setSlotStart,
              ph: "e.g. Jun 5, 2025",
            },
            {
              label: "End date",
              val: slotEnd,
              set: setSlotEnd,
              ph: "e.g. Jun 9, 2025",
            },
            {
              label: "Total slots",
              val: slotTotal,
              set: setSlotTotal,
              ph: "12",
            },
          ].map(({ label, val, set, ph }) => (
            <View key={label}>
              <Text
                style={{
                  fontSize: 10,
                  color: C.muted,
                  textTransform: "uppercase",
                  fontWeight: "700",
                  marginBottom: 4,
                }}
              >
                {label}
              </Text>
              <TextInput
                value={val}
                onChangeText={set}
                placeholder={ph}
                placeholderTextColor="#B0A898"
                style={{
                  backgroundColor: "#F8F6F2",
                  borderRadius: 8,
                  padding: 10,
                  fontSize: 12,
                  color: C.text,
                  marginBottom: 8,
                }}
              />
            </View>
          ))}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => setShowAddSlot(false)}
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: C.border,
                borderRadius: 8,
                padding: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ color: C.muted, fontWeight: "600" }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={addSlot}
              style={{
                flex: 1,
                backgroundColor: C.forestMid,
                borderRadius: 8,
                padding: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>Add Slot</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => setShowAddSlot(true)}
          style={{
            width: "100%",
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: C.border,
            borderRadius: 12,
            padding: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 6,
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 16, color: C.forestMid }}>+</Text>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>
            Add departure date / block dates
          </Text>
        </TouchableOpacity>
      )}

      <ToggleRow
        label="Auto-close when full"
        desc="Stop bookings at slot limit"
        value={values.autoClose}
        onChange={(v) => setFieldValue("autoClose", v)}
      />
      <ToggleRow
        label="Manual booking approval"
        desc="You confirm each booking request"
        value={values.manualApproval}
        onChange={(v) => setFieldValue("manualApproval", v)}
      />
      <ToggleRow
        label="Accept solo trekkers"
        desc="Below minimum group size"
        value={values.acceptSolo}
        onChange={(v) => setFieldValue("acceptSolo", v)}
      />

      {/* Your other treks */}
      <SectionLabel label="Your other treks" />
      {values.otherTreks.map((trek: OtherTrek) => (
        <View
          key={trek.id}
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            overflow: "hidden",
            marginBottom: 10,
          }}
        >
          <View
            style={{
              height: 70,
              backgroundColor: C.forestPale,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 28 }}>🏕️</Text>
          </View>
          <View style={{ padding: 12 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: C.text,
                  flex: 1,
                }}
              >
                {trek.name}
              </Text>
              <DiffBadge difficulty={trek.difficulty} />
            </View>
            <Text style={{ fontSize: 10, color: C.muted }}>
              {trek.region} · {trek.duration} · Max {trek.maxAltitude}m
            </Text>
            <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
              <View
                style={{
                  flex: 1,
                  backgroundColor: C.cream,
                  borderRadius: 7,
                  padding: 6,
                }}
              >
                <Text
                  style={{
                    fontSize: 9,
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  From
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: C.forestMid,
                  }}
                >
                  ₹{trek.pricePerPerson}/pp
                </Text>
              </View>
              <View
                style={{
                  flex: 1,
                  backgroundColor: C.cream,
                  borderRadius: 7,
                  padding: 6,
                }}
              >
                <Text
                  style={{
                    fontSize: 9,
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  Status
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: trek.status === "live" ? C.forestMid : C.amber,
                  }}
                >
                  {trek.status === "live" ? "Live" : "Draft"}
                </Text>
              </View>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              gap: 6,
              padding: 8,
              paddingHorizontal: 12,
              borderTopWidth: 1,
              borderTopColor: C.cream2,
            }}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: C.border,
                borderRadius: 8,
                padding: 6,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "500", color: C.muted }}>
                ✏️ Edit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: C.border,
                borderRadius: 8,
                padding: 6,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "500", color: C.muted }}>
                📋 Clone
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => removeOtherTrek(trek.id)}
              style={{
                borderWidth: 1,
                borderColor: "#FDECEA",
                borderRadius: 8,
                padding: 6,
                alignItems: "center",
                paddingHorizontal: 10,
              }}
            >
              <Text style={{ fontSize: 10, color: "#C0392B" }}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={{
          width: "100%",
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 12,
          padding: 12,
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <Text style={{ fontSize: 16, color: C.forestMid }}>+</Text>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>
          Add another trek listing
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
