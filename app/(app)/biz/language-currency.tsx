import { NoteCard, SaveBar, SectionLabel } from "@/components/ui/FormKit";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LANGUAGES = [
  { id: "en", flag: "🇮🇳", name: "English", native: "English" },
  { id: "hi", flag: "🇮🇳", name: "Hindi", native: "हिंदी" },
  { id: "ta", flag: "🇮🇳", name: "Tamil", native: "தமிழ்" },
  { id: "te", flag: "🇮🇳", name: "Telugu", native: "తెలుగు" },
  { id: "kn", flag: "🇮🇳", name: "Kannada", native: "ಕನ್ನಡ" },
];

const CURRENCIES = [
  { id: "INR", code: "₹ INR", name: "Indian Rupee" },
  { id: "USD", code: "$ USD", name: "US Dollar" },
  { id: "EUR", code: "€ EUR", name: "Euro" },
];

type DropdownItem = { id: string };

function Dropdown<T extends DropdownItem>({
  items,
  selectedId,
  onSelect,
  renderSelected,
  renderItem,
}: {
  items: T[];
  selectedId: string;
  onSelect: (id: string) => void;
  renderSelected: (item: T) => React.ReactNode;
  renderItem: (item: T) => React.ReactNode;
}) {
  const { t } = useTheme();
  const [open, setOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ x: 0, y: 0, width: 0 });
  const triggerRef = useRef<View>(null);
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const selected = items.find((i) => i.id === selectedId);

  function openDropdown() {
    // Measure trigger position in the window so the Modal list can be
    // placed flush beneath it, regardless of scroll position
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      setDropdownPos({ x, y: y + height, width });
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
      setOpen(true);
    });
  }

  function closeDropdown() {
    Animated.timing(rotateAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setOpen(false);
  }

  function handleSelect(id: string) {
    onSelect(id);
    closeDropdown();
  }

  const arrowRotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View>
      {/* Trigger */}
      <TouchableOpacity
        ref={triggerRef}
        onPress={openDropdown}
        activeOpacity={0.8}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: t.surface,
          borderWidth: 1.5,
          borderColor: open ? t.accent : t.line,
          borderRadius: radius.md,
          borderBottomLeftRadius: open ? 0 : radius.md,
          borderBottomRightRadius: open ? 0 : radius.md,
          padding: 11,
        }}
      >
        {selected ? renderSelected(selected) : null}
        <Animated.Text
          style={{
            fontSize: 11,
            color: t.muted,
            transform: [{ rotate: arrowRotation }],
          }}
        >
          ▼
        </Animated.Text>
      </TouchableOpacity>

      {/* Modal overlay — renders above the entire view tree */}
      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={closeDropdown}
      >
        {/* Dismiss on backdrop tap */}
        <TouchableWithoutFeedback onPress={closeDropdown}>
          <View style={{ flex: 1 }}>
            {/* Dropdown list positioned flush under the trigger */}
            <TouchableWithoutFeedback>
              <View
                style={{
                  position: "absolute",
                  top: dropdownPos.y,
                  left: dropdownPos.x,
                  width: dropdownPos.width,
                  backgroundColor: t.surface,
                  borderWidth: 1.5,
                  borderTopWidth: 0,
                  borderColor: t.accent,
                  borderBottomLeftRadius: radius.md,
                  borderBottomRightRadius: radius.md,
                  overflow: "hidden",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.18,
                  shadowRadius: 12,
                  elevation: 20,
                }}
              >
                {items
                  .filter((item) => item.id !== selectedId)
                  .map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => handleSelect(item.id)}
                      activeOpacity={0.7}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        padding: 11,
                        borderTopWidth: 1,
                        borderTopColor: t.lineSoft,
                        backgroundColor: t.surface,
                      }}
                    >
                      {renderItem(item)}
                    </TouchableOpacity>
                  ))}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

export default function LanguageCurrencyScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [lang, setLang] = useState("en");
  const [currency, setCurrency] = useState("INR");
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  // Hydrate saved preferences from settings.localePrefs.
  useEffect(() => {
    const prefs = profileData?.data?.settings?.localePrefs;
    if (!prefs) return;
    if (prefs.language) setLang(prefs.language);
    if (prefs.currency) setCurrency(prefs.currency);
  }, [profileData]);

  async function handleSave() {
    try {
      await updateProfile({
        settings: { localePrefs: { language: lang, currency } },
      }).unwrap();
      Alert.alert("Saved", "Language & currency preferences updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert("Save failed", err?.data?.message ?? "Please try again.");
    }
  }

  const langRow = (item: (typeof LANGUAGES)[number]) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text style={{ fontSize: 18 }}>{item.flag}</Text>
      <View>
        <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>{item.name}</Text>
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
          {item.native}
        </Text>
      </View>
    </View>
  );

  const currencyRow = (item: (typeof CURRENCIES)[number]) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Text style={{ fontSize: 12.5, fontFamily: font.displaySemi, color: t.text }}>
        {item.code}
      </Text>
      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>{item.name}</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1, backgroundColor: t.ground }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Language & Currency"
          subtitle="App display language and monetary format"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          <Reveal>
            <SectionLabel>Display Language</SectionLabel>
            <View style={{ marginBottom: 20 }}>
              <Dropdown
                items={LANGUAGES}
                selectedId={lang}
                onSelect={setLang}
                renderSelected={langRow}
                renderItem={langRow}
              />
            </View>
          </Reveal>

          <Reveal delay={motion.stagger}>
            <SectionLabel>Currency Display</SectionLabel>
            <View style={{ marginBottom: 20 }}>
              <Dropdown
                items={CURRENCIES}
                selectedId={currency}
                onSelect={setCurrency}
                renderSelected={currencyRow}
                renderItem={currencyRow}
              />
            </View>

            <NoteCard tone="accent" icon="card">
              Currency display only affects your dashboard view. All transactions and payouts are
              processed in INR.
            </NoteCard>

            <SaveBar onCancel={() => router.back()} onSave={handleSave} />
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
