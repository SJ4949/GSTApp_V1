// Step 8: Pricing & Rental Rules
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import type { FuelPolicy } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

const FUEL_POLICIES: { id: FuelPolicy; label: string }[] = [
  { id: "full_to_full", label: "⛽ Full-to-full (renter refills)" },
  { id: "prepaid",      label: "⛽ Pre-paid fuel included" },
  { id: "owner_handles",label: "⛽ Owner handles fuel" },
];

const DEPOSIT_METHODS = ["💳 Card hold", "💵 Cash", "📱 UPI"];
const PAYMENT_METHODS = ["📱 UPI", "💵 Cash", "💳 Card", "🏦 Bank transfer"];
const ADVANCE_OPTS    = ["0%","25%","50%","100%"];

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? C.forestMid : C.border, position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.surface, position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

function Inp({ label, req, value, onChangeText, placeholder, kbd }: any) {
  const C = useStepColors();
  return (
    <View style={{ marginBottom: 11 }}>
      <Text style={lbl(C)}>{label}{req && <Text style={{ color: C.amber }}> *</Text>}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.muted} keyboardType={kbd ?? "default"}
        style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text }} />
    </View>
  );
}

export default function StepPricingRules() {
  const C = useStepColors();
  const { values, setField } = useRRForm();

  function toggleArr(arr: string[], val: string, field: string) {
    const next = arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
    setField(field, next);
  }

  const USAGE_RULES = [
    { field: "noSmoking",    title: "No smoking inside vehicle" },
    { field: "petsAllowed",  title: "Pets allowed (in carrier)" },
    { field: "nightDriving", title: "Night driving allowed",    sub: "Vehicle can be used after 10 PM" },
    { field: "offRoad",      title: "Off-road use allowed",    sub: "Unpaved / forest / beach roads" },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      {/* Base rates */}
      <Text style={secDiv(C)}>Base rental rates</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Inp label="Hourly" value={values.hourlyRate} onChangeText={(v: string) => setField("hourlyRate", v)} placeholder="₹60" kbd="number-pad" /></View>
        <View style={{ flex: 1 }}><Inp label="Half day (4 hrs)" value={values.halfDayRate} onChangeText={(v: string) => setField("halfDayRate", v)} placeholder="₹200" kbd="number-pad" /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Inp label="Full day (24 hrs)" req value={values.fullDayRate} onChangeText={(v: string) => setField("fullDayRate", v)} placeholder="₹350" kbd="number-pad" /></View>
        <View style={{ flex: 1 }}><Inp label="Weekly (7 days)" value={values.weeklyRate} onChangeText={(v: string) => setField("weeklyRate", v)} placeholder="₹2,000" kbd="number-pad" /></View>
      </View>

      {/* Km limits */}
      <Text style={secDiv(C)}>Kilometre limits</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Inp label="Included km/day" value={values.includedKmPerDay} onChangeText={(v: string) => setField("includedKmPerDay", v)} placeholder="150" kbd="number-pad" /></View>
        <View style={{ flex: 1 }}><Inp label="Extra km charge" value={values.extraKmCharge} onChangeText={(v: string) => setField("extraKmCharge", v)} placeholder="₹3/km" kbd="number-pad" /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Inp label="Unlimited option" value={values.unlimitedKmRate} onChangeText={(v: string) => setField("unlimitedKmRate", v)} placeholder="₹500/day" kbd="number-pad" /></View>
        <View style={{ flex: 1 }}><Inp label="Zone-exit penalty" value={values.zoneExitFee} onChangeText={(v: string) => setField("zoneExitFee", v)} placeholder="₹1,000" kbd="number-pad" /></View>
      </View>

      {/* Fuel policy */}
      <Text style={secDiv(C)}>Fuel policy *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {FUEL_POLICIES.map((fp) => {
          const on = values.fuelPolicy === fp.id;
          return (
            <TouchableOpacity key={fp.id} onPress={() => setField("fuelPolicy", fp.id)}
              style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{fp.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Security deposit */}
      <Text style={secDiv(C)}>Security deposit & damage cover</Text>
      <View style={{ backgroundColor: C.forestLight, borderWidth: 1.5, borderColor: C.forestPale, borderRadius: 12, padding: 12, marginBottom: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.amber }}>🔐 Security deposit</Text>
          <Text style={{ fontSize: 13, fontWeight: "700", color: C.forestMid }}>₹{values.securityDeposit || "—"}</Text>
        </View>
        <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>Collected at pickup. Refunded within 48 hrs of return if no damage.</Text>
      </View>
      <Inp label="Deposit amount" req value={values.securityDeposit} onChangeText={(v: string) => setField("securityDeposit", v)} placeholder="₹1,500" kbd="number-pad" />
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl(C)}>Deposit collection method</Text>
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          {DEPOSIT_METHODS.map((m) => {
            const on = values.depositMethods.includes(m);
            return (
              <TouchableOpacity key={m} onPress={() => toggleArr(values.depositMethods, m, "depositMethods")}
                style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{m}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Renter requirements */}
      <Text style={secDiv(C)}>Renter requirements *</Text>
      {[
        { label: "Min renter age",               field: "minAge",              placeholder: "18 years" },
        { label: "Licence required",             field: "licenceRequired",     placeholder: "Valid DL (2-wheeler)" },
        { label: "Min driving experience",       field: "minExperience",       placeholder: "6 months" },
      ].map((row) => (
        <View key={row.field} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
          <Text style={{ fontSize: 11, color: C.text }}>{row.label}</Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{(values as any)[row.field] || row.placeholder} ›</Text>
        </View>
      ))}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 14 }}>
        <Text style={{ fontSize: 11, color: C.text }}>International licence accepted</Text>
        <Toggle value={values.internationalLicence} onToggle={() => setField("internationalLicence", !values.internationalLicence)} />
      </View>

      {/* Usage rules */}
      <Text style={secDiv(C)}>Usage rules (shown to renters)</Text>
      {USAGE_RULES.map((row) => (
        <View key={row.field} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{row.title}</Text>
            {row.sub && <Text style={{ fontSize: 10, color: C.muted }}>{row.sub}</Text>}
          </View>
          <Toggle value={(values as any)[row.field]} onToggle={() => setField(row.field, !(values as any)[row.field])} />
        </View>
      ))}

      {/* Payment */}
      <Text style={secDiv(C)}>Payment details</Text>
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>💳</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}><Text style={{ fontWeight: "700" }}>Renter chooses payment method.</Text> You set the advance % required to confirm a booking slot.</Text>
      </View>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Advance % to confirm *</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {ADVANCE_OPTS.map((opt) => {
            const on = values.advancePercent === opt;
            return (
              <TouchableOpacity key={opt} onPress={() => setField("advancePercent", opt)}
                style={{ flex: 1, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface, alignItems: "center" }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {PAYMENT_METHODS.map((m) => {
          const on = values.paymentMethods.includes(m);
          return (
            <TouchableOpacity key={m} onPress={() => toggleArr(values.paymentMethods, m, "paymentMethods")}
              style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{m}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Inp label="UPI ID" value={values.upiId} onChangeText={(v: string) => setField("upiId", v)} placeholder="vikram@ybl" />
      <Inp label="GST number (optional)" value={values.gstNumber} onChangeText={(v: string) => setField("gstNumber", v)} placeholder="30AABCG1234M1Z5" />
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
