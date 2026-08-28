import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  BEST_SEASONS,
  BACKUP_GUIDE_OPTIONS,
  DIFFICULTY_LEVELS,
  DURATION_OPTIONS,
  FITNESS_LEVELS,
  GROUP_SIZE_OPTIONS,
  INDIAN_STATES,
  MIN_AGE_OPTIONS,
} from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";
import type { DifficultyLevel } from "../types";
import { useStepColors } from "@/theme/stepColors";

function SectionLabel({ label }: { label: string }) {
  const C = useStepColors();
  return (
    <Text
      style={{
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 0.7,
        textTransform: "uppercase",
        color: C.muted,
        marginTop: 16,
        marginBottom: 8,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
      }}
    >
      {label}
    </Text>
  );
}

function FieldLabel({
  label,
  required,
  note,
}: {
  label: string;
  required?: boolean;
  note?: string;
}) {
  const C = useStepColors();
  return (
    <Text
      style={{
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 0.6,
        textTransform: "uppercase",
        color: C.muted,
        marginBottom: 5,
      }}
    >
      {label}{" "}
      {required && <Text style={{ color: C.amber }}>*</Text>}
      {note && (
        <Text style={{ fontSize: 9, color: C.faint, fontWeight: "400" }}>
          {note}
        </Text>
      )}
    </Text>
  );
}

function StyledInput({
  value,
  onChange,
  placeholder,
  multiline,
  numberOfLines,
  keyboardType,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: "default" | "numeric";
}) {
  const C = useStepColors();
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={C.faint}
      multiline={multiline}
      numberOfLines={numberOfLines}
      textAlignVertical={multiline ? "top" : "center"}
      keyboardType={keyboardType}
      style={{
        backgroundColor: C.surface,
        borderWidth: 1.5,
        borderColor: C.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 12,
        color: C.text,
        minHeight: multiline ? (numberOfLines ?? 3) * 22 : 40,
        marginBottom: 12,
      }}
    />
  );
}

