// Language, region and currency for the personal account.
//
// Persisted into `profile.settings.personalLocale`. The list is the set the
// app actually ships copy and formatting for — it is deliberately short
// rather than a full ISO list nothing is translated into.

import { FieldHeader } from "@/components/ui/FieldHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ChoiceRow, Note, Row, SectionTitle, Toggle, useSettingsBag } from "./components/SettingsKit";
import { useFieldColors } from "./tokens";

const LANGUAGES = [
  { id: "en-IN", label: "English", sub: "India" },
  { id: "hi-IN", label: "हिन्दी", sub: "Hindi" },
  { id: "bn-IN", label: "বাংলা", sub: "Bengali" },
  { id: "mr-IN", label: "मराठी", sub: "Marathi" },
  { id: "ta-IN", label: "தமிழ்", sub: "Tamil" },
  { id: "te-IN", label: "తెలుగు", sub: "Telugu" },
];

const CURRENCIES = [
  { id: "INR", label: "Indian Rupee", sub: "₹ · INR" },
  { id: "USD", label: "US Dollar", sub: "$ · USD" },
  { id: "EUR", label: "Euro", sub: "€ · EUR" },
  { id: "GBP", label: "British Pound", sub: "£ · GBP" },
];

type Locale = { language: string; currency: string; metric: boolean };

const DEFAULTS: Locale = { language: "en-IN", currency: "INR", metric: true };

export default function LanguageRegionScreen() {
  const C = useFieldColors();
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  const [locale, setLocale] = useSettingsBag<Locale>(
    "personalLocale",
    DEFAULTS,
    profileData,
    updateProfile,
  );

  const languageLabel = LANGUAGES.find((l) => l.id === locale.language)?.label ?? "English";
  const currencyLabel = CURRENCIES.find((c) => c.id === locale.currency)?.label ?? "Indian Rupee";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader
        title="Language & region"
        sub={`${languageLabel} · ${currencyLabel}`}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        <SectionTitle>App language</SectionTitle>
        <Card>
          {LANGUAGES.map((l, i) => (
            <ChoiceRow
              key={l.id}
              label={l.label}
              sub={l.sub}
              selected={locale.language === l.id}
              onPress={() => setLocale({ language: l.id })}
              last={i === LANGUAGES.length - 1}
            />
          ))}
        </Card>

        <SectionTitle>Currency</SectionTitle>
        <Card>
          {CURRENCIES.map((c, i) => (
            <ChoiceRow
              key={c.id}
              label={c.label}
              sub={c.sub}
              selected={locale.currency === c.id}
              onPress={() => setLocale({ currency: c.id })}
              last={i === CURRENCIES.length - 1}
            />
          ))}
        </Card>

        <SectionTitle>Units</SectionTitle>
        <Card>
          <Row
            icon="map"
            tint={C.sky}
            bg={C.skyBg}
            label="Metric units"
            sub={locale.metric ? "Kilometres, metres, °C" : "Miles, feet, °F"}
            last
            right={<Toggle value={locale.metric} onChange={(v) => setLocale({ metric: v })} />}
          />
        </Card>

        <Note>
          Prices shown for listings are set by the business in their own
          currency. Changing yours converts what you see; it does not change
          what you are charged.
        </Note>
      </ScrollView>
    </SafeAreaView>
  );
}
