import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFieldColors } from "../../(app)/personal/tokens";

export default function PersonalSignupStep1() {
  const C = useFieldColors();
  const inp = useInputStyle();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function handleNext() {
    if (!name.trim()) { Alert.alert("Required", "Please enter your full name."); return; }
    if (!email.trim() || !email.includes("@")) { Alert.alert("Required", "Please enter a valid email."); return; }
    if (password.length < 6) { Alert.alert("Required", "Password must be at least 6 characters."); return; }
    if (password !== confirm) { Alert.alert("Mismatch", "Passwords do not match."); return; }
    if (!agreed) { Alert.alert("Required", "Please accept the Terms of Service & Privacy Policy."); return; }

    router.push({
      pathname: "/(auth)/personal-signup/step2",
      params: { name: name.trim(), email: email.trim().toLowerCase(), password, phone: phone.trim() },
    });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.coral} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Hero Header */}
          <View style={{ paddingVertical: 36, paddingHorizontal: 24, alignItems: "center", backgroundColor: C.coral }}>
            <Text style={{ fontSize: 44, marginBottom: 8 }}>🏝️</Text>
            <Text style={{ fontSize: 24, fontWeight: "700", color: "#fff", marginBottom: 4 }}>StayDirect</Text>
            <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>Create your traveller account</Text>
          </View>

          {/* Progress dots */}
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, paddingVertical: 12 }}>
            <View style={{ width: 24, height: 8, borderRadius: 4, backgroundColor: C.coral }} />
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.border }} />
          </View>
          <Text style={{ fontSize: 10, fontWeight: "600", color: C.muted, textAlign: "center", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>
            Step 1 of 2 — Your Details
          </Text>

          {/* Form */}
          <View style={{ padding: 16 }}>
            <Field label="Full Name *">
              <TextInput
                value={name}
                onChangeText={setName}
                style={inp}
                placeholder="Aarav Mehta"
                placeholderTextColor={C.muted}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </Field>

            <Field label="Email Address *">
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={inp}
                placeholder="aarav@email.com"
                placeholderTextColor={C.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </Field>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Field label="Password *">
                  <View style={{ position: "relative" }}>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      style={inp}
                      placeholder="Min 6 chars"
                      placeholderTextColor={C.muted}
                      secureTextEntry={!showPass}
                      returnKeyType="next"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPass((p) => !p)}
                      style={{ position: "absolute", right: 8, top: 9 }}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={{ fontSize: 10, color: C.muted }}>{showPass ? "Hide" : "Show"}</Text>
                    </TouchableOpacity>
                  </View>
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Confirm *">
                  <View style={{ position: "relative" }}>
                    <TextInput
                      value={confirm}
                      onChangeText={setConfirm}
                      style={[inp, confirm && { borderColor: confirm === password ? C.green : C.coral }]}
                      placeholder="Re-enter"
                      placeholderTextColor={C.muted}
                      secureTextEntry={!showConfirm}
                      returnKeyType="next"
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirm((p) => !p)}
                      style={{ position: "absolute", right: 8, top: 9 }}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={{ fontSize: 10, color: C.muted }}>{showConfirm ? "Hide" : "Show"}</Text>
                    </TouchableOpacity>
                  </View>
                </Field>
              </View>
            </View>

            <Field label="Phone Number (optional)">
              <View style={{ flexDirection: "row", gap: 6 }}>
                <View style={[inp, { width: 56, justifyContent: "center" }]}>
                  <Text style={{ fontSize: 12, color: C.text }}>+91</Text>
                </View>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  style={[inp, { flex: 1 }]}
                  placeholder="98765 43210"
                  placeholderTextColor={C.muted}
                  keyboardType="phone-pad"
                  maxLength={10}
                  returnKeyType="done"
                />
              </View>
            </Field>

            {/* Terms */}
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 16 }}
              onPress={() => setAgreed(!agreed)}
              activeOpacity={0.7}
            >
              <View style={{
                width: 16, height: 16, borderRadius: 3, borderWidth: 1.5, marginTop: 2,
                borderColor: agreed ? C.coral : C.border,
                backgroundColor: agreed ? C.coral : "#fff",
                alignItems: "center", justifyContent: "center",
              }}>
                {agreed && <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>✓</Text>}
              </View>
              <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16, flex: 1 }}>
                I agree to the <Text style={{ color: C.coral }}>Terms of Service</Text> &{" "}
                <Text style={{ color: C.coral }}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleNext}
              style={{ backgroundColor: C.coral, borderRadius: 12, padding: 13, alignItems: "center", marginBottom: 12 }}
              activeOpacity={0.85}
            >
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}>Next: Travel Preferences →</Text>
            </TouchableOpacity>

            <Text style={{ textAlign: "center", fontSize: 11, color: C.muted }}>
              Already have an account?{" "}
              <Text style={{ color: C.coral, fontWeight: "600" }} onPress={() => router.replace("/(auth)/signin")}>
                Sign In
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const C = useFieldColors();
  return (
    <View style={{ marginBottom: 11 }}>
      <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 4 }}>
        {label}
      </Text>
      {children}
    </View>
  );
}

function useInputStyle(): any {
  const C = useFieldColors();
  return {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12,
    color: C.text,
    minHeight: 36,
  };
}