function PickerRow({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
}) {
  const C = useStepColors();
  const [open, setOpen] = useState(false);
  return (
    <View>
      <TouchableOpacity
        onPress={() => setOpen(!open)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: C.surface,
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          marginBottom: open ? 0 : 12,
          minHeight: 40,
        }}
      >
        <Text style={{ fontSize: 12, color: value ? C.text : C.faint }}>
          {value || label}
        </Text>
        <Text style={{ color: C.faint, fontSize: 12 }}>›</Text>
      </TouchableOpacity>
      {open && (
        <View
          style={{
            backgroundColor: C.surface,
            borderWidth: 1.5,
            borderTopWidth: 0,
            borderColor: C.border,
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
            marginBottom: 12,
            maxHeight: 180,
            overflow: "hidden",
          }}
        >
          <ScrollView nestedScrollEnabled>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => {
                  onSelect(opt);
                  setOpen(false);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: C.cream2,
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    color: value === opt ? C.forestMid : C.text,
                    fontWeight: value === opt ? "600" : "400",
                  }}
                >
                  {opt}
                </Text>
                {value === opt && (
                  <Icon name="check" size={13} color={C.forestMid} weight="bold" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

export default function StepTrekDetails() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();

  const toggleSeason = (season: string) => {
    const current = values.bestSeasons;
    setFieldValue(
      "bestSeasons",
      current.includes(season)
        ? current.filter((s) => s !== season)
        : [...current, season],
    );
  };

  const diff = DIFFICULTY_LEVELS.find((d) => d.label === values.difficulty);

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Info alert */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 14 }}>🏔️</Text>
        <Text
          style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}
        >
          Trek names like{" "}
          <Text style={{ fontWeight: "700" }}>"Hampta Pass"</Text> or{" "}
          <Text style={{ fontWeight: "700" }}>"Kedarkantha"</Text> auto-populate
          known details — distance, altitude, best season. You can customise
          everything.
        </Text>
      </View>

      {/* Trek name */}
      <FieldLabel label="Trek name" required />
      <StyledInput
        value={values.trekName}
        onChange={(v) => setFieldValue("trekName", v)}
        placeholder="e.g. Hampta Pass Trek"
      />
      {touched.trekName && errors.trekName ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.trekName}
        </Text>
      ) : null}

      <FieldLabel label="Trek description" required />
      <StyledInput
        value={values.trekDescription}
        onChange={(v) => setFieldValue("trekDescription", v)}
        placeholder="Describe the experience, highlights, what makes this trek special…"
        multiline
        numberOfLines={4}
      />
      {touched.trekDescription && errors.trekDescription ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.trekDescription}
        </Text>
      ) : null}

      {/* Location */}
      <SectionLabel label="Location" />
      <FieldLabel label="Starting point" required />
      <StyledInput
        value={values.startingPoint}
        onChange={(v) => setFieldValue("startingPoint", v)}
        placeholder="Village / town where trek begins"
      />
      {touched.startingPoint && errors.startingPoint ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.startingPoint}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Region / State" required />
          <PickerRow
            label="Select state"
            value={values.region}
            options={INDIAN_STATES}
            onSelect={(v) => setFieldValue("region", v)}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Country" />
          <PickerRow
            label="Select country"
            value={values.country}
            options={["India", "Nepal", "Bhutan"]}
            onSelect={(v) => setFieldValue("country", v)}
          />
        </View>
      </View>
      {touched.region && errors.region ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.region}
        </Text>
      ) : null}

      <FieldLabel label="End point / return to" note=" (if different)" />
      <StyledInput
        value={values.endPoint}
        onChange={(v) => setFieldValue("endPoint", v)}
        placeholder="Where the trek ends or returns to"
      />

      {/* Trek statistics */}
      <SectionLabel label="Trek statistics" />

      {/* Stats preview grid */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 14,
        }}
      >
        {[
          {
            label: "Duration",
            value: values.durationDays || "—",
            color: C.forestMid,
          },
          {
            label: "Distance",
            value: values.distance ? `${values.distance} km` : "—",
            color: C.text,
          },
          {
            label: "Max altitude",
            value: values.maxAltitude ? `${values.maxAltitude} m` : "—",
            color: C.amber,
          },
          {
            label: "Base altitude",
            value: values.baseAltitude ? `${values.baseAltitude} m` : "—",
            color: C.text,
          },
        ].map((s) => (
          <View
            key={s.label}
            style={{
              flex: 1,
              minWidth: "45%",
              backgroundColor: C.surface,
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 10,
            }}
          >
            <Text
              style={{
                fontSize: 9,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: 0.6,
                marginBottom: 3,
              }}
            >
              {s.label}
            </Text>
            <Text
              style={{ fontSize: 13, fontWeight: "700", color: s.color }}
            >
              {s.value}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Duration" required />
          <PickerRow
            label="Days"
            value={values.durationDays}
            options={DURATION_OPTIONS}
            onSelect={(v) => setFieldValue("durationDays", v)}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Total distance (km)" />
          <StyledInput
            value={values.distance}
            onChange={(v) => setFieldValue("distance", v)}
            placeholder="km"
            keyboardType="numeric"
          />
        </View>
      </View>
      {touched.durationDays && errors.durationDays ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.durationDays}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Max altitude (m)" required />
          <StyledInput
            value={values.maxAltitude}
            onChange={(v) => setFieldValue("maxAltitude", v)}
            placeholder="metres"
            keyboardType="numeric"
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Base altitude (m)" />
          <StyledInput
            value={values.baseAltitude}
            onChange={(v) => setFieldValue("baseAltitude", v)}
            placeholder="metres"
            keyboardType="numeric"
          />
        </View>
      </View>
      {touched.maxAltitude && errors.maxAltitude ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.maxAltitude}
        </Text>
      ) : null}

      {/* Difficulty */}
      <SectionLabel label="Difficulty level" />
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {DIFFICULTY_LEVELS.map((d) => {
          const selected = values.difficulty === d.label;
          return (
            <TouchableOpacity
              key={d.label}
              onPress={() =>
                setFieldValue("difficulty", d.label as DifficultyLevel)
              }
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
                borderWidth: 1.5,
                backgroundColor: selected ? d.bgColor : C.surface,
                borderColor: selected ? d.borderColor : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: selected ? d.color : C.text,
                }}
              >
                {d.emoji} {d.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {diff && (
        <Text
          style={{
            fontSize: 10,
            color: C.muted,
            marginTop: 6,
            marginBottom: 4,
          }}
        >
          {diff.desc}
        </Text>
      )}

      {/* Best season */}
      <SectionLabel label="Best season" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {BEST_SEASONS.map((s) => {
          const active = values.bestSeasons.includes(s.label);
          return (
            <TouchableOpacity
              key={s.label}
              onPress={() => toggleSeason(s.label)}
              style={{
                paddingHorizontal: 11,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: active ? C.forest : C.surface,
                borderColor: active ? C.forest : C.border,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: active ? "#fff" : C.text,
                  fontWeight: active ? "600" : "400",
                }}
              >
                {s.emoji} {s.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {touched.bestSeasons && errors.bestSeasons ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>
          {String(errors.bestSeasons)}
        </Text>
      ) : null}

      {/* Group size */}
      <SectionLabel label="Group size" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Min size" required />
          <PickerRow
            label="Min"
            value={values.minGroupSize}
            options={GROUP_SIZE_OPTIONS}
            onSelect={(v) => setFieldValue("minGroupSize", v)}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Max size" required />
          <PickerRow
            label="Max"
            value={values.maxGroupSize}
            options={GROUP_SIZE_OPTIONS}
            onSelect={(v) => setFieldValue("maxGroupSize", v)}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Backup guide?" />
          <PickerRow
            label="When"
            value={values.backupGuideThreshold}
            options={BACKUP_GUIDE_OPTIONS}
            onSelect={(v) => setFieldValue("backupGuideThreshold", v)}
          />
        </View>
      </View>

      {/* Trekker requirements */}
      <SectionLabel label="Trekker requirements" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Min age" />
          <PickerRow
            label="Age"
            value={values.minAge}
            options={MIN_AGE_OPTIONS}
            onSelect={(v) => setFieldValue("minAge", v)}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Fitness level" />
          <PickerRow
            label="Level"
            value={values.fitnessLevel}
            options={FITNESS_LEVELS}
            onSelect={(v) => setFieldValue("fitnessLevel", v)}
          />
        </View>
      </View>
    </ScrollView>
  );
}
