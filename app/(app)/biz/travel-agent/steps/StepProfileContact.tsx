import { Switch } from "react-native";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useState } from "react";
import { useTravelAgentForm } from "../form/TravelAgentFormik";

const C = {
  teal: "#0D7377", tealBg: "#E0F4F4", tealAccent: "#4DD9DC",
  border: "#E8E0D5", muted: "#8B8078", text: "#1C2B3A",
  cream2: "#F4EFE8", blue: "#1565C0", blueBg: "#E8F1FB",
  green: "#1B7A55", greenBg: "#EAF6F1", amber: "#E8A04A",
};

function SectionLabel({ label, note }: { label: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, marginTop: 14, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, gap: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{label}</Text>
      {note ? <Text style={{ fontSize: 9, color: "#B8AFA6" }}>{note}</Text> : null}
    </View>
  );
}

function FieldInput({ label, value, onChangeText, placeholder, multiline, required, keyboardType, rightElement }: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; multiline?: boolean; required?: boolean; keyboardType?: "default" | "phone-pad" | "email-address"; rightElement?: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
        {label} {required && <Text style={{ color: C.amber }}>*</Text>}
      </Text>
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, flexDirection: "row", alignItems: multiline ? "flex-start" : "center", minHeight: multiline ? 72 : 42, paddingHorizontal: 12, paddingVertical: 10 }}>
        <TextInput style={{ flex: 1, fontSize: 12, color: C.text, textAlignVertical: multiline ? "top" : "center" }} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#B8AFA6" multiline={multiline} keyboardType={keyboardType} />
        {rightElement}
      </View>
    </View>
  );
}

function ToggleRow({ label, sub, value, onChange }: { label: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
      <View style={{ flex: 1, marginRight: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{label}</Text>
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: "#D4C9BE", true: C.teal }} thumbColor="#fff" />
    </View>
  );
}

const COUNTRY_CODES = [
  { flag: "🇮🇳", code: "+91" },
  { flag: "🇺🇸", code: "+1" },
  { flag: "🇬🇧", code: "+44" },
  { flag: "🇦🇪", code: "+971" },
  { flag: "🇸🇬", code: "+65" },
  { flag: "🇨🇦", code: "+1" },
  { flag: "🇦🇺", code: "+61" },
];

