import { Icon, IconName } from "@/components/ui/Icon";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import { PLACEHOLDER_LISTING_ID } from "../../constants/listingId";
import { Clipboard, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import {
  DRIVER_TYPES,
  EXPERIENCE_OPTIONS,
  LANGUAGE_OPTIONS,
} from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";
import { useStepColors } from "@/theme/stepColors";

// ── Sub-components ─────────────────────────────────────────────────────────

function SectionLabel({ label, note }: { label: string; note?: string }) {
  const C = useStepColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
        marginTop: 14,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        gap: 6,
      }}
    >
      <Text
        style={{
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.7,
          textTransform: "uppercase",
          color: C.muted,
        }}
      >
        {label}
      </Text>
      {note ? (
        <Text style={{ fontSize: 9, color: C.faint }}>{note}</Text>
      ) : null}
    </View>
  );
}

function InfoAlert({ icon, text }: { icon: string; text: React.ReactNode }) {
  const C = useStepColors();
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 8,
        alignItems: "flex-start",
        backgroundColor: C.blueBg,
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
      }}
    >
      <Text style={{ fontSize: 14 }}>{icon}</Text>
      <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
        {text}
      </Text>
    </View>
  );
}

function ChipGroup({
  options,
  selected,
  onToggle,
  single,
}: {
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  single?: boolean;
}) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map((opt) => {
        const active = single ? selected[0] === opt : selected.includes(opt);
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onToggle(opt)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              borderWidth: 1,
              backgroundColor: active ? C.royalMid : C.surface,
              borderColor: active ? C.royalMid : C.border,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: active ? "#fff" : C.text,
                fontWeight: active ? "600" : "400",
              }}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────

export default function StepDriverTypeId() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useTaxiDriverForm();

  const DRIVER_ID = PLACEHOLDER_LISTING_ID.taxi;

  const toggleLanguage = (lang: string) => {
    const current = values.languages;
    setFieldValue(
      "languages",
      current.includes(lang)
        ? current.filter((l) => l !== lang)
        : [...current, lang],
    );
  };

  const toggleExperience = (exp: string) => {
    setFieldValue("experience", exp);
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      <UniqueIdBanner label="Your unique driver ID" id={DRIVER_ID} />

      {/* Info alert */}
      <InfoAlert
        icon="🪪"
        text={
          <>
            Your Driver ID{" "}
            <Text style={{ fontWeight: "700" }}>{DRIVER_ID}</Text> is permanent
            and unique. Passengers can search and book you directly by this ID.
            It appears on all booking confirmations and receipts.
          </>
        }
      />

      {/* Driver type cards */}
      {DRIVER_TYPES.map((type) => (
        <TypeCard
          key={type.label}
          icon={type.emoji as IconName}
          title={type.label}
          desc={type.desc}
          selected={values.driverType === type.label}
          onPress={() => setFieldValue("driverType", type.label)}
        />
      ))}
      {/* Experience */}
      <SectionLabel label="Years of driving experience" note="*" />
      <ChipGroup
        options={EXPERIENCE_OPTIONS}
        selected={values.experience ? [values.experience] : []}
        onToggle={toggleExperience}
        single
      />
      {touched.experience && errors.experience ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>
          {errors.experience as string}
        </Text>
      ) : null}

      {/* Languages */}
      <SectionLabel label="Languages spoken" note="*" />
      <ChipGroup
        options={LANGUAGE_OPTIONS}
        selected={values.languages}
        onToggle={toggleLanguage}
      />
      {touched.languages && errors.languages ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>
          {errors.languages as string}
        </Text>
      ) : null}
    </ScrollView>
  );
}
