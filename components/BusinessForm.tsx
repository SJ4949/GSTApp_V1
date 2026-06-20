import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { useRouter, Link } from "expo-router";
import { Formik } from "formik";
import * as Yup from "yup";
import { useLoginMutation } from "@/store/authApiSlice";
import { getDeviceId } from "@/lib/deviceId";
import {
  defaultCredentials,
  isDefaultCredential,
} from "@/lib/defaultCredentials";

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function BusinessForm({
  onSuccess,
}: {
  onSuccess: (data: any) => void;
}) {
  const [login, { isLoading, isError, error }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  const handleLogin = async (values: any) => {
    try {
      if (isDefaultCredential("business", values.email, values.password)) {
        onSuccess({
          user: defaultCredentials.business.user,
          accessToken: defaultCredentials.business.accessToken,
        });
        return;
      }

      const deviceId = await getDeviceId();
      const result = await login({
        email: values.email,
        password: values.password,
        deviceId,
        type: "business",
      }).unwrap();

      console.log(result)

      // ✅ Log the result so you can confirm the exact response shape
      onSuccess(result?.data);

    } catch (err) {
      // ❌ Do NOT call onSuccess({}) here — it bypasses the token guard
      //    and silently prevents navigation from ever happening.
      console.error("Business login failed:", err);
    }
  };

  return (
    <Formik
      initialValues={{
        email: defaultCredentials.business.email,
        password: defaultCredentials.business.password,
      }}
      validationSchema={LoginSchema}
      onSubmit={handleLogin}
    >
      {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
        <>
          <TextInput
            className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 mt-2 text-slate-900 ${touched.email && errors.email ? "border-red-500" : "border-slate-300"
              } ${!(touched.email && errors.email) && "mb-[14px]"}`}
            placeholder="Business Email"
            placeholderTextColor="#94a3b8"
            onChangeText={handleChange("email")}
            onBlur={handleBlur("email")}
            value={values.email}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          {touched.email && errors.email && (
            <Text className="text-red-500 text-xs mt-1 mb-[14px] ml-1">{errors.email}</Text>
          )}

          <View className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 flex-row items-center ${touched.password && errors.password ? "border-red-500" : "border-slate-300"
            } ${!(touched.password && errors.password) && "mb-[12px]"}`}>
            <TextInput
              className="flex-1 text-slate-900 h-full"
              placeholder="Password"
              placeholderTextColor="#94a3b8"
              secureTextEntry={!showPassword}
              onChangeText={handleChange("password")}
              onBlur={handleBlur("password")}
              value={values.password}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather name={showPassword ? "eye" : "eye-off"} size={18} color="#94a3b8" />
            </TouchableOpacity>
          </View>
          {touched.password && errors.password && (
            <Text className="text-red-500 text-xs mt-1 mb-[12px] ml-1">{errors.password}</Text>
          )}

          {isError && (
            <Text className="text-red-500 text-xs mt-1 text-center">
              {/* @ts-ignore */}
              {error?.data?.message || "Invalid credentials. Please try again."}
            </Text>
          )}

          <Text className="self-end text-teal-500 font-bold text-[11px] mb-[14px]">
            Forgot Password?
          </Text>

          <TouchableOpacity
            className="h-[44px] rounded-[12px] bg-orange-600 justify-center items-center mb-11 shadow-lg flex-row disabled:opacity-70"
            onPress={() => handleSubmit()}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-base font-semibold">
                Business Login
              </Text>
            )}
          </TouchableOpacity>

          <View className="mt-[34px] flex-row justify-center items-center">
            <Text className="text-slate-500 text-[11px]">
              New to Get Set Travel?
            </Text>
            <Link href="/signup" asChild>
              <TouchableOpacity>
                <Text className="text-teal-500 font-bold text-[11px] ml-[4px]">
                  Create Account
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </>
      )}
    </Formik>
  );
}