export default function StepProfileContact() {
  const { values, setFieldValue, errors, touched } = useTravelAgentForm();
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [waCodeOpen, setWaCodeOpen] = useState(false);
  const [waCode, setWaCode] = useState(COUNTRY_CODES[0]);

  const toggleWhatsapp = (val: boolean) => {
    setWhatsappSame(val);
    if (val) setFieldValue("whatsapp", values.phone);
    else setFieldValue("whatsapp", "");
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">

      {/* Profile photo */}
      <SectionLabel label="Profile photo / company logo" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: C.tealBg, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.border }}>
          <Text style={{ fontSize: 26 }}>🧑‍💼</Text>
        </View>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}>Professional photo or logo</Text>
          <Text style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}>Square · min 400×400px · shown to customers</Text>
          <TouchableOpacity style={{ backgroundColor: C.teal, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 }}>
            <Text style={{ color: "#fff", fontSize: 11, fontWeight: "500" }}>Upload Photo</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Name details */}
      <SectionLabel label="Name details" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Your <Text style={{ fontWeight: "700" }}>full name</Text> is used for identity verification. Your <Text style={{ fontWeight: "700" }}>agency / business name</Text> is what customers see on your listing.
        </Text>
      </View>

      <FieldInput label="Your full legal name" value={values.legalName} onChangeText={(v) => setFieldValue("legalName", v)} placeholder="As on government ID…" required />
      {touched.legalName && errors.legalName ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.legalName as string}</Text> : null}

      <FieldInput label="Agency / business name" value={values.agencyName} onChangeText={(v) => setFieldValue("agencyName", v)} placeholder="Your registered business name…" required />
      {touched.agencyName && errors.agencyName ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.agencyName as string}</Text> : null}

      {/* Display name format */}
      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 6 }}>Display name on listing <Text style={{ color: C.amber }}>*</Text></Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {["Use agency name", "Use full name", "Custom"].map((opt) => {
            const sel = values.displayNameFormat === opt;
            return (
              <TouchableOpacity key={opt} onPress={() => setFieldValue("displayNameFormat", opt)} style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, backgroundColor: sel ? C.teal : "#fff", borderColor: sel ? C.teal : C.border }}>
                <Text style={{ fontSize: 11, color: sel ? "#fff" : C.text, fontWeight: sel ? "600" : "400" }}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FieldInput label="Tagline" value={values.tagline} onChangeText={(v) => setFieldValue("tagline", v)} placeholder="Crafting unforgettable journeys since 2015" required />
      <FieldInput label="About / bio" value={values.bio} onChangeText={(v) => setFieldValue("bio", v)} placeholder="Tell customers what makes you unique — specialisations, story, approach…" multiline required />

      {/* Contact */}
      <SectionLabel label="Contact details" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ width: 80 }}>
          <FieldInput label="Code" value={values.countryCode} onChangeText={(v) => setFieldValue("countryCode", v)} />
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput label="Mobile number" value={values.phone} onChangeText={(v) => setFieldValue("phone", v)} placeholder="10-digit number" keyboardType="phone-pad" required
            rightElement={<View style={{ backgroundColor: C.greenBg, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 }}><Text style={{ fontSize: 9, fontWeight: "700", color: C.green }}>✓ OTP</Text></View>}
          />
        </View>
      </View>
      {touched.phone && errors.phone ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.phone as string}</Text> : null}

      {/* WhatsApp toggle */}
      <ToggleRow
        label="WhatsApp same as mobile"
        sub="Uses the mobile number entered above"
        value={whatsappSame}
        onChange={toggleWhatsapp}
      />
      {!whatsappSame && (
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <View style={{ width: 80 }}>
            <TouchableOpacity
              onPress={() => setWaCodeOpen(!waCodeOpen)}
              style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, minHeight: 42, justifyContent: "center" }}
            >
              <Text style={{ fontSize: 12, color: C.text }}>{waCode.flag} {waCode.code}</Text>
            </TouchableOpacity>
            {waCodeOpen && (
              <View style={{ position: "absolute", top: 46, left: 0, width: 190, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, maxHeight: 180, overflow: "hidden", zIndex: 200, elevation: 20 }}>
                <ScrollView nestedScrollEnabled>
                  {COUNTRY_CODES.map((c) => (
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
              placeholderTextColor="#B8AFA6"
              keyboardType="phone-pad"
              style={{ flex: 1, fontSize: 12, color: C.text, paddingVertical: 10 }}
            />
          </View>
        </View>
      )}
      
      <FieldInput label="Business email" value={values.email} onChangeText={(v) => setFieldValue("email", v)} placeholder="your@agency.com" keyboardType="email-address" required />
      {touched.email && errors.email ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.email as string}</Text> : null}
      <FieldInput label="24-hr emergency number" value={values.emergencyNumber} onChangeText={(v) => setFieldValue("emergencyNumber", v)} placeholder="For active travellers mid-trip…" keyboardType="phone-pad" required />
      {touched.emergencyNumber && errors.emergencyNumber ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.emergencyNumber as string}</Text> : null}

      {/* Office address */}
      <SectionLabel label="Office address" />
      <FieldInput label="Street address" value={values.streetAddress} onChangeText={(v) => setFieldValue("streetAddress", v)} placeholder="Building, street, locality…" required />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><FieldInput label="City" value={values.city} onChangeText={(v) => setFieldValue("city", v)} placeholder="City" required /></View>
        <View style={{ flex: 1 }}><FieldInput label="Country" value={values.country} onChangeText={(v) => setFieldValue("country", v)} placeholder="India" /></View>
      </View>
      <ToggleRow label="Home-based / no physical office" sub="Office address will not be shown publicly" value={values.homeBased} onChange={(v) => setFieldValue("homeBased", v)} />

      {/* Online presence */}
      <SectionLabel label="Online presence" note="optional" />
      <FieldInput label="Website" value={values.website} onChangeText={(v) => setFieldValue("website", v)} placeholder="https://www.youragency.in" />
      <FieldInput label="Instagram" value={values.instagram} onChangeText={(v) => setFieldValue("instagram", v)} placeholder="@yourhandle" />
      <FieldInput label="Facebook" value={values.facebook} onChangeText={(v) => setFieldValue("facebook", v)} placeholder="Facebook page URL…" />
      <FieldInput label="YouTube" value={values.youtube} onChangeText={(v) => setFieldValue("youtube", v)} placeholder="Channel URL for travel videos…" />
      <FieldInput label="LinkedIn" value={values.linkedin} onChangeText={(v) => setFieldValue("linkedin", v)} placeholder="Professional profile link…" />

      {/* Support hours */}
      <SectionLabel label="Customer support availability" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><FieldInput label="Open from" value={values.supportOpenTime} onChangeText={(v) => setFieldValue("supportOpenTime", v)} /></View>
        <View style={{ flex: 1 }}><FieldInput label="Close at" value={values.supportCloseTime} onChangeText={(v) => setFieldValue("supportCloseTime", v)} /></View>
      </View>
      <FieldInput label="Timezone" value={values.timezone} onChangeText={(v) => setFieldValue("timezone", v)} required />
      <ToggleRow label="Weekend availability" sub="Sat & Sun support" value={values.weekendAvailability} onChange={(v) => setFieldValue("weekendAvailability", v)} />
      <ToggleRow label="24×7 emergency line active" sub="Visible to booked travellers only" value={values.emergency24x7} onChange={(v) => setFieldValue("emergency24x7", v)} />
    </ScrollView>
  );
}
