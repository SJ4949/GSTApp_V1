import { DataIcon } from "@/components/ui/DataIcon";
import { ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import {
  HOSTEL_ACCESS_OPTIONS,
  HOSTEL_ALCOHOL_POLICY,
  HOSTEL_CHECKIN_FLEX,
  HOSTEL_CURFEW_OPTIONS,
  HOSTEL_KITCHEN_HOURS,
  HOSTEL_LOCKER_POLICY,
  HOSTEL_LUGGAGE_STORAGE,
  HOSTEL_QUIET_HOURS,
  HOSTEL_SMOKING_POLICY,
  HOSTEL_VISITOR_POLICY,
  MIN_AGE_OPTIONS,
} from "../constants";
import { useListingForm } from "../form/ListingFormik";
import { useStepColors } from "@/theme/stepColors";

const TEAL = "#0E8FA4";
const TEAL_LIGHT = "#E6F4F4";

type PolicySection = {
  field: keyof import("../types").ListingFormValues;
  icon: string;
  label: string;
  options: string[];
};

const POLICY_SECTIONS: PolicySection[] = [
  {
    field: "curfewPolicy",
    icon: "key",
    label: "Curfew",
    options: HOSTEL_CURFEW_OPTIONS,
  },
  {
    field: "afterHoursAccess",
    icon: "key",
    label: "After-hours access",
    options: HOSTEL_ACCESS_OPTIONS,
  },
  {
    field: "quietHours",
    icon: "🤫",
    label: "Quiet hours",
    options: HOSTEL_QUIET_HOURS,
  },
  {
    field: "kitchenHours",
    icon: "restaurant",
    label: "Kitchen hours",
    options: HOSTEL_KITCHEN_HOURS,
  },
  {
    field: "smokingPolicy",
    icon: "smoking",
    label: "Smoking policy",
    options: HOSTEL_SMOKING_POLICY,
  },
  {
    field: "alcoholPolicy",
    icon: "bar",
    label: "Alcohol policy",
    options: HOSTEL_ALCOHOL_POLICY,
  },
  {
    field: "visitorPolicy",
    icon: "users",
    label: "Visitor policy",
    options: HOSTEL_VISITOR_POLICY,
  },
  {
    field: "lockerPolicy",
    icon: "security",
    label: "Locker policy",
    options: HOSTEL_LOCKER_POLICY,
  },
  {
    field: "luggageStorage",
    icon: "luggage",
    label: "Luggage storage",
    options: HOSTEL_LUGGAGE_STORAGE,
  },
  {
    field: "checkInFlexibility",
    icon: "clock",
    label: "Check-in flexibility",
    options: HOSTEL_CHECKIN_FLEX,
  },
];

export default function StepHostelPolicies() {
  const C = useStepColors();
  const { values, setFieldValue, handleChange } = useListingForm();

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header alert */}
      <View
        className="flex-row items-start gap-[10px] rounded-[12px] px-[14px] py-[12px] mb-[20px]"
        style={{ backgroundColor: TEAL_LIGHT, borderWidth: 1, borderColor: TEAL }}
      >
        <Text style={{ fontSize: 16 }}>📋</Text>
        <Text className="flex-1 text-[13px] leading-[19px]" style={{ color: TEAL }}>
          <Text className="font-bold">Hostel house rules</Text> are prominently
          shown to guests before booking. Clear policies reduce disputes & bad
          reviews.
        </Text>
      </View>

      {/* Party hostel banner */}
      <View
        className="rounded-[14px] px-[16px] py-[14px] flex-row items-center gap-[12px] mb-[20px]"
        style={{
          backgroundColor: values.isPartyHostel ? "#FFF0F0" : C.surface,
          borderWidth: 1.5,
          borderColor: values.isPartyHostel ? "#E11D48" : C.border,
        }}
      >
        <Text style={{ fontSize: 22 }}>🎉</Text>
        <View className="flex-1">
          <Text className="text-day-text dark:text-night-text font-bold text-[14px]">Party Hostel</Text>
          <Text className="text-day-muted dark:text-night-muted text-[12px] mt-[2px]">
            Social events, late nights & bar on-site. Shows a special badge.
          </Text>
        </View>
        <Switch
          value={values.isPartyHostel}
          onValueChange={(v) => { setFieldValue("isPartyHostel", v); }}
          trackColor={{ false: C.border, true: C.red }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Policy sections */}
      {POLICY_SECTIONS.map((section) => {
        const currentVal = values[section.field] as string;
        return (
          <View key={section.field} className="mb-[18px]">
            <View className="flex-row items-center gap-[6px] mb-[8px]">
              <DataIcon glyph={section.icon} size={16} color={C.blue} />
              <Text className="text-day-text dark:text-night-text font-bold text-[13px]">{section.label}</Text>
            </View>
            <View className="flex-row flex-wrap gap-[8px]">
              {section.options.map((opt) => {
                const active = currentVal === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => setFieldValue(section.field, opt)}
                    className="px-[12px] py-[8px] rounded-full border"
                    style={{
                      backgroundColor: active ? TEAL : C.surface,
                      borderColor: active ? TEAL : C.border,
                    }}
                  >
                    <Text
                      className="text-[13px] font-semibold"
                      style={{ color: active ? "#fff" : C.text }}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );
      })}

      {/* Minimum Age */}
      <View className="mb-[18px]">
        <View className="flex-row items-center gap-[6px] mb-[8px]">
          <Text style={{ fontSize: 16 }}>👤</Text>
          <Text className="text-day-text dark:text-night-text font-bold text-[13px]">Minimum Dorm Guest Age</Text>
        </View>
        <View className="flex-row flex-wrap gap-[8px]">
          {MIN_AGE_OPTIONS.map((opt) => {
            const active = values.minDormAge === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => setFieldValue("minDormAge", opt)}
                className="px-[12px] py-[8px] rounded-full border"
                style={{
                  backgroundColor: active ? TEAL : C.surface,
                  borderColor: active ? TEAL : C.border,
                }}
              >
                <Text className="text-[13px] font-semibold" style={{ color: active ? "#fff" : C.text }}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Custom House Rules */}
      <View className="flex-row items-center gap-[6px] mb-[8px]">
        <Text style={{ fontSize: 16 }}>✍️</Text>
        <Text className="text-day-text dark:text-night-text font-bold text-[13px]">Additional House Rules</Text>
        <Text className="text-day-faint dark:text-night-faint text-[12px]">(optional)</Text>
      </View>
      <TextInput
        value={values.customHouseRules}
        onChangeText={handleChange("customHouseRules")}
        placeholder={
          "e.g. Shoes must be removed at entrance. No food in dorms. Towel hire ₹50..."
        }
        placeholderTextColor={C.faint}
        multiline
        numberOfLines={5}
        textAlignVertical="top"
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[14px]"
        style={{ minHeight: 110 }}
      />

      {/* Summary preview */}
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest mt-[24px] mb-[10px]">
        Rules Preview — Guest Will See
      </Text>
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] px-[16px] py-[14px] gap-[8px]">
        {POLICY_SECTIONS.map((section) => {
          const val = values[section.field] as string;
          if (!val) return null;
          return (
            <View key={section.field} className="flex-row items-center gap-[10px]">
              <DataIcon glyph={section.icon} size={15} color={C.blue} />
              <Text className="text-day-muted dark:text-night-muted text-[12px] w-[110px]">{section.label}</Text>
              <Text className="flex-1 text-day-text dark:text-night-text text-[13px] font-semibold">{val}</Text>
            </View>
          );
        })}
        {values.isPartyHostel && (
          <View className="flex-row items-center gap-[10px]">
            <Text style={{ fontSize: 15 }}>🎉</Text>
            <Text className="text-day-muted dark:text-night-muted text-[12px] w-[110px]">Party hostel</Text>
            <Text className="flex-1 text-day-bad dark:text-night-bad text-[13px] font-bold">Active badge</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
