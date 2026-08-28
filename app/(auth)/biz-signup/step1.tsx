import { useRegisterMutation } from "@/store/authApiSlice";
import { setCredentials } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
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
import { StepColors, useStepColors } from "@/theme/stepColors";

function StepDots({ current, total }: { current: number; total: number }) {
  const C = useStepColors();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 10,
      }}
    >
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            height: 8,
            borderRadius: 4,
            backgroundColor:
              i < current ? C.green : i === current ? C.amber : C.border,
            width: i === current ? 24 : 8,
          }}
        />
      ))}
    </View>
  );
}

export default function BizSignupStep1() {
  const C = useStepColors();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const [bizName, setBizName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed] = useState(false);

  async function handleContinue() {
    if (!agreed) { Alert.alert("Required", "Please accept the Terms of Service."); return; }
    if (!bizName.trim()) { Alert.alert("Required", "Business name is required."); return; }
    if (!ownerName.trim()) { Alert.alert("Required", "Owner name is required."); return; }
    if (!email.trim() || !email.includes("@")) { Alert.alert("Required", "Enter a valid email."); return; }
    if (!phone.trim() || phone.length < 10) { Alert.alert("Required", "Enter a 10-digit mobile number."); return; }
    if (password.length < 6) { Alert.alert("Required", "Password must be at least 6 characters."); return; }
    if (password !== confirm) { Alert.alert("Mismatch", "Passwords do not match."); return; }

    try {
      const result = await register({
        name: bizName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim(),
        type: "business",
        deviceId: "app",
      }).unwrap();

      const payload = result?.data ?? result;
      const user = payload?.user ?? payload;
      const token = payload?.accessToken ?? payload?.token;
      const refreshToken = payload?.refreshToken ?? null;
      const auth = { user, token, userType: "business" as const, refreshToken };

      dispatch(setCredentials(auth));
      await AsyncStorage.setItem("gst_auth_user", JSON.stringify(auth));

      router.push({
        pathname: "/(auth)/biz-signup/step2" as any,
        params: { bizName: bizName.trim(), email: email.trim().toLowerCase() },
      });
    } catch (err: any) {
      const isFetchError = err?.status === "FETCH_ERROR";
      const msg = isFetchError
        ? "Cannot reach server. Make sure your phone is on the same Wi-Fi as your laptop and the backend is running."
        : (err?.data?.message ?? err?.data?.error ?? `Registration failed (${err?.status ?? "unknown error"}). Please try again.`);
      Alert.alert("Error", msg);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.surface }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View
          style={{
            backgroundColor: C.ink,
            paddingHorizontal: 20,
            paddingTop: 30,
            paddingBottom: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 32, marginBottom: 8 }}>🏔️</Text>
          <Text
            style={{
              fontSize: 22,
              fontWeight: "700",
              color: "#fff",
              marginBottom: 4,
            }}
          >
            GST Travel
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            Business Account Registration
          </Text>
        </View>

        <StepDots current={0} total={5} />
        <Text
          style={{
            fontSize: 10,
            fontWeight: "600",
            color: C.muted,
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: 0.8,
            marginBottom: 12,
          }}
        >
          Step 1 of 5 — Basic Info
        </Text>

        <View style={{ paddingHorizontal: 20, paddingBottom: 24 }}>
          {[
            {
              label: "Business Name",
              val: bizName,
              set: setBizName,
              ph: "e.g. Himalayan Ventures",
            },
            {
              label: "Owner / Contact Name",
              val: ownerName,
              set: setOwnerName,
              ph: "Your full name",
            },
            {
              label: "Business Email",
              val: email,
              set: setEmail,
              ph: "hello@yourbusiness.com",
              kb: "email-address",
            },
            {
              label: "Password",
              val: password,
              set: setPassword,
              ph: "Min 8 chars, 1 number, 1 symbol",
              secure: true,
            },
            {
              label: "Confirm Password",
              val: confirm,
              set: setConfirm,
              ph: "Re-enter password",
              secure: true,
            },
          ].map((f) => (
            <View key={f.label} style={{ marginBottom: 11 }}>
              <Text style={lbl(C)}>
                {f.label} <Text style={{ color: C.amber }}>*</Text>
              </Text>
              <TextInput
                value={f.val}
                onChangeText={f.set}
                style={inp(C)}
                placeholder={f.ph}
                placeholderTextColor={C.muted}
                keyboardType={(f as any).kb || "default"}
                secureTextEntry={(f as any).secure}
              />
            </View>
          ))}

          {/* Phone with country code */}
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>
              Mobile Number <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <View
                style={{
                  backgroundColor: C.surface,
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontSize: 12, fontWeight: "600", color: C.navy }}
                >
                  🇮🇳 +91
                </Text>
              </View>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                style={[inp(C), { flex: 1 }]}
                placeholder="10-digit mobile"
                placeholderTextColor={C.muted}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
          </View>

          {/* Terms */}
          <TouchableOpacity
            onPress={() => setAgreed((p) => !p)}
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <View
              style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                borderWidth: 1.5,
                borderColor: agreed ? C.amber : C.border,
                backgroundColor: agreed ? C.amber : "transparent",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 1,
              }}
            >
              {agreed && <Text style={{ fontSize: 9, color: "#fff" }}>✓</Text>}
            </View>
            <Text
              style={{ fontSize: 10, color: C.muted, lineHeight: 15, flex: 1 }}
            >
              I agree to the{" "}
              <Text style={{ color: C.amber }}>Terms of Service</Text> and{" "}
              <Text style={{ color: C.amber }}>Privacy Policy</Text>
            </Text>
          </TouchableOpacity>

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
                style={{ fontSize: 12, fontWeight: "500", color: C.muted }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleContinue}
              disabled={isLoading}
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
                opacity: agreed && !isLoading ? 1 : 0.5,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                {isLoading ? "Creating…" : "Continue"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const lbl = (C: StepColors) => ({
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 4,
});
const inp = (C: StepColors) => ({
  backgroundColor: C.surface,
  borderWidth: 1.5,
  borderColor: C.border,
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 9,
  fontSize: 12,
  color: C.text,
  minHeight: 36,
});
