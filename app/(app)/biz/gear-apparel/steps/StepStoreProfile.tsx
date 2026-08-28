// Step 2: Store Profile & Contact
import React, { useState } from "react";
import { ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

function Field({ label, req, opt, value, onChangeText, placeholder, multiline, kbd }: any) {
  const C = useStepColors();
  return (
    <View style={{ marginBottom: 11 }}>
      <Text style={lbl(C)}>{label}{req && <Text style={{ color: C.amber }}> *</Text>}{opt && <Text style={{ color: C.muted, fontWeight: "400", textTransform: "none", fontSize: 9 }}> ({opt})</Text>}</Text>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.muted}
        keyboardType={kbd ?? "default"} multiline={multiline}
        style={[inp(C), multiline && { minHeight: 70, textAlignVertical: "top" }]} />
    </View>
  );
}

const COUNTRY_CODES_LIST = [
  { flag: "🇮🇳", code: "+91", country: "India" },
  { flag: "🇺🇸", code: "+1", country: "USA" },
  { flag: "🇬🇧", code: "+44", country: "UK" },
  { flag: "🇦🇪", code: "+971", country: "UAE" },
  { flag: "🇸🇬", code: "+65", country: "Singapore" },
  { flag: "🇨🇦", code: "+1", country: "Canada" },
  { flag: "🇦🇺", code: "+61", country: "Australia" },
];

