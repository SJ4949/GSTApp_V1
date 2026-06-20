import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useState } from "react";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  royalPale: "#C5D3F5",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  cream2: "#EEEAE0",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
};

function SectionLabel({ label, note }: { label: string; note?: string }) {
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
        <Text style={{ fontSize: 9, color: "#B0ABA0" }}>{note}</Text>
      ) : null}
    </View>
  );
}

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  required,
  rightElement,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  required?: boolean;
  rightElement?: React.ReactNode;
  keyboardType?: "default" | "phone-pad" | "email-address" | "numeric";
}) {
  return (
    <View style={{ marginBottom: 12 }}>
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
      </Text>
      <View
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          minHeight: multiline ? 72 : 42,
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      >
        <TextInput
          style={{
            flex: 1,
            fontSize: 12,
            color: C.text,
            textAlignVertical: multiline ? "top" : "center",
          }}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#B0ABA0"
          multiline={multiline}
          keyboardType={keyboardType}
        />
        {rightElement}
      </View>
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
              paddingVertical: 7,
              borderRadius: 10,
              borderWidth: 1,
              backgroundColor: active ? C.royalMid : "#fff",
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

const COUNTRY_CODES_LIST = [
  { flag: "🇮🇳", code: "+91" },
  { flag: "🇺🇸", code: "+1" },
  { flag: "🇬🇧", code: "+44" },
  { flag: "🇦🇪", code: "+971" },
  { flag: "🇸🇬", code: "+65" },
  { flag: "🇨🇦", code: "+1" },
  { flag: "🇦🇺", code: "+61" },
];

export default function StepPersonalDetails() {
  const { values, setFieldValue, errors, touched } = useTaxiDriverForm();
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [waCodeOpen, setWaCodeOpen] = useState(false);
  const [waCode, setWaCode] = useState(COUNTRY_CODES_LIST[0]);

  const toggleWhatsapp = (val: boolean) => {
    setWhatsappSame(val);
    if (val) setFieldValue("whatsapp", values.phone);
    else setFieldValue("whatsapp", "");
  };

  const DISPLAY_NAME_OPTIONS = ["First name + initial", "Full name", "Custom"];
  const GENDER_OPTIONS = ["Male", "Female", "Prefer not to say"];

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
          marginBottom: 14,
        }}
      >
        <View
          style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            backgroundColor: C.royalPale,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 2,
            borderColor: C.border,
          }}
        >
          <Text style={{ fontSize: 26 }}>🧑‍✈️</Text>
        </View>
        <View>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: C.text,
              marginBottom: 3,
            }}
          >
            Clear face photo in uniform
          </Text>
          <Text
            style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}
          >
            Square · min 400×400px · shown to passengers
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: C.royalMid,
              borderRadius: 8,
              paddingHorizontal: 14,
              paddingVertical: 7,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 11, fontWeight: "500" }}>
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
          alignItems: "flex-start",
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Your <Text style={{ fontWeight: "700" }}>full legal name</Text> is for
          identity verification. Your{" "}
          <Text style={{ fontWeight: "700" }}>display name</Text> (first name +
          last initial) is shown to passengers. E.g., "Rahul K."
        </Text>
      </View>

      {/* Name */}
      <SectionLabel label="Name details" />
      <FieldInput
        label="Full legal name"
        value={values.legalName}
        onChangeText={(v) => setFieldValue("legalName", v)}
        placeholder="As on government ID…"
        required
      />
      {touched.legalName && errors.legalName ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.legalName as string}
        </Text>
      ) : null}

      <View style={{ marginBottom: 12 }}>
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 0.7,
            textTransform: "uppercase",
            color: C.muted,
            marginBottom: 6,
          }}
        >
          Display name to passengers <Text style={{ color: "#E8A04A" }}>*</Text>
        </Text>
        <ChipGroup
          options={DISPLAY_NAME_OPTIONS}
          selected={[values.displayNameFormat]}
          onToggle={(v) => setFieldValue("displayNameFormat", v)}
          single
        />
      </View>

      <FieldInput
        label="Bio / intro"
        value={values.bio}
        onChangeText={(v) => setFieldValue("bio", v)}
        placeholder="Brief intro shown to passengers — professional, polite, experienced…"
        multiline
      />

      {/* Contact */}
      <SectionLabel label="Contact details" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ width: 80 }}>
          <FieldInput
            label="Code"
            value={values.countryCode}
            onChangeText={(v) => setFieldValue("countryCode", v)}
            keyboardType="phone-pad"
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Mobile number"
            value={values.phone}
            onChangeText={(v) => setFieldValue("phone", v)}
            placeholder="10-digit number"
            keyboardType="phone-pad"
            required
            rightElement={
              <View
                style={{
                  backgroundColor: C.greenBg,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 5,
                }}
              >
                <Text
                  style={{ fontSize: 9, fontWeight: "700", color: C.green }}
                >
                  ✓ OTP
                </Text>
              </View>
            }
          />
        </View>
      </View>
      {touched.phone && errors.phone ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.phone as string}
        </Text>
      ) : null}

      {/* WhatsApp */}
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
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>WhatsApp same as mobile</Text>
          <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>Uses the mobile number entered above</Text>
        </View>
        <Switch
          value={whatsappSame}
          onValueChange={toggleWhatsapp}
          trackColor={{ false: "#C4BBEE", true: C.royalMid }}
          thumbColor="#fff"
        />
      </View>
      {!whatsappSame && (
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <View style={{ width: 80 }}>
            <TouchableOpacity
              onPress={() => setWaCodeOpen(!waCodeOpen)}
              style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 10, minHeight: 42, justifyContent: "center" }}
            >
              <Text style={{ fontSize: 12, color: C.text }}>{waCode.flag} {waCode.code}</Text>
            </TouchableOpacity>
            {waCodeOpen && (
              <View style={{ position: "absolute", top: 46, left: 0, width: 190, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, maxHeight: 180, overflow: "hidden", zIndex: 200, elevation: 20 }}>
                <ScrollView nestedScrollEnabled>
                  {COUNTRY_CODES_LIST.map((c) => (
                    <TouchableOpacity
                      key={c.code + c.flag}
                      onPress={() => { setWaCode(c); setWaCodeOpen(false); }}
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
              placeholderTextColor="#B0ABA0"
              keyboardType="phone-pad"
              style={{ flex: 1, fontSize: 12, color: C.text, paddingVertical: 10 }}
            />
          </View>
        </View>
      )}
      
      <FieldInput
        label="Email"
        value={values.email}
        onChangeText={(v) => setFieldValue("email", v)}
        placeholder="your@email.com"
        keyboardType="email-address"
        required
      />
      {touched.email && errors.email ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.email as string}
        </Text>
      ) : null}

      <FieldInput
        label="Emergency contact (family / co-driver)"
        value={values.emergencyContact}
        onChangeText={(v) => setFieldValue("emergencyContact", v)}
        placeholder="Name + phone — shown only in emergencies…"
        required
      />
      {touched.emergencyContact && errors.emergencyContact ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.emergencyContact as string}
        </Text>
      ) : null}

      {/* Home base */}
      <SectionLabel label="Home base address" />
      <FieldInput
        label="City / town"
        value={values.city}
        onChangeText={(v) => setFieldValue("city", v)}
        placeholder="e.g. Pune, Maharashtra"
        required
      />
      {touched.city && errors.city ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.city as string}
        </Text>
      ) : null}

      <FieldInput
        label="PIN code"
        value={values.pinCode}
        onChangeText={(v) => setFieldValue("pinCode", v)}
        placeholder="6-digit PIN"
        keyboardType="numeric"
        required
      />
      {touched.pinCode && errors.pinCode ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.pinCode as string}
        </Text>
      ) : null}

      <FieldInput
        label="Preferred pickup area (shown to passengers)"
        value={values.preferredPickupArea}
        onChangeText={(v) => setFieldValue("preferredPickupArea", v)}
        placeholder="e.g. Koregaon Park, Shivajinagar…"
      />

      {/* Gender */}
      <SectionLabel label="Gender (optional · used for female-only filter)" />
      <ChipGroup
        options={GENDER_OPTIONS}
        selected={values.gender ? [values.gender] : []}
        onToggle={(v) => setFieldValue("gender", v)}
        single
      />
    </ScrollView>
  );
}
