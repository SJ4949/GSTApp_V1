import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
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

export default function PersonalForm({
  onSuccess,
}: {
  onSuccess: (data: any) => void;
}) {
  const [login, { isLoading, isError, error }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (values: any) => {
    try {
      if (isDefaultCredential("personal", values.email, values.password)) {
        onSuccess({
          user: defaultCredentials.personal.user,
          token: defaultCredentials.personal.token,
        });
        return;
      }

      const deviceId = await getDeviceId();
      const result = await login({
        email: values.email,
        password: values.password,
        deviceId,
        type: "personal",
      }).unwrap();

      onSuccess(result?.data);
    } catch (err) {
      console.error("Personal login failed:", err);
    }
  };

  return (
    <Formik
      initialValues={{
        email: defaultCredentials.personal.email,
        password: defaultCredentials.personal.password,
      }}
      validationSchema={LoginSchema}
      onSubmit={handleLogin}
    >
      {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
        <>
          <TextInput
            className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 mt-2 text-slate-900 ${
              touched.email && errors.email ? "border-red-500" : "border-slate-300"
            } ${!(touched.email && errors.email) && "mb-[14px]"}`}
            placeholder="Email Address"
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

          <View
            className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 flex-row items-center ${
              touched.password && errors.password ? "border-red-500" : "border-slate-300"
            } ${!(touched.password && errors.password) && "mb-[12px]"}`}
          >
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
            className="h-[44px] rounded-[12px] bg-teal-500 justify-center items-center mb-[42px] shadow-lg flex-row disabled:opacity-70"
            onPress={() => handleSubmit()}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-[14px] font-semibold">
                Start Exploring
              </Text>
            )}
          </TouchableOpacity>

          <View className="mt-[34px] flex-row justify-center items-center">
            <Text className="text-slate-500 text-[11px]">
              New to Get Set Travel?
            </Text>
            <Text className="text-teal-500 font-bold text-[11px] ml-[4px]">
              Create Account
            </Text>
          </View>
        </>
      )}
    </Formik>
  );
}
