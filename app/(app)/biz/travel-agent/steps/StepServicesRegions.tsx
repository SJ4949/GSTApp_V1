import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { LANGUAGES, REGION_GROUPS, SERVICES } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";
import { useStepColors } from "@/theme/stepColors";

const SERVICES_INITIAL = 8;
const LANGS_INITIAL = 8;

function SectionLabel({ label, note }: { label: string; note?: string }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, marginTop: 14, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, gap: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{label}</Text>
      {note ? <Text style={{ fontSize: 9, color: C.faint }}>{note}</Text> : null}
    </View>
  );
}

function CustomInput({
  value,
  onChangeText,
  placeholder,
  onAdd,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  onAdd: () => void;
}) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.faint}
        style={{ flex: 1, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text }}
      />
      <TouchableOpacity
        onPress={onAdd}
        style={{ backgroundColor: C.teal, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 9, justifyContent: "center" }}
      >
        <Text style={{ color: "#fff", fontWeight: "600", fontSize: 12 }}>Add</Text>
      </TouchableOpacity>
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
  custom,
  onRemove,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  custom?: boolean;
  onRemove?: () => void;
}) {
  const C = useStepColors();
  if (custom) {
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: "#FFF8E7", borderColor: "#E8A04A" }}>
        <Text style={{ fontSize: 10, color: "#92600A" }}>{label}</Text>
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
          <Icon name="close" size={10} color={C.muted} weight="bold" />
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.teal : C.surface, borderColor: active ? C.teal : C.border }}
    >
      <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

function RegionAccordion({
  group,
  selectedRegions,
  customRegions,
  onToggle,
  onAddCustom,
  onRemoveCustom,
}: {
  group: (typeof REGION_GROUPS)[0];
  selectedRegions: string[];
  customRegions: string[];
  onToggle: (place: string) => void;
  onAddCustom: (place: string) => void;
  onRemoveCustom: (place: string) => void;
}) {
  const C = useStepColors();
  const [open, setOpen] = useState(group.name === "India");
  const [customInput, setCustomInput] = useState("");
  const allPlaces = group.subGroups.flatMap((sg) => sg.places);
  const count = allPlaces.filter((p) => selectedRegions.includes(p)).length
    + customRegions.filter((r) => r.startsWith(`${group.name}::`)).length;

  const handleAddCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    const key = `${group.name}::${trimmed}`;
    if (!customRegions.includes(key)) onAddCustom(key);
    setCustomInput("");
  };

  return (
    <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, marginBottom: 8, overflow: "hidden" }}>
      <TouchableOpacity
        style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10 }}
        onPress={() => setOpen(!open)}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ fontSize: 16, marginRight: 6 }}>{group.flag}</Text>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{group.name}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {count > 0 ? (
            <View style={{ backgroundColor: C.tealBg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 10, color: C.teal, fontWeight: "600" }}>{count} selected</Text>
            </View>
          ) : (
            <Text style={{ fontSize: 10, color: C.faint }}>Tap to expand</Text>
          )}
          <Text style={{ color: C.muted, fontSize: 12 }}>{open ? "▲" : "▼"}</Text>
        </View>
      </TouchableOpacity>

      {open && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: C.border }}>
          {group.subGroups.map((sg) => (
            <View key={sg.label} style={{ marginTop: 8 }}>
              <Text style={{ fontSize: 10, color: C.muted, marginBottom: 6, fontWeight: "500" }}>{sg.label}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5 }}>
                {sg.places.map((place) => {
                  const active = selectedRegions.includes(place);
                  return (
                    <Chip key={place} label={place} active={active} onPress={() => onToggle(place)} />
                  );
                })}
              </View>
            </View>
          ))}

          {/* Custom regions for this group */}
          {customRegions.filter((r) => r.startsWith(`${group.name}::`)).length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
              {customRegions
                .filter((r) => r.startsWith(`${group.name}::`))
                .map((r) => (
                  <Chip
                    key={r}
                    label={r.replace(`${group.name}::`, "")}
                    active={false}
                    onPress={() => {}}
                    custom
                    onRemove={() => onRemoveCustom(r)}
                  />
                ))}
            </View>
          )}

          {/* Add custom region */}
          <CustomInput
            value={customInput}
            onChangeText={setCustomInput}
            placeholder={`Add custom place in ${group.name}…`}
            onAdd={handleAddCustom}
          />
        </View>
      )}
    </View>
  );
}

