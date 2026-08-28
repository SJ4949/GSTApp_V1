import { Field, LinkRow, NoteCard, SaveBar, SectionLabel } from "@/components/ui/FormKit";
import { IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ContactField = {
  id: string;
  icon: IconName;
  type: string;
  value: string;
  editable: boolean;
  warn?: boolean;
};

export default function ContactDetailsScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [contacts, setContacts] = useState<ContactField[]>([
    {
      id: "phone",
      icon: "phone",
      type: "Primary Phone",
      value: "",
      editable: true,
      warn: true,
    },
    {
      id: "email",
      icon: "messages",
      type: "Business Email",
      value: "",
      editable: true,
    },
    {
      id: "whatsapp",
      icon: "whatsapp",
      type: "WhatsApp Number",
      value: "",
      editable: true,
    },
    {
      id: "website",
      icon: "website",
      type: "Website URL",
      value: "",
      editable: true,
    },
  ]);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pin, setPin] = useState("");

  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  // Hydrate from the saved profile: phone lives on the user row,
  // the rest under settings.contactDetails.
  useEffect(() => {
    const p = profileData?.data;
    if (!p) return;
    const cd = p.settings?.contactDetails ?? {};
    setContacts((prev) =>
      prev.map((c) => {
        if (c.id === "phone" && (cd.phone || p.phone)) return { ...c, value: cd.phone ?? p.phone };
        if (c.id === "email" && (cd.email || p.email)) return { ...c, value: cd.email ?? p.email };
        if (c.id === "whatsapp" && cd.whatsapp) return { ...c, value: cd.whatsapp };
        if (c.id === "website" && cd.website != null) return { ...c, value: cd.website };
        return c;
      })
    );
    if (cd.address) {
      if (cd.address.street != null) setStreet(cd.address.street);
      if (cd.address.city != null) setCity(cd.address.city);
      if (cd.address.state != null) setState(cd.address.state);
      if (cd.address.pin != null) setPin(cd.address.pin);
    }
  }, [profileData]);

  function handleEdit(id: string) {
    const field = contacts.find((c) => c.id === id);
    Alert.alert(
      `Edit ${field?.type}`,
      field?.warn
        ? "Changing phone will trigger OTP re-verification."
        : "Enter the new value.",
      [{ text: "OK" }],
    );
  }

  async function handleSave() {
    const get = (id: string) => contacts.find((c) => c.id === id)?.value ?? "";
    try {
      await updateProfile({
        phone: get("phone"),
        settings: {
          contactDetails: {
            phone: get("phone"),
            email: get("email"),
            whatsapp: get("whatsapp"),
            website: get("website"),
            address: { street, city, state, pin },
          },
        },
      }).unwrap();
      Alert.alert("Saved", "Contact details updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert("Save failed", err?.data?.message ?? "Please try again.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1, backgroundColor: t.ground }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Contact Details"
          subtitle="Phone, email, WhatsApp, website"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          {/* Contact rows */}
          {contacts.map((c, i) => (
            <Reveal key={c.id} delay={motion.stagger * (i * 0.4)}>
              <LinkRow
                icon={c.icon}
                label={c.type}
                value={c.value || `Add ${c.type.toLowerCase()}`}
                muted={!c.value}
                actionLabel={c.value ? "Edit" : "Add"}
                onPress={() => handleEdit(c.id)}
              />
              {c.warn && (
                <NoteCard tone="warm" icon="notifications">
                  Changing phone triggers OTP re-verification.
                </NoteCard>
              )}
            </Reveal>
          ))}

          <Reveal delay={motion.stagger * 2}>
            <SectionLabel>Business Address</SectionLabel>

            <Field label="Street / Area" required value={street} onChangeText={setStreet} />

            <View style={{ flexDirection: "row", gap: 8 }}>
              <Field label="City" value={city} onChangeText={setCity} style={{ flex: 1 }} />
              <Field label="State" value={state} onChangeText={setState} style={{ flex: 1 }} />
            </View>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <Field
                label="PIN Code"
                value={pin}
                onChangeText={setPin}
                keyboardType="number-pad"
                style={{ flex: 1 }}
              />
              <View style={{ flex: 1, marginBottom: 12 }}>
                <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.muted, marginBottom: 5 }}>
                  Country
                </Text>
                <View
                  style={{
                    backgroundColor: t.glass,
                    borderWidth: 1.5,
                    borderColor: t.line,
                    borderRadius: radius.md,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    justifyContent: "center",
                    minHeight: 42,
                  }}
                >
                  <Text style={{ fontSize: 13, fontFamily: font.bodyMedium, color: t.muted }}>
                    India 🇮🇳
                  </Text>
                </View>
              </View>
            </View>

            <SaveBar onCancel={() => router.back()} onSave={handleSave} />
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