export default function StepStoreProfile() {
  const C = useStepColors();
  const { values, setField } = useGAForm();
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [waCodeOpen, setWaCodeOpen] = useState(false);
  const [waCode, setWaCode] = useState(COUNTRY_CODES_LIST[0]);
  const [mobileCodeOpen, setMobileCodeOpen] = useState(false);
  const [mobileCode, setMobileCode] = useState(COUNTRY_CODES_LIST[0]);

  const toggleWhatsapp = (val: boolean) => {
    setWhatsappSame(val);
    if (val) setField("whatsapp", values.mobile);
    else setField("whatsapp", "");
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      {/* Logo */}
      <Text style={secDiv(C)}>Store logo / brand photo</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <View style={{ width: 68, height: 68, borderRadius: 14, backgroundColor: C.glass, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.border }}>
          <Text style={{ fontSize: 26 }}>🎒</Text>
        </View>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}>Brand logo or store photo</Text>
          <Text style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}>Square · min 400×400px</Text>
          <TouchableOpacity style={{ backgroundColor: C.forestMid, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 }}>
            <Text style={{ fontSize: 11, fontWeight: "500", color: "#fff" }}>Upload Logo</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Your <Text style={{ fontWeight: "700" }}>legal name</Text> is for verification. Your <Text style={{ fontWeight: "700" }}>store / brand name</Text> is what buyers see — e.g., 'Amit Malhotra' operates 'Summit Gear India'.</Text>
      </View>

      <Text style={secDiv(C)}>Store identity</Text>
      <Field label="Legal name / proprietor name" req value={values.legalName} onChangeText={(v: string) => setField("legalName", v)} placeholder="Amit Ramesh Malhotra" />
      <Field label="Store / brand name" req value={values.storeName} onChangeText={(v: string) => setField("storeName", v)} placeholder="Summit Gear India" />
      <Field label="Store tagline" req value={values.tagline} onChangeText={(v: string) => setField("tagline", v)} placeholder='"Gear up for every mountain, every season"' />
      <Field label="About the store" req opt="min 50 words" value={values.about} onChangeText={(v: string) => setField("about", v)} placeholder="Tell buyers about your brand, specialisations, quality certifications…" multiline />

      <Text style={secDiv(C)}>Contact details</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ width: 80 }}>
          <Text style={lbl(C)}>Code</Text>
          <TouchableOpacity
            onPress={() => setMobileCodeOpen(!mobileCodeOpen)}
            style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, height: 40, justifyContent: "center" }}
          >
            <Text style={{ fontSize: 12, color: C.text }}>{mobileCode.flag} {mobileCode.code}</Text>
          </TouchableOpacity>
          {mobileCodeOpen && (
            <View style={{ position: "absolute", top: 58, left: 0, width: 190, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, overflow: "hidden", zIndex: 200, elevation: 20 }}>
              {COUNTRY_CODES_LIST.map((c, i) => (
                <TouchableOpacity
                  key={c.country}
                  onPress={() => { setMobileCode(c); setMobileCodeOpen(false); }}
                  style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 9, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: C.border }}
                >
                  <Text style={{ fontSize: 16 }}>{c.flag}</Text>
                  <Text style={{ fontSize: 12, color: C.text, flex: 1 }}>{c.country}</Text>
                  <Text style={{ fontSize: 12, color: C.muted }}>{c.code}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
          <View style={{ flex: 1 }}>
            <Text style={lbl(C)}>Mobile *</Text>
            <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, height: 40 }}>
              <TextInput value={values.mobile} onChangeText={(v) => setField("mobile", v)} placeholder="97110 44567" placeholderTextColor={C.muted} style={{ flex: 1, fontSize: 12, color: C.text }} keyboardType="phone-pad" />
              <Text style={{ fontSize: 9, backgroundColor: C.greenBg, color: C.green, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, fontWeight: "600" }}>✓ OTP</Text>
            </View>
          </View>
      </View>
      {/* WhatsApp toggle */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: C.surface,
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
          trackColor={{ false: "#C0C8A8", true: C.forestMid }}
          thumbColor="#fff"
        />
      </View>
      {!whatsappSame && (
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
          <View style={{ width: 84 }}>
            <TouchableOpacity
              onPress={() => setWaCodeOpen(!waCodeOpen)}
              style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 10, height: 40, justifyContent: "center", flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Text style={{ fontSize: 14 }}>{waCode.flag}</Text>
              <Text style={{ fontSize: 12, color: C.text, fontWeight: "500" }}>{waCode.code}</Text>
              <Text style={{ fontSize: 9, color: C.muted }}>▼</Text>
            </TouchableOpacity>
            {waCodeOpen && (
              <View style={{ position: "absolute", top: 44, left: 0, width: 190, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, overflow: "hidden", zIndex: 200, elevation: 20 }}>
                {COUNTRY_CODES_LIST.map((c, i) => (
                  <TouchableOpacity
                    key={c.country}
                    onPress={() => { setWaCode(c); setWaCodeOpen(false); }}
                    style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 9, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: C.border, backgroundColor: waCode.country === c.country ? "#F5F8F0" : C.surface }}
                  >
                    <Text style={{ fontSize: 16 }}>{c.flag}</Text>
                    <Text style={{ fontSize: 12, color: C.text, flex: 1 }}>{c.country}</Text>
                    <Text style={{ fontSize: 12, color: C.muted }}>{c.code}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          <TextInput
            value={values.whatsapp}
            onChangeText={(v) => setField("whatsapp", v)}
            placeholder="WhatsApp number"
            placeholderTextColor={C.muted}
            style={{ flex: 1, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, fontSize: 12, color: C.text, height: 40 }}
            keyboardType="phone-pad"
          />
        </View>
      )}

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Email *</Text>
          <View style={[inp(C), { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }]}>
            <TextInput value={values.email} onChangeText={(v) => setField("email", v)} placeholder="amit@summitgear.in" placeholderTextColor={C.muted} style={{ flex: 1, fontSize: 12, color: C.text }} keyboardType="email-address" />
            <Text style={{ fontSize: 9, backgroundColor: C.greenBg, color: C.green, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, fontWeight: "600" }}>✓ Verified</Text>
          </View>
        </View>
      </View>
      <Field label="Customer support number" opt="optional" value={values.supportNumber} onChangeText={(v: string) => setField("supportNumber", v)} placeholder="Dedicated buyer support line…" />

      <Text style={secDiv(C)}>Business address</Text>
      <Field label="Address" req value={values.address} onChangeText={(v: string) => setField("address", v)} placeholder="12-B, Industrial Area Phase 2, Chandigarh" />
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}><Field label="City" req value={values.city} onChangeText={(v: string) => setField("city", v)} placeholder="Chandigarh" /></View>
        <View style={{ flex: 1 }}><Field label="PIN" req value={values.pin} onChangeText={(v: string) => setField("pin", v)} placeholder="160002" kbd="number-pad" /></View>
      </View>

      <Text style={secDiv(C)}>Online store links (where buyers can purchase)</Text>
      <Field label="Own website / store" value={values.website} onChangeText={(v: string) => setField("website", v)} placeholder="https://www.summitgear.in" />
      <Field label="Amazon India store URL" value={values.amazonUrl} onChangeText={(v: string) => setField("amazonUrl", v)} placeholder="https://www.amazon.in/stores/…" />
      <Field label="Flipkart store URL" value={values.flipkartUrl} onChangeText={(v: string) => setField("flipkartUrl", v)} placeholder="https://www.flipkart.com/seller/…" />
      <Field label="Other marketplace URLs" opt="Myntra, Meesho, Nykaa, etc." value={values.otherMarketplaceUrls} onChangeText={(v: string) => setField("otherMarketplaceUrls", v)} placeholder="Add other store links…" />

      <Text style={secDiv(C)}>Social media</Text>
      <Field label="Instagram" value={values.instagram} onChangeText={(v: string) => setField("instagram", v)} placeholder="@summitgearindia" />
      <Field label="YouTube / product videos" value={values.youtube} onChangeText={(v: string) => setField("youtube", v)} placeholder="Channel URL…" />
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
const inp = (C: StepColors) => ({ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text, minHeight: 38 });