export default function StepServicesRegions() {
  const C = useStepColors();
  const { values, setFieldValue, errors, touched } = useTravelAgentForm();

  const [expandServices, setExpandServices] = useState(false);
  const [customServiceInput, setCustomServiceInput] = useState("");
  const [expandLangs, setExpandLangs] = useState(false);
  const [customLangInput, setCustomLangInput] = useState("");

  // We store custom services/languages/regions separately in the form via dedicated fields
  // or piggyback on the same array with a prefix. For simplicity we use the same array —
  // items not in the SERVICES/LANGUAGES constant lists are treated as custom.

  function toggle(field: "services" | "regions" | "languages", val: string) {
    const cur = values[field] as string[];
    setFieldValue(field, cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]);
  }

  function addCustom(field: "services" | "languages", val: string) {
    const trimmed = val.trim();
    if (!trimmed) return;
    const cur = values[field] as string[];
    if (!cur.includes(trimmed)) setFieldValue(field, [...cur, trimmed]);
  }

  function removeCustom(field: "services" | "languages" | "regions", val: string) {
    const cur = values[field] as string[];
    setFieldValue(field, cur.filter((x) => x !== val));
  }

  const customServices = (values.services as string[]).filter((s) => !SERVICES.includes(s));
  const customLanguages = (values.languages as string[]).filter((l) => !LANGUAGES.includes(l));
  const customRegions = (values.regions as string[]).filter(
    (r) => r.includes("::") // our custom region key format
  );

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── Services ── */}
      <SectionLabel label="Services offered" note="* select all that apply" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {SERVICES.slice(0, expandServices ? undefined : SERVICES_INITIAL).map((opt) => {
          const active = (values.services as string[]).includes(opt);
          return <Chip key={opt} label={opt} active={active} onPress={() => toggle("services", opt)} />;
        })}
        {!expandServices && SERVICES.length > SERVICES_INITIAL && (
          <TouchableOpacity
            onPress={() => setExpandServices(true)}
            style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: C.glass, borderColor: C.border }}
          >
            <Text style={{ fontSize: 10, color: C.muted, fontWeight: "600" }}>+{SERVICES.length - SERVICES_INITIAL} More</Text>
          </TouchableOpacity>
        )}
        {expandServices && SERVICES.length > SERVICES_INITIAL && (
          <TouchableOpacity
            onPress={() => setExpandServices(false)}
            style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: C.glass, borderColor: C.border }}
          >
            <Text style={{ fontSize: 10, color: C.muted, fontWeight: "600" }}>Show Less</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Custom services */}
      {customServices.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {customServices.map((s) => (
            <Chip key={s} label={s} active={false} onPress={() => {}} custom onRemove={() => removeCustom("services", s)} />
          ))}
        </View>
      )}
      <CustomInput
        value={customServiceInput}
        onChangeText={setCustomServiceInput}
        placeholder="Add another service…"
        onAdd={() => { addCustom("services", customServiceInput); setCustomServiceInput(""); }}
      />
      {touched.services && errors.services ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.services as string}</Text>
      ) : null}

      {/* ── Regions ── */}
      <SectionLabel label="Operating regions" note="* tap to expand & select sub-regions" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>🌍</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Select specific regions and states. You can also type a custom location inside each region group.
        </Text>
      </View>
      {REGION_GROUPS.map((group) => (
        <RegionAccordion
          key={group.name}
          group={group}
          selectedRegions={values.regions as string[]}
          customRegions={customRegions}
          onToggle={(place) => toggle("regions", place)}
          onAddCustom={(key) => {
            const cur = values.regions as string[];
            if (!cur.includes(key)) setFieldValue("regions", [...cur, key]);
          }}
          onRemoveCustom={(key) => removeCustom("regions", key)}
        />
      ))}
      {touched.regions && errors.regions ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.regions as string}</Text>
      ) : null}

      {/* ── Languages ── */}
      <SectionLabel label="Languages spoken" note="*" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>🗣️</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Customers can filter agents by language. Select every language you or your team communicate in fluently.
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {LANGUAGES.slice(0, expandLangs ? undefined : LANGS_INITIAL).map((opt) => {
          const active = (values.languages as string[]).includes(opt);
          return <Chip key={opt} label={opt} active={active} onPress={() => toggle("languages", opt)} />;
        })}
        {!expandLangs && LANGUAGES.length > LANGS_INITIAL && (
          <TouchableOpacity
            onPress={() => setExpandLangs(true)}
            style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: C.glass, borderColor: C.border }}
          >
            <Text style={{ fontSize: 10, color: C.muted, fontWeight: "600" }}>+{LANGUAGES.length - LANGS_INITIAL} More</Text>
          </TouchableOpacity>
        )}
        {expandLangs && LANGUAGES.length > LANGS_INITIAL && (
          <TouchableOpacity
            onPress={() => setExpandLangs(false)}
            style={{ paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: C.glass, borderColor: C.border }}
          >
            <Text style={{ fontSize: 10, color: C.muted, fontWeight: "600" }}>Show Less</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Custom languages */}
      {customLanguages.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {customLanguages.map((l) => (
            <Chip key={l} label={l} active={false} onPress={() => {}} custom onRemove={() => removeCustom("languages", l)} />
          ))}
        </View>
      )}
      <CustomInput
        value={customLangInput}
        onChangeText={setCustomLangInput}
        placeholder="Add another language…"
        onAdd={() => { addCustom("languages", customLangInput); setCustomLangInput(""); }}
      />
      {touched.languages && errors.languages ? (
        <Text style={{ color: C.red, fontSize: 12, marginTop: 6 }}>{errors.languages as string}</Text>
      ) : null}
    </ScrollView>
  );
}
