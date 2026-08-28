import { Switch } from "react-native";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ADVANCE_PERCENT_OPTIONS_ADV, GST_OPTIONS_ADV, PAYMENT_METHODS_ADV } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import type { SlotStatus, TimeSlot } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

// token names — resolved against the live palette at render time
const SLOT_PILL_COLORS: Record<SlotStatus, { bg: keyof StepColors; color: keyof StepColors }> = {
  open: { bg: "greenBg", color: "green" },
  filling: { bg: "amberLight", color: "amber" },
  blocked: { bg: "glass", color: "muted" },
};

function Field({ label, value, onChange, placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean;
}) {
  const C = useStepColors();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
        {label}{required ? <Text style={{ color: C.amber }}> *</Text> : null}
      </Text>
      <TextInput style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text, minHeight: 42 }} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.faint} />
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onPress} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.violetMid : C.surface, borderColor: active ? C.violetMid : C.border }}>
      <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

const DEFAULT_SLOTS: TimeSlot[] = [
  { id: "s1", startTime: "7:00 AM", endTime: "7:30 AM", meta: "1 tandem session · 1 participant", status: "open" },
  { id: "s2", startTime: "9:00 AM", endTime: "9:30 AM", meta: "1 tandem session · 1 participant", status: "filling" },
  { id: "s3", startTime: "11:00 AM", endTime: "11:30 AM", meta: "1 tandem session · 1 participant", status: "open" },
  { id: "s4", startTime: "2:00 PM", endTime: "2:30 PM", meta: "1 tandem session · 1 participant", status: "open" },
  { id: "s5", startTime: "4:00 PM", endTime: "4:30 PM", meta: "Blocked — poor afternoon thermals", status: "blocked" },
];

export default function StepPricingSlots() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched, setField } = useAAForm();
  const slots = values.timeSlots.length > 0 ? values.timeSlots : DEFAULT_SLOTS;

  function togglePayment(m: string) {
    const cur = values.paymentMethods;
    setFieldValue("paymentMethods", cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]);
  }

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      {/* Pricing block */}
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 14 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>Per-person pricing</Text>
          <Text style={{ fontSize: 10, color: C.violetMid }}>Edit ✏️</Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {[
            { label: "Adult (18+ yrs)", field: "adultPrice" as const, required: true },
            { label: "Child (10–17 yrs)", field: "childPrice" as const },
            { label: "Private / solo session", field: "privateSessionPrice" as const },
            { label: "Group (6+ people)", field: "groupPrice" as const },
          ].map(({ label, field, required }) => (
            <View key={field} style={{ width: "47%", backgroundColor: C.cream, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 }}>
              <Text style={{ fontSize: 9, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{label}</Text>
              <TextInput style={{ fontSize: 13, fontWeight: "600", color: field === "adultPrice" || field === "privateSessionPrice" ? C.violetMid : C.text }} value={(values as any)[field]} onChangeText={(v) => setFieldValue(field, v)} placeholder="₹0" placeholderTextColor={C.faint} keyboardType="phone-pad" />
            </View>
          ))}
        </View>
        {touched.adultPrice && errors.adultPrice ? <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.adultPrice as string}</Text> : null}
      </View>

      {/* Add-ons */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Add-on extras <Text style={{ fontSize: 9, color: C.faint, fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>optional upgrades at booking</Text>
      </Text>
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 14 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>Add-on packages</Text>
          <TouchableOpacity onPress={() => setFieldValue("addOns", [...values.addOns, { id: Date.now().toString(), label: "New add-on", price: "₹0" }])}>
            <Text style={{ fontSize: 11, color: C.violetMid }}>+ Add more</Text>
          </TouchableOpacity>
        </View>
        {(values.addOns.length === 0 ? [{ id: "a1", label: "📸 GoPro video package", price: "₹800" }, { id: "a2", label: "🚌 Hotel pickup — Calangute area", price: "₹200/pp" }, { id: "a3", label: "🏅 Completion certificate", price: "₹150" }] : values.addOns).map((addon) => (
          <View key={addon.id} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.cream }}>
            <Text style={{ fontSize: 11, color: C.text }}>{addon.label}</Text>
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.violetMid }}>{addon.price}</Text>
          </View>
        ))}
      </View>

      {/* GST */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>GST / tax</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {GST_OPTIONS_ADV.map((opt) => <Chip key={opt} label={opt} active={values.gstHandling === opt} onPress={() => setFieldValue("gstHandling", opt)} />)}
      </View>

      {/* Payment */}
      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 14 }}>💳</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}><Text style={{ fontWeight: "700" }}>Participant chooses payment method.</Text> You set the advance % needed to confirm a slot. Balance can be paid on arrival.</Text>
      </View>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>Advance % to confirm slot <Text style={{ color: C.amber }}>*</Text></Text>
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 12 }}>
        {ADVANCE_PERCENT_OPTIONS_ADV.map((opt) => <Chip key={opt} label={opt} active={values.advancePercent === opt} onPress={() => setFieldValue("advancePercent", opt)} />)}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {PAYMENT_METHODS_ADV.map((m) => <Chip key={m} label={m} active={values.paymentMethods.includes(m)} onPress={() => togglePayment(m)} />)}
      </View>
      <Field label="UPI ID" value={values.upiId} onChange={(v) => setFieldValue("upiId", v)} placeholder="suraj@ybl" />

      {/* Time slots */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>Daily recurring time slots</Text>
      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 10, marginBottom: 12 }}>
        <Text style={{ fontSize: 14 }}>⏰</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>Set your standard daily schedule. Participants book specific slots. Block individual dates from your dashboard after approval.</Text>
      </View>
      {slots.map((slot) => {
        const pillKeys = SLOT_PILL_COLORS[slot.status];
        const pill = { bg: C[pillKeys.bg], color: C[pillKeys.color] };
        return (
          <View key={slot.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: slot.status === "blocked" ? "rgba(237,232,245,0.5)" : C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, marginBottom: 7, opacity: slot.status === "blocked" ? 0.6 : 1 }}>
            <View>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{slot.startTime} – {slot.endTime}</Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{slot.meta}</Text>
            </View>
            <View style={{ backgroundColor: pill.bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 9, fontWeight: "600", color: pill.color }}>{slot.status.charAt(0).toUpperCase() + slot.status.slice(1)}</Text>
            </View>
          </View>
        );
      })}
      <TouchableOpacity onPress={() => setFieldValue("timeSlots", [...slots, { id: Date.now().toString(), startTime: "New time", endTime: "End time", meta: "Session details", status: "open" as SlotStatus }])} style={{ borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, paddingVertical: 10, alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>+ Add time slot</Text>
      </TouchableOpacity>

      {/* Slot settings */}
      {[{ key: "weatherDependentSlots", label: "Weather-dependent slots", sub: "Slots may be cancelled due to unsafe conditions — full refund" }, { key: "manualApproval", label: "Manual booking approval", sub: "You confirm each participant request" }].map(({ key, label, sub }) => (
        <View key={key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{label}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
          </View>
          <Switch value={(values as any)[key]} onValueChange={(v) => setField(key, v)} trackColor={{ false: C.border, true: C.violetMid }} thumbColor="#fff" />
        </View>
      ))}
    </ScrollView>
  );
}
