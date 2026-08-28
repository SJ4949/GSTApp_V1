import { Icon, IconName } from "@/components/ui/Icon";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import { PLACEHOLDER_LISTING_ID } from "../../constants/listingId";
import {
  Clipboard,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CERTIFICATIONS,
  EXPERIENCE_OPTIONS,
  GUIDE_TYPES,
} from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";
import { useStepColors } from "@/theme/stepColors";

// ── Reusable sub-components ───────────────────────────────────────────────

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

function InfoAlert({
  icon,
  text,
}: {
  icon: string;
  text: React.ReactNode;
}) {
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
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────

export default function StepGuideTypeId() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();

  const GUIDE_ID = PLACEHOLDER_LISTING_ID.trek;

  const toggleCert = (cert: string) => {
    const current = values.certifications;
    setFieldValue(
      "certifications",
      current.includes(cert)
        ? current.filter((c) => c !== cert)
        : [...current, cert],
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
      <UniqueIdBanner label="Your unique guide ID" id={GUIDE_ID} />

      {/* Info alert */}
      <InfoAlert
        icon="🪪"
        text={
          <>
            Your Guide ID{" "}
            <Text style={{ fontWeight: "700" }}>{GUIDE_ID}</Text> is permanent
            and unique. Even if another guide shares your name, this ID
            differentiates you. Share it with trekkers for direct lookups.
          </>
        }
      />

      {/* Guide type cards */}
      {GUIDE_TYPES.map((type) => (
        <TypeCard
          key={type.label}
          icon={type.emoji as IconName}
          title={type.label}
          desc={type.desc}
          selected={values.guideType === type.label}
          onPress={() => setFieldValue("guideType", type.label)}
        />
      ))}
      {/* Experience */}
      <SectionLabel label="Years of experience" note="*" />
      <ChipGroup
        options={EXPERIENCE_OPTIONS}
        selected={values.experience ? [values.experience] : []}
        onToggle={toggleExperience}
        single
      />
      {touched.experience && errors.experience ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>
          {errors.experience}
        </Text>
      ) : null}

      {/* Certifications */}
      <SectionLabel label="Certifications held" note="(adds trust badges)" />
      <ChipGroup
        options={CERTIFICATIONS}
        selected={values.certifications}
        onToggle={toggleCert}
      />

      {/* Other certification */}
      <View style={{ marginTop: 12 }}>
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 0.7,
            textTransform: "uppercase",
            color: C.muted,
            marginBottom: 5,
          }}
        >
          Other certification{" "}
          <Text style={{ fontSize: 9, color: C.faint, fontWeight: "400" }}>
            (enter manually)
          </Text>
        </Text>
        <TextInput
          value={values.otherCertification}
          onChangeText={(v) => setFieldValue("otherCertification", v)}
          placeholder="Type certification name…"
          placeholderTextColor={C.faint}
          style={{
            backgroundColor: C.surface,
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 10,
            padding: 11,
            fontSize: 12,
            color: C.text,
          }}
        />
      </View>
    </ScrollView>
  );
}
