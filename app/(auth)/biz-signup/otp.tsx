import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStepColors } from "@/theme/stepColors";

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

export default function BizSignupOTP() {
  const C = useStepColors();
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(42);
  const refs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  function handleDigit(val: string, idx: number) {
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) refs.current[idx + 1]?.focus();
  }

  function handleVerify() {
    router.push("/(auth)/biz-signup/step2" as any);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.surface }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View
        style={{
          backgroundColor: C.ink,
          paddingHorizontal: 20,
          paddingTop: 30,
          paddingBottom: 24,
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 32, marginBottom: 8 }}>📲</Text>
        <Text
          style={{
            fontSize: 22,
            fontWeight: "700",
            color: "#fff",
            marginBottom: 4,
          }}
        >
          Verify Mobile
        </Text>
        <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
          OTP sent to +91 98765 43210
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
          marginBottom: 20,
        }}
      >
        Step 1 of 5 — Verify Mobile
      </Text>

      <View style={{ paddingHorizontal: 20 }}>
        <Text
          style={{
            fontSize: 13,
            color: C.text,
            textAlign: "center",
            marginBottom: 4,
          }}
        >
          Enter the 6-digit OTP sent to
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: C.navy,
            textAlign: "center",
            marginBottom: 16,
          }}
        >
          +91 98765 43210
        </Text>

        {/* OTP boxes */}
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={(r) => {
                refs.current[i] = r;
              }}
              value={digit}
              onChangeText={(v) => handleDigit(v, i)}
              keyboardType="number-pad"
              maxLength={1}
              style={{
                width: 44,
                height: 52,
                borderRadius: 10,
                borderWidth: 2,
                borderColor: digit
                  ? C.amber
                  : otp.slice(0, i).every(Boolean) && !otp[i]
                    ? C.amber
                    : C.border,
                backgroundColor: digit ? C.amberLight : C.surface,
                fontSize: 18,
                fontWeight: "600",
                color: C.navy,
                textAlign: "center",
              }}
            />
          ))}
        </View>

        <Text
          style={{
            textAlign: "center",
            fontSize: 11,
            color: C.muted,
            marginBottom: 12,
          }}
        >
          {timer > 0 ? (
            <>
              Resend OTP in{" "}
              <Text style={{ fontWeight: "600", color: C.navy }}>{timer}s</Text>
            </>
          ) : (
            <TouchableOpacity onPress={() => setTimer(42)}>
              <Text style={{ color: C.amber, fontWeight: "600" }}>
                Resend OTP
              </Text>
            </TouchableOpacity>
          )}
        </Text>

        <View
          style={{
            backgroundColor: C.greenBg,
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 13 }}>📧</Text>
          <Text
            style={{ fontSize: 10, color: C.green, flex: 1, lineHeight: 15 }}
          >
            An email verification link has also been sent to
            hello@yourbusiness.com. Please verify within 24h.
          </Text>
        </View>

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
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>
              Back
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleVerify}
            style={{
              flex: 1,
              backgroundColor: C.amber,
              borderRadius: 10,
              padding: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
              Verify OTP
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
