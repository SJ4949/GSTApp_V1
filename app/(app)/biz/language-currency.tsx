import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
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
import { C } from "../dashboard/tokens";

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

function Dropdown({ items, selectedId, onSelect, renderSelected, renderItem }) {
  const [open, setOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ x: 0, y: 0, width: 0 });
  const triggerRef = useRef(null);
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

  function handleSelect(id) {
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
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: open ? C.amber : C.border,
          borderRadius: 10,
          borderBottomLeftRadius: open ? 0 : 10,
          borderBottomRightRadius: open ? 0 : 10,
          padding: 11,
        }}
      >
        {renderSelected(selected)}
        <Animated.Text
          style={{
            fontSize: 11,
            color: C.muted,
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
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderTopWidth: 0,
                  borderColor: C.amber,
                  borderBottomLeftRadius: 10,
                  borderBottomRightRadius: 10,
                  overflow: "hidden",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.12,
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
                        borderTopColor: C.border,
                        backgroundColor: "#fff",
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
  const [lang, setLang] = useState("en");
  const [currency, setCurrency] = useState("INR");

  function handleSave() {
    Alert.alert("Saved", "Language & currency preferences updated.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "rgba(255,255,255,0.12)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                Language & Currency
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                App display language and monetary format
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          {/* Language */}
          <Text style={secDiv}>Display Language</Text>
          <View style={{ marginBottom: 20 }}>
            <Dropdown
              items={LANGUAGES}
              selectedId={lang}
              onSelect={setLang}
              renderSelected={(item) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{item.flag}</Text>
                  <View>
                    <Text
                      style={{ fontSize: 12, fontWeight: "500", color: C.text }}
                    >
                      {item.name}
                    </Text>
                    <Text style={{ fontSize: 10, color: C.muted }}>
                      {item.native}
                    </Text>
                  </View>
                </View>
              )}
              renderItem={(item) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{item.flag}</Text>
                  <View>
                    <Text
                      style={{ fontSize: 12, fontWeight: "500", color: C.text }}
                    >
                      {item.name}
                    </Text>
                    <Text style={{ fontSize: 10, color: C.muted }}>
                      {item.native}
                    </Text>
                  </View>
                </View>
              )}
            />
          </View>

          {/* Currency */}
          <Text style={[secDiv, { marginTop: 4 }]}>Currency Display</Text>
          <View style={{ marginBottom: 20 }}>
            <Dropdown
              items={CURRENCIES}
              selectedId={currency}
              onSelect={setCurrency}
              renderSelected={(item) => (
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "700", color: C.text }}
                  >
                    {item.code}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {item.name}
                  </Text>
                </View>
              )}
              renderItem={(item) => (
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "700", color: C.text }}
                  >
                    {item.code}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {item.name}
                  </Text>
                </View>
              )}
            />
          </View>

          {/* Info banner */}
          <View
            style={{
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 13 }}>ℹ️</Text>
            <Text
              style={{ fontSize: 10, color: C.blue, lineHeight: 15, flex: 1 }}
            >
              Currency display only affects your dashboard view. All
              transactions and payouts are processed in INR.
            </Text>
          </View>

          {/* Actions */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                flex: 1,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{ fontSize: 12, fontWeight: "500", color: "#5A5050" }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Save
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const secDiv = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
} as any;
