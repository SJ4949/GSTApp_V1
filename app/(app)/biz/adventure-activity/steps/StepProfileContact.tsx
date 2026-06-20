import { Switch } from "react-native";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useState } from "react";
import { useAAForm } from "../form/AdventureActivityFormik";

const C = {
  violetMid: "#5B2D9E", violetLight: "#EEE8FA",
  border: "#DDD5EE", muted: "#6E6880", text: "#1C2B3A",
  blue: "#1565C0", blueBg: "#E8F1FB",
  green: "#1B7A55", greenBg: "#EAF6F1", amber: "#E8A04A",
};

function SectionLabel({ label, note }: { label: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>{label}</Text>
      {note ? <Text style={{ fontSize: 9, color: "#B0AAC0" }}>{note}</Text> : null}
    </View>
  );
}

function Field({ label, value, onChange, placeholder, multiline, required, keyboardType, rightEl }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; required?: boolean; keyboardType?: "default" | "phone-pad" | "email-address"; rightEl?: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
        {label}{required ? <Text style={{ color: C.amber }}> *</Text> : null}
      </Text>
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, flexDirection: "row", alignItems: multiline ? "flex-start" : "center", minHeight: multiline ? 72 : 42, paddingHorizontal: 12, paddingVertical: 10 }}>
        <TextInput style={{ flex: 1, fontSize: 12, color: C.text, textAlignVertical: multiline ? "top" : "center" }} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#B0AAC0" multiline={multiline} keyboardType={keyboardType} />
        {rightEl}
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
      <Switch value={value} onValueChange={onChange} trackColor={{ false: "#C4BDD8", true: C.violetMid }} thumbColor="#fff" />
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
  { flag: "🇳🇿", code: "+64" },
];

export default function StepProfileContact() {
  const { values, setFieldValue, errors, touched } = useAAForm();
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [waCodeOpen, setWaCodeOpen] = useState(false);
  const [waCode, setWaCode] = useState(COUNTRY_CODES[0]);

  const toggleWhatsapp = (val: boolean) => {
    setWhatsappSame(val);
    if (val) setFieldValue("whatsapp", values.mobile);
    else setFieldValue("whatsapp", "");
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">

      <SectionLabel label="Profile photo / company logo" />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: "#C8C8E8", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.border }}>
          <Text style={{ fontSize: 26 }}>🧗</Text>
        </View>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}>Action shot or company logo</Text>
          <Text style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}>Square · min 400×400px · shown to adventurers</Text>
          <TouchableOpacity style={{ backgroundColor: C.violetMid, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 }}>
            <Text style={{ color: "#fff", fontSize: 11, fontWeight: "500" }}>Upload Photo</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Name hint */}
      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Your <Text style={{ fontWeight: "700" }}>full legal name</Text> is for verification only. Your <Text style={{ fontWeight: "700" }}>brand / company name</Text> is what adventurers see.
        </Text>
      </View>

      <SectionLabel label="Name details" />
      <Field label="Full legal name" value={values.legalName} onChange={(v) => setFieldValue("legalName", v)} placeholder="As on government ID…" required />
      {touched.legalName && errors.legalName ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.legalName as string}</Text> : null}
      <Field label="Brand / company name" value={values.brandName} onChange={(v) => setFieldValue("brandName", v)} placeholder="e.g. SkyRush Adventures Goa" required />
      {touched.brandName && errors.brandName ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.brandName as string}</Text> : null}
      <Field label='Tagline' value={values.tagline} onChange={(v) => setFieldValue("tagline", v)} placeholder='"Goa&apos;s premier paragliding & water sports hub"' required />
      <Field label="About / description" value={values.description} onChange={(v) => setFieldValue("description", v)} placeholder="Tell adventurers about your experience, certifications, safety record…" multiline required />

      <SectionLabel label="Contact details" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ width: 80 }}><Field label="Code" value={values.countryCode} onChange={(v) => setFieldValue("countryCode", v)} /></View>
        <View style={{ flex: 1 }}>
          <Field label="Mobile" value={values.mobile} onChange={(v) => setFieldValue("mobile", v)} placeholder="96660 12345" keyboardType="phone-pad" required
            rightEl={<View style={{ backgroundColor: C.greenBg, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 }}><Text style={{ fontSize: 9, fontWeight: "700", color: C.green }}>✓ OTP</Text></View>} />
        </View>
      </View>
      {touched.mobile && errors.mobile ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.mobile as string}</Text> : null}
      {/* WhatsApp */}
      <ToggleRow
        label="WhatsApp same as phone"
        sub="Uses the mobile number entered above"
        value={whatsappSame}
        onChange={toggleWhatsapp}
      />
      {!whatsappSame && (
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <View style={{ width: 80 }}>
            <TouchableOpacity
              onPress={() => setWaCodeOpen(!waCodeOpen)}
              style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 10, minHeight: 42, justifyContent: "center", alignItems: "flex-start" }}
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
              placeholderTextColor="#B0AAC0"
              keyboardType="phone-pad"
              style={{ flex: 1, fontSize: 12, color: C.text, paddingVertical: 10 }}
            />
          </View>
        </View>
      )}
      
      <Field label="Email" value={values.email} onChange={(v) => setFieldValue("email", v)} placeholder="suraj@skyrush.in" keyboardType="email-address" required />
      {touched.email && errors.email ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.email as string}</Text> : null}
      <Field label="24-hr safety / emergency hotline" value={values.emergencyHotline} onChange={(v) => setFieldValue("emergencyHotline", v)} placeholder="Always-reachable number for active participants…" keyboardType="phone-pad" required />
      {touched.emergencyHotline && errors.emergencyHotline ? <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>{errors.emergencyHotline as string}</Text> : null}

      <SectionLabel label="Base location" />
      <Field label="Office / base address" value={values.baseAddress} onChange={(v) => setFieldValue("baseAddress", v)} placeholder="Baga Beach Rd, North Goa – 403516" required />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="City" value={values.city} onChange={(v) => setFieldValue("city", v)} placeholder="Goa" required /></View>
        <View style={{ flex: 1 }}><Field label="PIN" value={values.pinCode} onChange={(v) => setFieldValue("pinCode", v)} placeholder="403516" keyboardType="phone-pad" required /></View>
      </View>
      <Field label="GPS / pin on map" value={values.gpsCoordinates} onChange={(v) => setFieldValue("gpsCoordinates", v)} placeholder="📍 Tap to pin location on map…" />

      <SectionLabel label="Online presence" note="optional" />
      <Field label="Website" value={values.website} onChange={(v) => setFieldValue("website", v)} placeholder="https://www.skyrush.in" />
      <Field label="Instagram" value={values.instagram} onChange={(v) => setFieldValue("instagram", v)} placeholder="@skyrush_adventures" />
      <Field label="YouTube channel" value={values.youtube} onChange={(v) => setFieldValue("youtube", v)} placeholder="Channel URL for activity videos…" />

      <SectionLabel label="Operating hours & season" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Field label="Open from" value={values.openFrom} onChange={(v) => setFieldValue("openFrom", v)} /></View>
        <View style={{ flex: 1 }}><Field label="Close at" value={values.closeAt} onChange={(v) => setFieldValue("closeAt", v)} /></View>
      </View>
      <ToggleRow label="Open 7 days a week" sub="Including Sundays and public holidays" value={values.open7Days} onChange={(v) => setFieldValue("open7Days", v)} />
      <ToggleRow label="Seasonal operation only" sub="Activity available in specific months (set in Step 3)" value={values.seasonalOnly} onChange={(v) => setFieldValue("seasonalOnly", v)} />
    </ScrollView>
  );
}
