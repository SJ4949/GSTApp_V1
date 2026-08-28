import { Icon } from "@/components/ui/Icon";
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
import { CANCELLATION_POLICIES, NO_SHOW_OPTIONS } from "../constants";
import { useListingForm } from "../form/ListingFormik";
import type { CancellationPolicyKey } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

function getPreviewLines(
  policy: CancellationPolicyKey,
  noShow: string,
  C: StepColors,
): {
  icon: "check" | "x";
  color: string;
  text: string;
}[] {
  const lines: { icon: "check" | "x"; color: string; text: string }[] = [];

  if (policy === "flexible") {
    lines.push({
      icon: "check",
      color: C.green,
      text: "Cancel before Dec 14, 2:00 PM — Full refund",
    });
    lines.push({
      icon: "x",
      color: C.red,
      text: "Cancel after Dec 14 — No refund",
    });
  } else if (policy === "moderate") {
    lines.push({
      icon: "check",
      color: C.green,
      text: "Cancel 5+ days before — Full refund",
    });
    lines.push({
      icon: "check",
      color: C.amber,
      text: "Cancel within 5 days — 50% refund",
    });
    lines.push({ icon: "x", color: C.red, text: "No-show — No refund" });
  } else if (policy === "strict") {
    lines.push({
      icon: "check",
      color: C.amber,
      text: "Cancel 7+ days before — 50% refund",
    });
    lines.push({
      icon: "x",
      color: C.red,
      text: "Cancel within 7 days — No refund",
    });
  } else if (policy === "nonrefundable") {
    lines.push({
      icon: "x",
      color: C.red,
      text: "All cancellations — No refund",
    });
    lines.push({ icon: "x", color: C.red, text: "No-show — No refund" });
  } else {
    lines.push({ icon: "check", color: C.blue, text: "Custom terms apply" });
  }

  if (noShow !== "No charge") {
    lines.push({ icon: "x", color: C.red, text: `No-show — ${noShow}` });
  }

  return lines;
}

