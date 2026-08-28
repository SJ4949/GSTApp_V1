import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useListingForm } from "../form/ListingFormik";
import type { AccommodationUnit } from "../types";
import { useStepColors } from "@/theme/stepColors";

const TEAL = "#0E8FA4";
const TEAL_LIGHT = "#E6F4F4";
const TEAL_MID = "#B2D8D8";

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const DEFAULT_DORM: AccommodationUnit = {
  id: "",
  unitType: "dormitory",
  unitName: "",
  genderPolicy: "mixed",
  bedCount: 6,
  dormCount: 1,
  pricePerBed: "",
  bedType: "🛏 Bunk 2-tier",
  bathroomType: "shared",
  sharedBathroomCount: "2",
  powerOutlet: true,
  privacyCurtain: false,
  readingLight: false,
  underBedStorage: true,
  individualLocker: true,
  lockerSize: "laptop",
  hotWater: true,
  acInDorm: false,
  lightsOutPolicy: false,
  ageRestriction: "No restriction",
  maxStayNights: "0",
  perBedAmenities: [],
  step5ADone: false,
};

export default function StepAccommodationUnits() {
  const C = useStepColors();
  const { values, setFieldValue } = useListingForm();
  const [selectedType, setSelectedType] = useState<"dormitory" | "private">("dormitory");
  const units = values.accommodationUnits ?? [];

  const addUnit = () => {
    const newUnit: AccommodationUnit = {
      ...DEFAULT_DORM,
      id: genId(),
      unitType: selectedType,
      unitName:
        selectedType === "dormitory"
          ? `${DEFAULT_DORM.bedCount}-Bed ${DEFAULT_DORM.genderPolicy === "mixed" ? "Mixed" : "Female-Only"} Dorm`
          : "Private Ensuite Room",
    };
    setFieldValue("accommodationUnits", [...units, newUnit]);
  };

  const removeUnit = (id: string) => {
    setFieldValue(
      "accommodationUnits",
      units.filter((u) => u.id !== id),
    );
  };

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Info alert */}
      <View
        className="flex-row items-start gap-[10px] rounded-[12px] px-[14px] py-[12px] mb-[18px]"
        style={{ backgroundColor: TEAL_LIGHT, borderWidth: 1, borderColor: TEAL }}
      >
        <Text style={{ fontSize: 16 }}>🛏️</Text>
        <Text className="flex-1 text-[13px] leading-[19px]" style={{ color: TEAL }}>
          Adding a <Text className="font-bold">Dormitory</Text> takes you to
          Step 5A to configure individual beds, gender policy & per-bed
          amenities. <Text className="font-bold">Private Room</Text> skips 5A
          and returns here directly.
        </Text>
      </View>

      {/* Unit type selector */}
      <SectionLabel label="Unit Type" required />
      <View className="flex-row gap-[10px] mb-[16px]">
        <TouchableOpacity
          onPress={() => setSelectedType("dormitory")}
          className="flex-1 rounded-[12px] items-center justify-center py-[16px]"
          style={{
            borderWidth: 1.5,
            borderColor: selectedType === "dormitory" ? TEAL : C.border,
            backgroundColor: selectedType === "dormitory" ? TEAL_LIGHT : C.surface,
          }}
        >
          <Text style={{ fontSize: 24, marginBottom: 6 }}>🛏️</Text>
          <Text
            className="text-[12px] font-bold"
            style={{ color: selectedType === "dormitory" ? TEAL : C.text }}
          >
            Dormitory
          </Text>
          <Text className="text-[10px] text-day-faint dark:text-night-faint mt-[2px] text-center">
            Per bed / night{"\n"}Triggers Step 5A
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSelectedType("private")}
          className="flex-1 rounded-[12px] items-center justify-center py-[16px]"
          style={{
            borderWidth: 1.5,
            borderColor: selectedType === "private" ? TEAL : C.border,
            backgroundColor: selectedType === "private" ? TEAL_LIGHT : C.surface,
          }}
        >
          <Text style={{ fontSize: 24, marginBottom: 6 }}>🚪</Text>
          <Text
            className="text-[12px] font-bold"
            style={{ color: selectedType === "private" ? TEAL : C.text }}
          >
            Private Room
          </Text>
          <Text className="text-[10px] text-day-faint dark:text-night-faint mt-[2px] text-center">
            Per room / night{"\n"}Skips 5A
          </Text>
        </TouchableOpacity>
      </View>

      {/* Existing units */}
      {units.length > 0 && (
        <>
          <SectionLabel label={`Units Added (${units.length})`} />
          {units.map((unit) => (
            <UnitCard
              key={unit.id}
              unit={unit}
              onRemove={() => removeUnit(unit.id)}
              onEditBeds={() => {
                // navigate to StepDormBedConfig — handled by wizard root
              }}
            />
          ))}
        </>
      )}

      {/* Add unit button */}
      <TouchableOpacity
        onPress={addUnit}
        className="rounded-[12px] py-[14px] items-center justify-center mt-[4px]"
        style={{ borderWidth: 1.5, borderColor: TEAL, borderStyle: "dashed" }}
      >
        <Text className="text-[14px] font-bold" style={{ color: TEAL }}>
          + Add {selectedType === "dormitory" ? "Dormitory" : "Private Room"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function UnitCard({
  unit,
  onRemove,
  onEditBeds,
}: {
  unit: AccommodationUnit;
  onRemove: () => void;
  onEditBeds: () => void;
}) {
  const C = useStepColors();
  const isDorm = unit.unitType === "dormitory";

  const genderBadge =
    unit.genderPolicy === "mixed"
      ? { text: "⚥ Mixed", bg: "#E0E7FF", fg: "#3730a3" }
      : unit.genderPolicy === "female_only"
        ? { text: "♀ Female-only", bg: "#FCE7F3", fg: "#9d174d" }
        : { text: "♂ Male-only", bg: "#DBEAFE", fg: "#1e40af" };

  return (
    <View
      className="rounded-[14px] overflow-hidden mb-[12px]"
      style={{ borderWidth: 1, borderColor: C.border }}
    >
      {/* Header */}
      <View
        className="px-[14px] py-[12px] flex-row items-center justify-between"
        style={{ backgroundColor: isDorm ? TEAL_MID : "#D8E8D0" }}
      >
        <View>
          <Text className="text-day-text dark:text-night-text font-bold text-[14px]">{unit.unitName || (isDorm ? "Dormitory" : "Private Room")}</Text>
          <Text className="text-day-muted dark:text-night-muted text-[11px] mt-[2px]">
            {isDorm
              ? `${unit.dormCount} dorm${unit.dormCount !== 1 ? "s" : ""} × ${unit.bedCount} beds = ${unit.dormCount * unit.bedCount} beds`
              : "Private room"}
          </Text>
        </View>
        <View className="flex-row items-center gap-[6px]">
          {isDorm && (
            <View
              className="rounded-full px-[8px] py-[3px]"
              style={{ backgroundColor: genderBadge.bg }}
            >
              <Text className="text-[10px] font-bold" style={{ color: genderBadge.fg }}>
                {genderBadge.text}
              </Text>
            </View>
          )}
          {!isDorm && (
            <View className="bg-day-accent-dim dark:bg-night-accent-dim rounded-full px-[8px] py-[3px]">
              <Text className="text-day-accent dark:text-night-accent text-[10px] font-bold">🚪 Private</Text>
            </View>
          )}
          {unit.step5ADone && (
            <View className="bg-day-ok-dim dark:bg-night-ok-dim rounded-full px-[8px] py-[3px]">
              <Text className="text-day-ok dark:text-night-ok text-[10px] font-bold">✓ 5A Done</Text>
            </View>
          )}
        </View>
      </View>

      {/* Stats */}
      <View className="px-[14px] py-[10px] bg-day-surface dark:bg-night-surface">
        <View className="flex-row gap-[8px] mb-[10px]">
          {[
            { label: "Price", value: unit.pricePerBed ? `₹${unit.pricePerBed}/${isDorm ? "bed" : "rm"}` : "—" },
            { label: "Bed type", value: unit.bedType || "—" },
            { label: "Bathroom", value: unit.bathroomType === "ensuite" ? "Ensuite" : unit.bathroomType === "shared" ? "Shared" : "Pod" },
          ].map((stat) => (
            <View key={stat.label} className="flex-1 items-center bg-day-ground dark:bg-night-ground rounded-[8px] py-[8px]">
              <Text className="text-day-faint dark:text-night-faint text-[10px] font-bold uppercase tracking-wide">{stat.label}</Text>
              <Text className="text-day-text dark:text-night-text text-[12px] font-semibold mt-[2px]">{stat.value}</Text>
            </View>
          ))}
        </View>

        {/* Amenity badges */}
        <View className="flex-row flex-wrap gap-[5px] mb-[10px]">
          {unit.powerOutlet && <AmenityBadge label="🔌 Power outlet" />}
          {unit.individualLocker && <AmenityBadge label="🔒 Locker" />}
          {unit.privacyCurtain && <AmenityBadge label="🪟 Curtain" />}
          {unit.readingLight && <AmenityBadge label="📖 Reading light" />}
        </View>

        {/* Actions */}
        <View className="flex-row gap-[8px]">
          <TouchableOpacity
            className="flex-1 border border-day-line dark:border-night-line rounded-[8px] py-[8px] items-center"
          >
            <Text className="text-day-muted dark:text-night-muted text-[12px] font-semibold">✏️ Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 border border-day-line dark:border-night-line rounded-[8px] py-[8px] items-center"
          >
            <Text className="text-day-muted dark:text-night-muted text-[12px] font-semibold">📋 Clone</Text>
          </TouchableOpacity>
          {isDorm && (
            <TouchableOpacity
              onPress={onEditBeds}
              className="flex-1 rounded-[8px] py-[8px] items-center"
              style={{ backgroundColor: TEAL }}
            >
              <Text className="text-white text-[12px] font-semibold">Edit Beds →</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={onRemove}
            className="border border-day-bad dark:border-night-bad rounded-[8px] px-[12px] py-[8px] items-center"
          >
            <Icon name="close" size={13} color={C.muted} weight="bold" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function AmenityBadge({ label }: { label: string }) {
  return (
    <View className="bg-day-glass dark:bg-night-glass rounded-full px-[8px] py-[3px]">
      <Text className="text-day-muted dark:text-night-muted text-[10px]">{label}</Text>
    </View>
  );
}

function SectionLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[10px]">
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">{label}</Text>
      {required && <Text className="text-day-bad dark:text-night-bad text-[11px] font-bold">*</Text>}
    </View>
  );
}
