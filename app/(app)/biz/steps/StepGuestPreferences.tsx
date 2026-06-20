import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BOOKING_RULES, ID_PROOFS, MIN_AGE_OPTIONS } from "../constants";
import { useListingForm } from "../form/ListingFormik";

export default function StepGuestPreferences() {
  const { values, setFieldValue, handleChange, errors, touched } =
    useListingForm();
  const [showMinAge, setShowMinAge] = useState(false);

  const toggleRule = (key: string) => {
    setFieldValue(`bookingRules.${key}`, !values.bookingRules[key]);
  };

  const toggleId = (label: string) => {
    const current = values.acceptedIds;
    const updated = current.includes(label)
      ? current.filter((id) => id !== label)
      : [...current, label];
    setFieldValue("acceptedIds", updated);
  };

  const petsEnabled = values.bookingRules["pets"];

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Who Can Book */}
      <SectionLabel label="Who Can Book?" />
      <View className="bg-white border border-slate-200 rounded-[16px] overflow-hidden mb-[20px]">
        {BOOKING_RULES.map((rule, index) => (
          <View
            key={rule.key}
            className={`flex-row items-center px-[16px] py-[14px] gap-[12px] ${
              index > 0 ? "border-t border-slate-100" : ""
            }`}
          >
            <Text style={{ fontSize: 20, width: 28 }}>{rule.emoji}</Text>
            <View className="flex-1">
              <Text className="text-slate-800 font-semibold text-[14px]">
                {rule.label}
              </Text>
              <Text className="text-slate-400 text-[12px] mt-[2px]">
                {rule.desc}
              </Text>
            </View>
            <Switch
              value={values.bookingRules[rule.key]}
              onValueChange={() => toggleRule(rule.key)}
              trackColor={{ false: "#e2e8f0", true: "#e2e8f0" }}
              thumbColor="#ffffff"
            />
          </View>
        ))}
      </View>

      {/* Minimum Guest Age */}
      <SectionLabel label="Minimum Guest Age" required />
      <TouchableOpacity
        onPress={() => setShowMinAge(!showMinAge)}
        className="bg-white border border-slate-200 rounded-[12px] px-[16px] py-[14px] flex-row items-center justify-between mb-[4px]"
      >
        <Text className="text-slate-900 text-[15px]">{values.minAge}</Text>
        <Feather name="chevron-right" size={15} color="#94a3b8" />
      </TouchableOpacity>
      {showMinAge && (
        <View className="bg-white border border-slate-200 rounded-[12px] overflow-hidden mb-[4px]">
          {MIN_AGE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() => {
                setFieldValue("minAge", opt);
                setShowMinAge(false);
              }}
              className="px-[16px] py-[12px] border-b border-slate-100 flex-row items-center justify-between"
            >
              <Text
                className={`text-[14px] ${values.minAge === opt ? "text-orange-500 font-semibold" : "text-slate-700"}`}
              >
                {opt}
              </Text>
              {values.minAge === opt && (
                <Feather name="check" size={15} color="#f97316" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
      <View className="mb-[20px]" />

      {/* Pet Rules */}
      {petsEnabled && (
        <>
          <SectionLabel label="Pet Rules" hint="(if pets allowed)" />
          <TextInput
            value={values.petRules}
            onChangeText={handleChange("petRules")}
            placeholder="e.g. Cats & small dogs only, no kennels..."
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={2}
            textAlignVertical="top"
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[14px] mb-[20px]"
            style={{ minHeight: 70 }}
          />
        </>
      )}

      {/* Accepted ID Proofs */}
      <SectionLabel label="Accepted ID Proofs" required />

      <View className="flex-row items-start gap-[10px] bg-red-50 border border-red-200 rounded-[12px] px-[14px] py-[12px] mb-[14px]">
        <Text style={{ fontSize: 16 }}>📍</Text>
        <Text className="flex-1 text-red-700 text-[13px] leading-[18px]">
          IDs shown here reflect your country (India). These vary by region &
          will be auto-adjusted when listing in other countries.
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-[8px] mb-[8px]">
        {ID_PROOFS.map((id) => {
          const selected = values.acceptedIds.includes(id.label);
          return (
            <TouchableOpacity
              key={id.label}
              onPress={() => toggleId(id.label)}
              className={`flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border ${
                selected
                  ? "bg-slate-800 border-slate-800"
                  : "bg-white border-slate-300"
              }`}
            >
              <Text style={{ fontSize: 14 }}>{id.emoji}</Text>
              <Text
                className={`text-[13px] font-semibold ${selected ? "text-white" : "text-slate-600"}`}
              >
                {id.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View className="flex-row items-start gap-[6px] mb-[20px]">
        {values.acceptedIds.length < 2 ? (
          <Feather
            name="alert-circle"
            size={14}
            color="#ef4444"
            style={{ marginTop: 1 }}
          />
        ) : (
          <Feather
            name="check-circle"
            size={14}
            color="#16a34a"
            style={{ marginTop: 1 }}
          />
        )}
        <Text
          className={`text-[12px] flex-1 ${values.acceptedIds.length < 2 ? "text-red-500" : "text-slate-400"}`}
        >
          {values.acceptedIds.length < 2
            ? `Select at least ${2 - values.acceptedIds.length} more ID${2 - values.acceptedIds.length > 1 ? "s" : ""}. Original ID must be presented at check-in.`
            : "Original ID must be presented at check-in."}
        </Text>
      </View>
      {touched.acceptedIds && errors.acceptedIds && (
        <Text className="text-red-500 text-[12px] mb-[12px]">
          {String(errors.acceptedIds)}
        </Text>
      )}

      {/* Special Guest Notes */}
      <SectionLabel label="Special Guest Notes" />
      <TextInput
        value={values.specialNotes}
        onChangeText={handleChange("specialNotes")}
        placeholder="Any additional rules or notes for guests (shown on listing page)..."
        placeholderTextColor="#94a3b8"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[14px]"
        style={{ minHeight: 100 }}
      />
    </ScrollView>
  );
}

function SectionLabel({
  label,
  required,
  hint,
}: {
  label: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[10px]">
      <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">
        {label}
      </Text>
      {required && (
        <Text className="text-red-500 text-[11px] font-bold">*</Text>
      )}
      {hint && <Text className="text-slate-400 text-[11px]">{hint}</Text>}
    </View>
  );
}