export default function StepCancellationPolicy() {
  const C = useStepColors();
  const { values, setFieldValue, handleChange, errors, touched } =
    useListingForm();
  const [showNoShow, setShowNoShow] = useState(false);

  const previewLines = getPreviewLines(
    values.cancellationPolicy,
    values.noShowCharge,
    C,
  );
  const selectedLabel =
    CANCELLATION_POLICIES.find((p) => p.key === values.cancellationPolicy)
      ?.label ?? "";

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Info banner */}
      <View className="flex-row items-start gap-[10px] bg-day-accent-dim dark:bg-night-accent-dim border border-day-accent dark:border-night-accent rounded-[12px] px-[14px] py-[12px] mb-[16px]">
        <Text style={{ fontSize: 16 }}>📋</Text>
        <Text className="flex-1 text-day-accent dark:text-night-accent text-[13px] leading-[19px]">
          <Text className="font-bold">
            Your policy directly impacts booking conversions.{" "}
          </Text>
          Flexible policies attract more bookings. Guests see this before
          paying.
        </Text>
      </View>

      {/* Policy selector */}
      <View className="gap-[10px] mb-[20px]">
        {CANCELLATION_POLICIES.map((policy) => {
          const selected = values.cancellationPolicy === policy.key;
          return (
            <TouchableOpacity
              key={policy.key}
              onPress={() => setFieldValue("cancellationPolicy", policy.key)}
              className={`bg-white rounded-[14px] border px-[16px] py-[14px] ${
                selected ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <View className="flex-row items-center gap-[10px] mb-[6px]">
                <View
                  className={`w-[22px] h-[22px] rounded-full border-[2px] items-center justify-center ${
                    selected ? "border-slate-800" : "border-slate-300"
                  }`}
                >
                  {selected && (
                    <View className="w-[11px] h-[11px] rounded-full bg-[#121A2E]" />
                  )}
                </View>

                <Text className="text-day-text dark:text-night-text font-bold text-[15px]">
                  {policy.label}
                </Text>

                <View
                  className="rounded-full px-[8px] py-[3px]"
                  style={{ backgroundColor: policy.badgeColor }}
                >
                  <Text
                    className="text-[11px] font-semibold"
                    style={{ color: policy.badgeTextColor }}
                  >
                    {policy.badge}
                  </Text>
                </View>
              </View>

              <Text className="text-day-muted dark:text-night-muted text-[13px] ml-[32px] leading-[18px]">
                {policy.desc}
              </Text>

              {selected && policy.key === "custom" && (
                <>
                  <TextInput
                    value={values.customPolicyText}
                    onChangeText={handleChange("customPolicyText")}
                    placeholder="Describe your cancellation terms, refund window and conditions..."
                    placeholderTextColor={C.faint}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    className="mt-[12px] ml-[32px] bg-day-ground dark:bg-night-ground border border-day-line dark:border-night-line rounded-[10px] px-[12px] py-[10px] text-day-text dark:text-night-text text-[13px]"
                    style={{ minHeight: 90 }}
                  />
                  {touched.customPolicyText && errors.customPolicyText && (
                    <Text className="text-day-bad dark:text-night-bad text-[12px] ml-[32px] mt-[4px]">
                      {errors.customPolicyText}
                    </Text>
                  )}
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* No-show Policy */}
      <SectionLabel label="No-Show Policy" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[20px]">
        <TouchableOpacity
          onPress={() => setShowNoShow(!showNoShow)}
          className="flex-row items-center justify-between px-[16px] py-[14px]"
        >
          <Text className="text-day-text dark:text-night-text text-[14px] font-medium">
            No-show charge
          </Text>
          <View className="flex-row items-center gap-[6px]">
            <Text className="text-day-muted dark:text-night-muted text-[14px]">
              {values.noShowCharge}
            </Text>
            <Feather name="chevron-right" size={15} color={C.faint} />
          </View>
        </TouchableOpacity>

        {showNoShow && (
          <View className="border-t border-day-line dark:border-night-line">
            {NO_SHOW_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => {
                  setFieldValue("noShowCharge", opt);
                  setShowNoShow(false);
                }}
                className="px-[16px] py-[12px] border-b border-day-line dark:border-night-line flex-row items-center justify-between"
              >
                <Text
                  className={`text-[14px] ${values.noShowCharge === opt ? "text-orange-500 font-semibold" : "text-slate-700"}`}
                >
                  {opt}
                </Text>
                {values.noShowCharge === opt && (
                  <Feather name="check" size={15} color={C.amber} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Modification Policy */}
      <SectionLabel label="Modification Policy" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[20px]">
        <ToggleRow
          label="Allow date changes"
          desc="Guest can modify dates once before check-in"
          value={values.allowDates}
          onChange={(v) => setFieldValue("allowDates", v)}
        />
        <ToggleRow
          label="Charge for modification"
          desc="₹500 admin fee on changes"
          value={values.chargeModification}
          onChange={(v) => setFieldValue("chargeModification", v)}
          bordered
          isLast
        />
      </View>

      {/* Guest Preview */}
      <SectionLabel label="Preview — Guest Will See" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] px-[16px] py-[14px] mb-[8px]">
        <Text className="text-day-text dark:text-night-text font-bold text-[14px] mb-[12px]">
          Cancellation Policy: {selectedLabel}
        </Text>
        <View className="gap-[8px]">
          {previewLines.map((line, i) => (
            <View key={i} className="flex-row items-start gap-[8px]">
              <Icon
                name={line.icon === "check" ? "done" : "close"}
                size={14}
                color={line.color}
                weight="fill"
              />
              <Text className="flex-1 text-day-muted dark:text-night-muted text-[13px] leading-[18px]">
                {line.text}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest mb-[10px]">
      {label}
    </Text>
  );
}

function ToggleRow({
  label,
  desc,
  value,
  onChange,
  bordered,
  isLast,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
  bordered?: boolean;
  isLast?: boolean;
}) {
  const C = useStepColors();
  return (
    <View
      className={`flex-row items-center px-[16px] py-[14px] gap-[12px] ${bordered ? "border-t border-slate-100" : ""}`}
    >
      <View className="flex-1">
        <Text className="text-day-text dark:text-night-text font-semibold text-[14px]">
          {label}
        </Text>
        <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: C.border, true: C.border }}
        thumbColor="#ffffff"
      />
    </View>
  );
}
