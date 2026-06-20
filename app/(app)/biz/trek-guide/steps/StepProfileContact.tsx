import React from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { COUNTRY_CODES, LANGUAGES, TREKKING_REGIONS } from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  forestPale: "#C8E6D0",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream2: "#EEE8DF",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
};

function SectionLabel({ label }: { label: string }) {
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
  return (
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
      {label}{" "}
      {required && <Text style={{ color: "#E8A04A" }}>*</Text>}
      {note && (
        <Text style={{ fontSize: 9, color: "#B0A898", fontWeight: "400" }}>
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
  keyboardType?: "default" | "email-address" | "phone-pad";
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#B0A898"
      multiline={multiline}
      numberOfLines={numberOfLines}
      textAlignVertical={multiline ? "top" : "center"}
      keyboardType={keyboardType}
      style={{
        backgroundColor: "#fff",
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

function ChipGroup({
  options,
  selected,
  onToggle,
}: {
  options: { flag?: string; label: string }[];
  selected: string[];
  onToggle: (val: string) => void;
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map(({ flag, label }) => {
        const active = selected.includes(label);
        return (
          <TouchableOpacity
            key={label}
            onPress={() => onToggle(label)}
            style={{
              paddingHorizontal: 11,
              paddingVertical: 6,
              borderRadius: 20,
              borderWidth: 1,
              backgroundColor: active ? C.forest : "#fff",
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
              {flag ? `${flag} ` : ""}{label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function StepProfileContact() {
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();
  const [whatsappSame, setWhatsappSame] = React.useState(false);
  const [waCodeOpen, setWaCodeOpen] = React.useState(false);
  const [waCode, setWaCode] = React.useState(
    COUNTRY_CODES.find((c) => c.code === values.countryCode) ?? COUNTRY_CODES[0],
  );

  const toggleWhatsapp = (val: boolean) => {
    setWhatsappSame(val);
    if (val) setFieldValue("whatsapp", values.phone);
    else setFieldValue("whatsapp", "");
  };

  const toggleList = (field: keyof typeof values, val: string) => {
    const current = values[field] as string[];
    setFieldValue(
      field,
      current.includes(val) ? current.filter((v) => v !== val) : [...current, val],
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Profile photo */}
      <SectionLabel label="Profile photo" />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          marginBottom: 16,
        }}
      >
        <View
          style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            backgroundColor: C.forestPale,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 2,
            borderColor: C.border,
          }}
        >
          <Text style={{ fontSize: 26 }}>🧗</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: C.text,
              marginBottom: 3,
            }}
          >
            Professional action or portrait photo
          </Text>
          <Text
            style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}
          >
            Square · min 400×400px · shown to trekkers
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: C.forestMid,
              borderRadius: 8,
              paddingHorizontal: 14,
              paddingVertical: 7,
              alignSelf: "flex-start",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}>
              Upload Photo
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Info */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text
          style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}
        >
          Your <Text style={{ fontWeight: "700" }}>full legal name</Text> is for
          ID verification. The{" "}
          <Text style={{ fontWeight: "700" }}>guide / company name</Text> is
          what trekkers see on your listing. They can be different.
        </Text>
      </View>

      {/* Name details */}
      <SectionLabel label="Name details" />
      <FieldLabel label="Full legal name" required />
      <StyledInput
        value={values.legalName}
        onChange={(v) => setFieldValue("legalName", v)}
        placeholder="As per government ID"
      />
      {touched.legalName && errors.legalName ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.legalName}
        </Text>
      ) : null}

      <FieldLabel label="Guide / company name" required />
      <StyledInput
        value={values.guideName}
        onChange={(v) => setFieldValue("guideName", v)}
        placeholder="Public name shown to trekkers"
      />
      {touched.guideName && errors.guideName ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.guideName}
        </Text>
      ) : null}

      <FieldLabel label="Tagline" required />
      <StyledInput
        value={values.tagline}
        onChange={(v) => setFieldValue("tagline", v)}
        placeholder='"Guiding the Himalayas for 8 years"'
      />
      {touched.tagline && errors.tagline ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.tagline}
        </Text>
      ) : null}

      <FieldLabel label="Bio / introduction" required note=" min 80 words" />
      <StyledInput
        value={values.bio}
        onChange={(v) => setFieldValue("bio", v)}
        placeholder="Describe your background, speciality treks, safety philosophy, what makes you unique…"
        multiline
        numberOfLines={5}
      />
      {touched.bio && errors.bio ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.bio}
        </Text>
      ) : null}

      {/* Contact details */}
      <SectionLabel label="Contact details" />
      {/* Phone row */}
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
        <View style={{ width: 90 }}>
          <FieldLabel label="Code" />
          <TouchableOpacity
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 10,
              minHeight: 40,
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 12, color: C.text }}>
              {
                COUNTRY_CODES.find((c) => c.code === values.countryCode)
                  ?.flag ?? "🇮🇳"
              }{" "}
              {values.countryCode}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel label="Mobile number" required />
          <TextInput
            value={values.phone}
            onChangeText={(v) => setFieldValue("phone", v)}
            placeholder="10-digit mobile number"
            placeholderTextColor="#B0A898"
            keyboardType="phone-pad"
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 12,
              color: C.text,
              minHeight: 40,
            }}
          />
        </View>
      </View>
      {touched.phone && errors.phone ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.phone}
        </Text>
      ) : null}

      {/* WhatsApp */}
      <FieldLabel label="WhatsApp" note=" (optional)" />
      {/* Toggle: same as phone */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          marginBottom: 8,
        }}
      >
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Same as phone number</Text>
          <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>WhatsApp uses the same number as above</Text>
        </View>
        <Switch
          value={whatsappSame}
          onValueChange={toggleWhatsapp}
          trackColor={{ false: "#C4BDD8", true: C.forestMid }}
          thumbColor="#fff"
        />
      </View>
      {/* When toggle off: country code + number input */}
      {!whatsappSame && (
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <View style={{ width: 90 }}>
            <TouchableOpacity
              onPress={() => setWaCodeOpen(!waCodeOpen)}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                paddingHorizontal: 10,
                minHeight: 42,
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 12, color: C.text }}>
                {waCode.flag} {waCode.code}
              </Text>
            </TouchableOpacity>
            {waCodeOpen && (
              <View
                style={{
                  position: "absolute",
                  top: 46,
                  left: 0,
                  width: 190,
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  maxHeight: 180,
                  overflow: "hidden",
                  zIndex: 200,
                  elevation: 20,
                }}
              >
                <ScrollView nestedScrollEnabled>
                  {COUNTRY_CODES.map((c) => (
                    <TouchableOpacity
                      key={c.code + c.flag}
                      onPress={() => { setWaCodeOpen(false); setWaCode(c); }}
                      style={{ padding: 8, borderBottomWidth: 1, borderBottomColor: C.border }}
                    >
                      <Text style={{ fontSize: 11, color: C.text }}>{c.flag} {c.code}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
          <View style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, flexDirection: "row", alignItems: "center", paddingHorizontal: 12 }}>
            <TextInput
              value={values.whatsapp}
              onChangeText={(v) => setFieldValue("whatsapp", v)}
              placeholder="WhatsApp number"
              placeholderTextColor="#B0A898"
              keyboardType="phone-pad"
              style={{ flex: 1, fontSize: 12, color: C.text, paddingVertical: 10 }}
            />
          </View>
        </View>
      )}
      

      <FieldLabel label="Email" required />
      <StyledInput
        value={values.email}
        onChange={(v) => setFieldValue("email", v)}
        placeholder="guide@example.com"
        keyboardType="email-address"
      />
      {touched.email && errors.email ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.email}
        </Text>
      ) : null}

      <FieldLabel label="Emergency contact number" required />
      <StyledInput
        value={values.emergencyContact}
        onChange={(v) => setFieldValue("emergencyContact", v)}
        placeholder="Visible to confirmed trekkers only…"
        keyboardType="phone-pad"
      />
      {touched.emergencyContact && errors.emergencyContact ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.emergencyContact}
        </Text>
      ) : null}

      {/* Base location */}
      <SectionLabel label="Base location & operating regions" />
      <FieldLabel label="Base city / town" required />
      <StyledInput
        value={values.baseCity}
        onChange={(v) => setFieldValue("baseCity", v)}
        placeholder="e.g. Manali, Himachal Pradesh"
      />
      {touched.baseCity && errors.baseCity ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: -8, marginBottom: 8 }}>
          {errors.baseCity}
        </Text>
      ) : null}

      <FieldLabel label="Primary trekking regions" required />
      <ChipGroup
        options={TREKKING_REGIONS.map((r) => ({ label: r }))}
        selected={values.regions}
        onToggle={(v) => toggleList("regions", v)}
      />
      {touched.regions && errors.regions ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 6 }}>
          {String(errors.regions)}
        </Text>
      ) : null}

      {/* Online presence */}
      <SectionLabel label="Online presence (optional)" />
      <FieldLabel label="Website" />
      <StyledInput
        value={values.website}
        onChange={(v) => setFieldValue("website", v)}
        placeholder="https://www.yoursite.com"
      />

      <FieldLabel label="Instagram" />
      <StyledInput
        value={values.instagram}
        onChange={(v) => setFieldValue("instagram", v)}
        placeholder="@your_handle"
      />

      <FieldLabel label="YouTube" />
      <StyledInput
        value={values.youtube}
        onChange={(v) => setFieldValue("youtube", v)}
        placeholder="Trek video channel URL…"
      />

      {/* Languages */}
      <SectionLabel label="Languages spoken" />
      <ChipGroup
        options={LANGUAGES.map((l) => ({ flag: l.flag, label: l.label }))}
        selected={values.languages}
        onToggle={(v) => toggleList("languages", v)}
      />
      {touched.languages && errors.languages ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginTop: 6 }}>
          {String(errors.languages)}
        </Text>
      ) : null}
    </ScrollView>
  );
}
