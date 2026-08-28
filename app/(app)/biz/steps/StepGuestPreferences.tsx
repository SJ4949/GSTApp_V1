import { DataIcon } from "@/components/ui/DataIcon";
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
import { useStepColors } from "@/theme/stepColors";

export default function StepGuestPreferences() {
  const C = useStepColors();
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
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[16px] overflow-hidden mb-[20px]">
        {BOOKING_RULES.map((rule, index) => (
          <View
            key={rule.key}
            className={`flex-row items-center px-[16px] py-[14px] gap-[12px] ${
              index > 0 ? "border-t border-slate-100" : ""
            }`}
          >
            <DataIcon glyph={rule.emoji} size={20} color={C.blue} />
            <View className="flex-1">
              <Text className="text-day-text dark:text-night-text font-semibold text-[14px]">
                {rule.label}
              </Text>
              <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">
                {rule.desc}
              </Text>
            </View>
            <Switch
              value={values.bookingRules[rule.key]}
              onValueChange={() => toggleRule(rule.key)}
              trackColor={{ false: C.border, true: C.border }}
              thumbColor="#ffffff"
            />
          </View>
        ))}
      </View>

      {/* Minimum Guest Age */}
      <SectionLabel label="Minimum Guest Age" required />
      <TouchableOpacity
        onPress={() => setShowMinAge(!showMinAge)}
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[16px] py-[14px] flex-row items-center justify-between mb-[4px]"
      >
        <Text className="text-day-text dark:text-night-text text-[15px]">{values.minAge}</Text>
        <Feather name="chevron-right" size={15} color={C.faint} />
      </TouchableOpacity>
      {showMinAge && (
        <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] overflow-hidden mb-[4px]">
          {MIN_AGE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() => {
                setFieldValue("minAge", opt);
                setShowMinAge(false);
              }}
              className="px-[16px] py-[12px] border-b border-day-line dark:border-night-line flex-row items-center justify-between"
            >
              <Text
                className={`text-[14px] ${values.minAge === opt ? "text-orange-500 font-semibold" : "text-slate-700"}`}
              >
                {opt}
              </Text>
              {values.minAge === opt && (
                <Feather name="check" size={15} color={C.amber} />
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
            placeholderTextColor={C.faint}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[14px] mb-[20px]"
            style={{ minHeight: 70 }}
          />
        </>
      )}

      {/* Accepted ID Proofs */}
      <SectionLabel label="Accepted ID Proofs" required />

      <View className="flex-row items-start gap-[10px] bg-day-bad-dim dark:bg-night-bad-dim border border-day-bad dark:border-night-bad rounded-[12px] px-[14px] py-[12px] mb-[14px]">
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
              <DataIcon glyph={id.emoji} size={14} color={C.blue} />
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
            color={C.red}
            style={{ marginTop: 1 }}
          />
        ) : (
          <Feather
            name="check-circle"
            size={14}
            color={C.green}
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
        <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[12px]">
          {String(errors.acceptedIds)}
        </Text>
      )}

      {/* Special Guest Notes */}
      <SectionLabel label="Special Guest Notes" />
      <TextInput
        value={values.specialNotes}
        onChangeText={handleChange("specialNotes")}
        placeholder="Any additional rules or notes for guests (shown on listing page)..."
        placeholderTextColor={C.faint}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[14px]"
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
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">
        {label}
      </Text>
      {required && (
        <Text className="text-day-bad dark:text-night-bad text-[11px] font-bold">*</Text>
      )}
      {hint && <Text className="text-day-faint dark:text-night-faint text-[11px]">{hint}</Text>}
    </View>
  );
}
