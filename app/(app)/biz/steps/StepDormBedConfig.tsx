import { Icon } from "@/components/ui/Icon";
import { DataIcon } from "@/components/ui/DataIcon";
import { ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import {
  DORM_AGE_RESTRICTIONS,
  HOSTEL_BED_TYPES,
} from "../constants";
import { useListingForm } from "../form/ListingFormik";
import type { AccommodationUnit, BathroomType, DormGenderPolicy, LockerSize } from "../types";
import { useStepColors } from "@/theme/stepColors";

const TEAL = "#0E8FA4";
const TEAL_LIGHT = "#E6F4F4";

export default function StepDormBedConfig() {
  const C = useStepColors();
  const { values, setFieldValue } = useListingForm();

  // We edit the last unit that was added (or first dormitory)
  const unitIndex = values.accommodationUnits.findIndex(
    (u) => u.unitType === "dormitory" && !u.step5ADone,
  );
  const unit: AccommodationUnit | undefined = values.accommodationUnits[unitIndex];

  const updateUnit = (patch: Partial<AccommodationUnit>) => {
    if (unitIndex < 0) return;
    const updated = [...values.accommodationUnits];
    updated[unitIndex] = { ...updated[unitIndex], ...patch };
    setFieldValue("accommodationUnits", updated);
  };

  if (!unit) {
    return (
      <View className="flex-1 items-center justify-center px-[24px]">
        <Text style={{ fontSize: 40 }}>🛏️</Text>
        <Text className="text-day-text dark:text-night-text font-bold text-[18px] mt-[16px] text-center">
          No dormitory to configure
        </Text>
        <Text className="text-day-faint dark:text-night-faint text-[14px] mt-[8px] text-center">
          Go back to Step 5 and add a dormitory unit first.
        </Text>
      </View>
    );
  }

  const genderOptions: { key: DormGenderPolicy; emoji: string; label: string }[] = [
    { key: "mixed", emoji: "⚥", label: "Mixed" },
    { key: "female_only", emoji: "female", label: "Female-only" },
    { key: "male_only", emoji: "male", label: "Male-only" },
  ];

  const bathroomOptions: { key: BathroomType; emoji: string; label: string }[] = [
    { key: "ensuite", emoji: "shower", label: "Ensuite" },
    { key: "shared", emoji: "key", label: "Shared" },
    { key: "pod", emoji: "🛸", label: "Pod" },
  ];

  const lockerOptions: { key: LockerSize; emoji: string; label: string }[] = [
    { key: "small", emoji: "gloves", label: "Small" },
    { key: "laptop", emoji: "coworking", label: "Laptop" },
    { key: "large", emoji: "luggage", label: "Large" },
  ];

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Dorm identity banner */}
      <View
        className="rounded-[12px] px-[14px] py-[12px] mb-[18px]"
        style={{ backgroundColor: TEAL_LIGHT, borderWidth: 1, borderColor: TEAL }}
      >
        <Text className="font-bold text-[14px]" style={{ color: TEAL }}>
          🛏️ Configuring: {unit.unitName || "Unnamed Dorm"}
        </Text>
        <Text className="text-[12px] mt-[2px]" style={{ color: TEAL }}>
          Step 5A — Set bed count, gender policy & per-bed amenities
        </Text>
      </View>

      {/* Dorm Name */}
      <FieldLabel label="Dorm Name" required />
      <TextInput
        value={unit.unitName}
        onChangeText={(v) => updateUnit({ unitName: v })}
        placeholder='e.g. "Mountain View 6-Bed Mixed Dorm"'
        placeholderTextColor={C.faint}
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[16px]"
      />

      {/* Bed Count + Dorm Count */}
      <View className="flex-row gap-[10px] mb-[16px]">
        <View className="flex-1">
          <FieldLabel label="Beds per Dorm" required />
          <View className="flex-row items-center gap-[10px]">
            <TouchableOpacity
              onPress={() => updateUnit({ bedCount: Math.max(2, unit.bedCount - 1) })}
              className="w-[38px] h-[38px] bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-full items-center justify-center"
            >
              <Text className="text-day-text dark:text-night-text text-[18px]">−</Text>
            </TouchableOpacity>
            <Text className="text-day-text dark:text-night-text text-[20px] font-bold w-[32px] text-center">
              {unit.bedCount}
            </Text>
            <TouchableOpacity
              onPress={() => updateUnit({ bedCount: Math.min(20, unit.bedCount + 1) })}
              className="w-[38px] h-[38px] rounded-full items-center justify-center"
              style={{ backgroundColor: TEAL }}
            >
              <Text className="text-white text-[18px]">+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-1">
          <FieldLabel label="No. of Dorms" required />
          <View className="flex-row items-center gap-[10px]">
            <TouchableOpacity
              onPress={() => updateUnit({ dormCount: Math.max(1, unit.dormCount - 1) })}
              className="w-[38px] h-[38px] bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-full items-center justify-center"
            >
              <Text className="text-day-text dark:text-night-text text-[18px]">−</Text>
            </TouchableOpacity>
            <Text className="text-day-text dark:text-night-text text-[20px] font-bold w-[32px] text-center">
              {unit.dormCount}
            </Text>
            <TouchableOpacity
              onPress={() => updateUnit({ dormCount: Math.min(10, unit.dormCount + 1) })}
              className="w-[38px] h-[38px] rounded-full items-center justify-center"
              style={{ backgroundColor: TEAL }}
            >
              <Text className="text-white text-[18px]">+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Total beds summary */}
      <View
        className="rounded-[10px] px-[12px] py-[8px] mb-[16px] flex-row items-center gap-[8px]"
        style={{ backgroundColor: TEAL_LIGHT }}
      >
        <Icon name="done" size={15} color={C.green} weight="bold" />
        <Text className="text-[13px] font-semibold" style={{ color: TEAL }}>
          Total beds: {unit.dormCount * unit.bedCount} (
          {unit.dormCount} dorm{unit.dormCount !== 1 ? "s" : ""} × {unit.bedCount}{" "}
          beds)
        </Text>
      </View>

      {/* Gender Policy */}
      <FieldLabel label="Gender Policy" required />
      <View className="flex-row gap-[8px] mb-[16px]">
        {genderOptions.map((opt) => {
          const active = unit.genderPolicy === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => updateUnit({ genderPolicy: opt.key })}
              className="flex-1 rounded-[10px] py-[10px] items-center justify-center"
              style={{
                borderWidth: 1.5,
                borderColor: active ? TEAL : C.border,
                backgroundColor: active ? TEAL : C.surface,
              }}
            >
              <DataIcon glyph={opt.emoji} size={18} color={C.blue} />
              <Text
                className="text-[11px] font-bold mt-[4px]"
                style={{ color: active ? "#fff" : C.text }}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Price per bed */}
      <FieldLabel label="Price per Bed / Night" required />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px] mb-[16px]">
        <Text className="text-day-faint dark:text-night-faint mr-[6px] text-[15px]">₹</Text>
        <TextInput
          value={unit.pricePerBed}
          onChangeText={(v) => updateUnit({ pricePerBed: v })}
          placeholder="599"
          placeholderTextColor={C.faint}
          keyboardType="numeric"
          className="flex-1 text-day-text dark:text-night-text text-[16px] font-bold py-[13px]"
        />
        <Text className="text-day-faint dark:text-night-faint text-[13px]">/ bed / night</Text>
      </View>

      {/* Bed Type */}
      <FieldLabel label="Bed Type" required />
      <View className="flex-row flex-wrap gap-[8px] mb-[16px]">
        {HOSTEL_BED_TYPES.map((bt) => {
          const active = unit.bedType === bt;
          return (
            <TouchableOpacity
              key={bt}
              onPress={() => updateUnit({ bedType: bt })}
              className="px-[12px] py-[8px] rounded-full border"
              style={{
                backgroundColor: active ? TEAL : C.surface,
                borderColor: active ? TEAL : C.border,
              }}
            >
              <Text className="text-[13px] font-semibold" style={{ color: active ? "#fff" : C.text }}>
                {bt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Bathroom */}
      <FieldLabel label="Bathroom" required />
      <View className="flex-row gap-[8px] mb-[16px]">
        {bathroomOptions.map((opt) => {
          const active = unit.bathroomType === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => updateUnit({ bathroomType: opt.key })}
              className="flex-1 rounded-[10px] py-[10px] items-center justify-center"
              style={{
                borderWidth: 1.5,
                borderColor: active ? TEAL : C.border,
                backgroundColor: active ? TEAL : C.surface,
              }}
            >
              <DataIcon glyph={opt.emoji} size={18} color={C.blue} />
              <Text className="text-[11px] font-bold mt-[4px]" style={{ color: active ? "#fff" : C.text }}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {unit.bathroomType === "shared" && (
        <>
          <FieldLabel label="No. of shared bathrooms" />
          <TextInput
            value={unit.sharedBathroomCount}
            onChangeText={(v) => updateUnit({ sharedBathroomCount: v })}
            placeholder="2"
            placeholderTextColor={C.faint}
            keyboardType="numeric"
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[12px] text-day-text dark:text-night-text text-[15px] mb-[12px]"
          />
        </>
      )}

      {/* Per-bed Features */}
      <SectionLabel label="Per-bed Features" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[16px]">
        {[
          { key: "powerOutlet" as keyof AccommodationUnit, icon: "bolt", label: "Power outlet / USB at bunk" },
          { key: "privacyCurtain" as keyof AccommodationUnit, icon: "tv", label: "Privacy curtain" },
          { key: "readingLight" as keyof AccommodationUnit, icon: "file", label: "Individual reading light" },
          { key: "underBedStorage" as keyof AccommodationUnit, icon: "gloves", label: "Under-bed storage" },
        ].map((feat, i) => (
          <View key={feat.key}
            className={`flex-row items-center gap-[12px] px-[16px] py-[13px] ${i > 0 ? "border-t border-slate-100" : ""}`}
          >
            <DataIcon glyph={feat.icon} size={18} color={C.blue} />
            <Text className="flex-1 text-day-text dark:text-night-text text-[14px] font-semibold">{feat.label}</Text>
            <Switch
              value={unit[feat.key] as boolean}
              onValueChange={(v) => updateUnit({ [feat.key]: v })}
              trackColor={{ false: C.border, true: TEAL }}
              thumbColor="#ffffff"
            />
          </View>
        ))}
      </View>

      {/* Locker */}
      <SectionLabel label="Locker" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[16px]">
        <View className="flex-row items-center gap-[12px] px-[16px] py-[13px]">
          <Text style={{ fontSize: 18 }}>🔒</Text>
          <Text className="flex-1 text-day-text dark:text-night-text text-[14px] font-semibold">Individual locker</Text>
          <Switch
            value={unit.individualLocker}
            onValueChange={(v) => updateUnit({ individualLocker: v })}
            trackColor={{ false: C.border, true: TEAL }}
            thumbColor="#ffffff"
          />
        </View>
        {unit.individualLocker && (
          <View className="border-t border-day-line dark:border-night-line px-[16px] py-[12px]">
            <FieldLabel label="Locker size" />
            <View className="flex-row gap-[8px]">
              {lockerOptions.map((opt) => {
                const active = unit.lockerSize === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => updateUnit({ lockerSize: opt.key })}
                    className="flex-1 rounded-[10px] py-[10px] items-center justify-center"
                    style={{
                      borderWidth: 1.5,
                      borderColor: active ? TEAL : C.border,
                      backgroundColor: active ? TEAL_LIGHT : C.surface,
                    }}
                  >
                    <DataIcon glyph={opt.emoji} size={16} color={C.blue} />
                    <Text className="text-[11px] font-bold mt-[3px]" style={{ color: active ? TEAL : C.text }}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* Comfort Features */}
      <SectionLabel label="Comfort" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[16px]">
        {[
          { key: "hotWater" as keyof AccommodationUnit, icon: "shower", label: "Hot water" },
          { key: "acInDorm" as keyof AccommodationUnit, icon: "ac", label: "AC in dorm" },
          { key: "lightsOutPolicy" as keyof AccommodationUnit, icon: "bulb", label: "Lights-out policy" },
        ].map((feat, i) => (
          <View key={feat.key}
            className={`flex-row items-center gap-[12px] px-[16px] py-[13px] ${i > 0 ? "border-t border-slate-100" : ""}`}
          >
            <DataIcon glyph={feat.icon} size={18} color={C.blue} />
            <Text className="flex-1 text-day-text dark:text-night-text text-[14px] font-semibold">{feat.label}</Text>
            <Switch
              value={unit[feat.key] as boolean}
              onValueChange={(v) => updateUnit({ [feat.key]: v })}
              trackColor={{ false: C.border, true: TEAL }}
              thumbColor="#ffffff"
            />
          </View>
        ))}
      </View>

      {/* Age + Max Stay */}
      <SectionLabel label="Restrictions" />
      <View className="flex-row gap-[10px] mb-[20px]">
        <View className="flex-1">
          <FieldLabel label="Age Restriction" />
          <View className="gap-[6px]">
            {DORM_AGE_RESTRICTIONS.map((opt) => {
              const active = unit.ageRestriction === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => updateUnit({ ageRestriction: opt })}
                  className="px-[12px] py-[8px] rounded-[8px] border"
                  style={{
                    borderColor: active ? TEAL : C.border,
                    backgroundColor: active ? TEAL_LIGHT : C.surface,
                  }}
                >
                  <Text className="text-[13px] font-semibold" style={{ color: active ? TEAL : C.text }}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        <View className="flex-1">
          <FieldLabel label="Max stay (0 = no limit)" />
          <View className="flex-row items-center gap-[10px]">
            <TouchableOpacity
              onPress={() => updateUnit({ maxStayNights: String(Math.max(0, parseInt(unit.maxStayNights) - 1)) })}
              className="w-[38px] h-[38px] bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-full items-center justify-center"
            >
              <Text className="text-day-text dark:text-night-text text-[18px]">−</Text>
            </TouchableOpacity>
            <Text className="text-day-text dark:text-night-text text-[20px] font-bold w-[32px] text-center">
              {unit.maxStayNights}
            </Text>
            <TouchableOpacity
              onPress={() => updateUnit({ maxStayNights: String(parseInt(unit.maxStayNights) + 1) })}
              className="w-[38px] h-[38px] rounded-full items-center justify-center"
              style={{ backgroundColor: TEAL }}
            >
              <Text className="text-white text-[18px]">+</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-day-faint dark:text-night-faint text-[11px] mt-[6px]">nights max</Text>
        </View>
      </View>

      {/* Mark as done */}
      <TouchableOpacity
        onPress={() => updateUnit({ step5ADone: true })}
        className="rounded-[12px] py-[14px] items-center"
        style={{ backgroundColor: TEAL }}
      >
        <Text className="text-white font-bold text-[15px]">
          ✓ Save & Back to Unit List
        </Text>
      </TouchableOpacity>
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

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[6px]">
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">{label}</Text>
      {required && <Text className="text-day-bad dark:text-night-bad text-[11px] font-bold">*</Text>}
    </View>
  );
}
