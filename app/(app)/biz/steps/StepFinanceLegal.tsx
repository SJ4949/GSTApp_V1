import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import {
    ScrollView,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    LEGAL_DOCUMENTS,
    OWNERSHIP_OPTIONS,
    PAYOUT_SCHEDULES,
} from "../constants";
import { useListingForm } from "../form/ListingFormik";

export default function StepFinanceLegal() {
  const { values, setFieldValue, handleChange } = useListingForm();
  const isHostel = values.propertyType === "Hostel";
  const accentColor = isHostel ? "#0A6B6E" : "#E8A04A";

  const pickDocument = async (key: string) => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
    });
    if (!result.canceled && result.assets.length > 0) {
      setFieldValue(`uploadedDocs.${key}`, result.assets[0].name);
    }
  };

  const clearDocument = (key: string) => {
    setFieldValue(`uploadedDocs.${key}`, null);
  };

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Security banner */}
      <View className="flex-row items-start gap-[10px] bg-blue-50 border border-blue-200 rounded-[12px] px-[14px] py-[12px] mb-[20px]">
        <Text style={{ fontSize: 16 }}>🔒</Text>
        <Text className="flex-1 text-blue-700 text-[13px] leading-[18px]">
          Documents are encrypted & reviewed only by our verification team.
          This unlocks your{" "}
          <Text className="font-bold text-blue-800">Verified ✓</Text> badge &
          higher search ranking.
        </Text>
      </View>

      {/* Ownership Type */}
      <SectionLabel label="Ownership Type" />
      <View className="flex-row flex-wrap gap-[8px] mb-[20px]">
        {OWNERSHIP_OPTIONS.map((opt) => {
          const selected = values.ownershipType === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setFieldValue("ownershipType", opt.key)}
              className={`flex-row items-center gap-[10px] px-[14px] py-[10px] bg-white rounded-[12px] border ${
                selected ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <View
                className={`w-[18px] h-[18px] rounded-full border-[2px] items-center justify-center ${
                  selected ? "border-slate-800" : "border-slate-300"
                }`}
              >
                {selected && <View className="w-[9px] h-[9px] rounded-full bg-slate-800" />}
              </View>
              <Text className="text-slate-900 font-semibold text-[13px]">{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Payout Method */}
      <SectionLabel label="Payout Method" />
      <View className="gap-[10px] mb-[20px]">
        {[
          { key: "bank" as const, icon: "🏦", label: "Bank Transfer (NEFT/IMPS)", desc: "Payouts every 7 days" },
          { key: "upi" as const, icon: "📱", label: "UPI", desc: "Instant payouts on booking confirm" },
        ].map((method) => {
          const selected = values.payoutMethod === method.key;
          return (
            <TouchableOpacity
              key={method.key}
              onPress={() => setFieldValue("payoutMethod", method.key)}
              className={`flex-row items-center gap-[12px] px-[16px] py-[14px] bg-white rounded-[14px] border ${
                selected ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <Text style={{ fontSize: 20 }}>{method.icon}</Text>
              <View className="flex-1">
                <Text className="text-slate-900 font-semibold text-[14px]">{method.label}</Text>
                <Text className="text-slate-400 text-[12px] mt-[2px]">{method.desc}</Text>
              </View>
              <View
                className={`w-[22px] h-[22px] rounded-full border-[2px] items-center justify-center ${
                  selected ? "border-slate-800" : "border-slate-300"
                }`}
              >
                {selected && <View className="w-[11px] h-[11px] rounded-full bg-slate-800" />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Bank Details */}
      <SectionLabel label="Bank Details" />
      <FieldLabel label="Account Holder Name" required />
      <TextInput
        value={values.accountHolderName}
        onChangeText={handleChange("accountHolderName")}
        placeholder="As per bank records"
        placeholderTextColor="#94a3b8"
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px] mb-[12px]"
      />

      <View className="flex-row gap-[10px] mb-[12px]">
        <View className="flex-1">
          <FieldLabel label="Account Number" required />
          <TextInput
            value={values.accountNumber}
            onChangeText={handleChange("accountNumber")}
            placeholder="••••••••7890"
            placeholderTextColor="#94a3b8"
            keyboardType="numeric"
            secureTextEntry
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px]"
          />
        </View>
        <View className="flex-1">
          <FieldLabel label="IFSC Code" required />
          <TextInput
            value={values.ifscCode}
            onChangeText={handleChange("ifscCode")}
            placeholder="HDFC0001234"
            placeholderTextColor="#94a3b8"
            autoCapitalize="characters"
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px]"
          />
        </View>
      </View>

      {values.payoutMethod === "upi" && (
        <>
          <FieldLabel label="UPI ID" required />
          <TextInput
            value={values.upiId}
            onChangeText={handleChange("upiId")}
            placeholder="yourname@bankname"
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            keyboardType="email-address"
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px] mb-[12px]"
          />
        </>
      )}

      {/* GST + PAN */}
      <View className="flex-row gap-[10px] mb-[20px]">
        <View className="flex-1">
          <FieldLabel label="GST Number" hint="(optional)" />
          <TextInput
            value={values.gstNumber}
            onChangeText={handleChange("gstNumber")}
            placeholder="27AABCU9603R1ZX"
            placeholderTextColor="#94a3b8"
            autoCapitalize="characters"
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[14px]"
          />
        </View>
        <View className="flex-1">
          <FieldLabel label="PAN Number" required />
          <TextInput
            value={values.panNumber}
            onChangeText={handleChange("panNumber")}
            placeholder="ABCDE1234F"
            placeholderTextColor="#94a3b8"
            autoCapitalize="characters"
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[14px]"
          />
        </View>
      </View>

      {/* Verification Documents */}
      <SectionLabel label="Verification Documents" />
      <View className="gap-[10px] mb-[20px]">
        {LEGAL_DOCUMENTS.map((doc) => {
          const fileName = values.uploadedDocs[doc.key];
          const isDone = fileName != null;
          return (
            <View key={doc.key} className="bg-white border border-slate-200 rounded-[14px] overflow-hidden">
              <View className="flex-row items-center gap-[12px] px-[14px] py-[14px]">
                <View className="w-[42px] h-[42px] rounded-[10px] bg-slate-100 items-center justify-center">
                  <Text style={{ fontSize: 20 }}>{doc.emoji}</Text>
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-[4px]">
                    <Text className="text-slate-800 font-bold text-[14px]">{doc.label}</Text>
                    {doc.required && <Text className="text-red-500 text-[13px] font-bold">*</Text>}
                  </View>
                  <Text className="text-slate-400 text-[12px] mt-[2px]">{doc.desc}</Text>
                </View>
                <TouchableOpacity onPress={() => !isDone && pickDocument(doc.key)}>
                  <Text
                    className="text-[13px] font-semibold"
                    style={{ color: isDone ? "#0d9488" : accentColor }}
                  >
                    {isDone ? "✓ Done" : "Upload"}
                  </Text>
                </TouchableOpacity>
              </View>
              {fileName && (
                <View className="flex-row items-center gap-[8px] bg-teal-50 border-t border-teal-100 px-[14px] py-[10px]">
                  <Feather name="file-text" size={14} color="#0d9488" />
                  <Text className="flex-1 text-teal-700 text-[13px]" numberOfLines={1} ellipsizeMode="middle">
                    {fileName}
                  </Text>
                  <TouchableOpacity onPress={() => clearDocument(doc.key)} className="flex-row items-center gap-[4px]">
                    <Feather name="refresh-cw" size={12} color="#0d9488" />
                    <Text className="text-teal-600 text-[12px] font-semibold">Replace</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* ★ NEW v4.0: Payout Schedule */}
      <SectionLabel label="Payout Schedule" badge="★ NEW" />
      <View
        className="rounded-[12px] px-[12px] py-[10px] mb-[12px] flex-row items-start gap-[8px]"
        style={{ backgroundColor: isHostel ? "#E6F4F4" : "#fff8f0", borderWidth: 1, borderColor: accentColor }}
      >
        <Text style={{ fontSize: 14 }}>💸</Text>
        <Text className="flex-1 text-[12px]" style={{ color: accentColor }}>
          Choose when you receive payouts. Weekly and Monthly batching available
          on Standard and Premium plans.
        </Text>
      </View>
      <View className="gap-[8px] mb-[20px]">
        {PAYOUT_SCHEDULES.map((ps) => {
          const selected = values.payoutSchedule === ps.key;
          return (
            <TouchableOpacity
              key={ps.key}
              onPress={() => setFieldValue("payoutSchedule", ps.key)}
              className={`flex-row items-center gap-[12px] px-[16px] py-[13px] bg-white rounded-[12px] border ${
                selected ? "border-slate-800" : "border-slate-200"
              }`}
              style={selected ? { borderColor: accentColor } : undefined}
            >
              <Text style={{ fontSize: 18 }}>{ps.icon}</Text>
              <View className="flex-1">
                <Text className="text-slate-900 text-[14px] font-semibold">{ps.label}</Text>
                {ps.note !== "" && (
                  <Text className="text-slate-400 text-[11px] mt-[1px]">{ps.note}</Text>
                )}
              </View>
              <View
                className={`w-[22px] h-[22px] rounded-full border-[2px] items-center justify-center`}
                style={{ borderColor: selected ? accentColor : "#cbd5e1" }}
              >
                {selected && <View className="w-[11px] h-[11px] rounded-full" style={{ backgroundColor: accentColor }} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legal Agreement */}
      <SectionLabel label="Legal Agreement" />
      <View className="bg-white border border-slate-200 rounded-[14px] px-[16px] py-[14px] flex-row items-center gap-[12px] mb-[10px]">
        <View className="flex-1">
          <Text className="text-slate-800 font-bold text-[14px]">
            I accept the Platform Terms
          </Text>
          <Text className="text-slate-400 text-[12px] mt-[2px]">
            Including listing guidelines & commission rates
          </Text>
        </View>
        <Switch
          value={values.termsAccepted}
          onValueChange={(v) => setFieldValue("termsAccepted", v)}
          trackColor={{ false: "#e2e8f0", true: accentColor }}
          thumbColor="#ffffff"
        />
      </View>
      <View className="bg-white border border-slate-200 rounded-[14px] px-[16px] py-[14px] flex-row items-center gap-[12px] mb-[20px]">
        <View className="flex-1">
          <Text className="text-slate-800 font-bold text-[14px]">
            Commission acknowledgement
          </Text>
          <Text className="text-slate-400 text-[12px] mt-[2px]">
            I acknowledge the platform commission structure
          </Text>
        </View>
        <Switch
          value={values.commissionAcknowledged}
          onValueChange={(v) => setFieldValue("commissionAcknowledged", v)}
          trackColor={{ false: "#e2e8f0", true: accentColor }}
          thumbColor="#ffffff"
        />
      </View>

      <Text className="text-slate-400 text-[12px] leading-[18px] px-[2px]">
        This platform facilitates communication between guests and properties.
        All accommodation payments are made directly to the property. The
        platform is not responsible for financial transactions between parties.
      </Text>
    </ScrollView>
  );
}

function SectionLabel({ label, badge }: { label: string; badge?: string }) {
  return (
    <View className="flex-row items-center gap-[6px] mb-[10px]">
      <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">{label}</Text>
      {badge && (
        <View className="bg-amber-100 rounded-full px-[7px] py-[1px]">
          <Text className="text-amber-700 text-[9px] font-bold">{badge}</Text>
        </View>
      )}
    </View>
  );
}

function FieldLabel({ label, required, hint }: { label: string; required?: boolean; hint?: string }) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[6px]">
      <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">{label}</Text>
      {required && <Text className="text-red-500 text-[11px] font-bold">*</Text>}
      {hint && <Text className="text-slate-400 text-[11px]">{hint}</Text>}
    </View>
  );
}
