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

function getPreviewLines(
  policy: CancellationPolicyKey,
  noShow: string,
): {
  icon: "check" | "x";
  color: string;
  text: string;
}[] {
  const lines: { icon: "check" | "x"; color: string; text: string }[] = [];

  if (policy === "flexible") {
    lines.push({
      icon: "check",
      color: "#16a34a",
      text: "Cancel before Dec 14, 2:00 PM — Full refund",
    });
    lines.push({
      icon: "x",
      color: "#dc2626",
      text: "Cancel after Dec 14 — No refund",
    });
  } else if (policy === "moderate") {
    lines.push({
      icon: "check",
      color: "#16a34a",
      text: "Cancel 5+ days before — Full refund",
    });
    lines.push({
      icon: "check",
      color: "#d97706",
      text: "Cancel within 5 days — 50% refund",
    });
    lines.push({ icon: "x", color: "#dc2626", text: "No-show — No refund" });
  } else if (policy === "strict") {
    lines.push({
      icon: "check",
      color: "#d97706",
      text: "Cancel 7+ days before — 50% refund",
    });
    lines.push({
      icon: "x",
      color: "#dc2626",
      text: "Cancel within 7 days — No refund",
    });
  } else if (policy === "nonrefundable") {
    lines.push({
      icon: "x",
      color: "#dc2626",
      text: "All cancellations — No refund",
    });
    lines.push({ icon: "x", color: "#dc2626", text: "No-show — No refund" });
  } else {
    lines.push({ icon: "check", color: "#2563eb", text: "Custom terms apply" });
  }

  if (noShow !== "No charge") {
    lines.push({ icon: "x", color: "#dc2626", text: `No-show — ${noShow}` });
  }

  return lines;
}

export default function StepCancellationPolicy() {
  const { values, setFieldValue, handleChange, errors, touched } =
    useListingForm();
  const [showNoShow, setShowNoShow] = useState(false);

  const previewLines = getPreviewLines(
    values.cancellationPolicy,
    values.noShowCharge,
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
      <View className="flex-row items-start gap-[10px] bg-blue-50 border border-blue-200 rounded-[12px] px-[14px] py-[12px] mb-[16px]">
        <Text style={{ fontSize: 16 }}>📋</Text>
        <Text className="flex-1 text-blue-700 text-[13px] leading-[19px]">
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
                    <View className="w-[11px] h-[11px] rounded-full bg-slate-800" />
                  )}
                </View>

                <Text className="text-slate-900 font-bold text-[15px]">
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

              <Text className="text-slate-500 text-[13px] ml-[32px] leading-[18px]">
                {policy.desc}
              </Text>

              {selected && policy.key === "custom" && (
                <>
                  <TextInput
                    value={values.customPolicyText}
                    onChangeText={handleChange("customPolicyText")}
                    placeholder="Describe your cancellation terms, refund window and conditions..."
                    placeholderTextColor="#94a3b8"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    className="mt-[12px] ml-[32px] bg-slate-50 border border-slate-200 rounded-[10px] px-[12px] py-[10px] text-slate-900 text-[13px]"
                    style={{ minHeight: 90 }}
                  />
                  {touched.customPolicyText && errors.customPolicyText && (
                    <Text className="text-red-500 text-[12px] ml-[32px] mt-[4px]">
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
      <View className="bg-white border border-slate-200 rounded-[14px] overflow-hidden mb-[20px]">
        <TouchableOpacity
          onPress={() => setShowNoShow(!showNoShow)}
          className="flex-row items-center justify-between px-[16px] py-[14px]"
        >
          <Text className="text-slate-700 text-[14px] font-medium">
            No-show charge
          </Text>
          <View className="flex-row items-center gap-[6px]">
            <Text className="text-slate-500 text-[14px]">
              {values.noShowCharge}
            </Text>
            <Feather name="chevron-right" size={15} color="#94a3b8" />
          </View>
        </TouchableOpacity>

        {showNoShow && (
          <View className="border-t border-slate-100">
            {NO_SHOW_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => {
                  setFieldValue("noShowCharge", opt);
                  setShowNoShow(false);
                }}
                className="px-[16px] py-[12px] border-b border-slate-100 flex-row items-center justify-between"
              >
                <Text
                  className={`text-[14px] ${values.noShowCharge === opt ? "text-orange-500 font-semibold" : "text-slate-700"}`}
                >
                  {opt}
                </Text>
                {values.noShowCharge === opt && (
                  <Feather name="check" size={15} color="#f97316" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Modification Policy */}
      <SectionLabel label="Modification Policy" />
      <View className="bg-white border border-slate-200 rounded-[14px] overflow-hidden mb-[20px]">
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
      <View className="bg-white border border-slate-200 rounded-[14px] px-[16px] py-[14px] mb-[8px]">
        <Text className="text-slate-800 font-bold text-[14px] mb-[12px]">
          Cancellation Policy: {selectedLabel}
        </Text>
        <View className="gap-[8px]">
          {previewLines.map((line, i) => (
            <View key={i} className="flex-row items-start gap-[8px]">
              <Text style={{ color: line.color, fontSize: 14, marginTop: 1 }}>
                {line.icon === "check" ? "✅" : "❌"}
              </Text>
              <Text className="flex-1 text-slate-600 text-[13px] leading-[18px]">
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
    <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-[10px]">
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
  return (
    <View
      className={`flex-row items-center px-[16px] py-[14px] gap-[12px] ${bordered ? "border-t border-slate-100" : ""}`}
    >
      <View className="flex-1">
        <Text className="text-slate-800 font-semibold text-[14px]">
          {label}
        </Text>
        <Text className="text-slate-400 text-[12px] mt-[2px]">{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#e2e8f0", true: "#e2e8f0" }}
        thumbColor="#ffffff"
      />
    </View>
  );
}
