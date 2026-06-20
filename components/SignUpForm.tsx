import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { useRouter, Link } from "expo-router";
import { Formik } from "formik";
import * as Yup from "yup";
import { useRegisterMutation } from "@/store/authApiSlice";
import { getDeviceId } from "@/lib/deviceId";

const RegisterSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone: Yup.string().required("Phone number is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

export default function SignUpForm({
  type,
  onSuccess,
}: {
  type: "personal" | "business";
  onSuccess: (data: any) => void;
}) {
  const [register, { isLoading, isError, error }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleRegister = async (values: any, { resetForm }: any) => {
    try {
      const deviceId = await getDeviceId();
      const result = await register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        deviceId,
        type,
      }).unwrap();
      if (result) {
        router.push("/signin")
        resetForm()
      }
      onSuccess(result);
    } catch (err) {
      console.error("Register failed:", err);
    }
  };

  return (
    <Formik
      initialValues={{ name: "", email: "", phone: "", password: "" }}
      validationSchema={RegisterSchema}
      onSubmit={handleRegister}
    >
      {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
        <>
          <TextInput
            className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 mt-2 text-slate-900 ${touched.name && errors.name ? "border-red-500" : "border-slate-300"
              } ${!(touched.name && errors.name) && "mb-[14px]"}`}
            placeholder={type === "business" ? "Business Name" : "Full Name"}
            placeholderTextColor="#94a3b8"
            onChangeText={handleChange("name")}
            onBlur={handleBlur("name")}
            value={values.name}
          />
          {touched.name && errors.name && (
            <Text className="text-red-500 text-xs mt-1 mb-[14px] ml-1">{errors.name as string}</Text>
          )}

          <TextInput
            className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 text-slate-900 ${touched.email && errors.email ? "border-red-500" : "border-slate-300"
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
            <Text className="text-red-500 text-xs mt-1 mb-[14px] ml-1">{errors.email as string}</Text>
          )}

          <TextInput
            className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 text-slate-900 ${touched.phone && errors.phone ? "border-red-500" : "border-slate-300"
              } ${!(touched.phone && errors.phone) && "mb-[14px]"}`}
            placeholder="Phone Number"
            placeholderTextColor="#94a3b8"
            onChangeText={handleChange("phone")}
            onBlur={handleBlur("phone")}
            value={values.phone}
            keyboardType="phone-pad"
          />
          {touched.phone && errors.phone && (
            <Text className="text-red-500 text-xs mt-1 mb-[14px] ml-1">{errors.phone as string}</Text>
          )}

          <View className={`h-[44px] rounded-[12px] border px-[12px] bg-slate-100 flex-row items-center ${touched.password && errors.password ? "border-red-500" : "border-slate-300"
            } ${!(touched.password && errors.password) && "mb-[24px]"}`}>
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
            <Text className="text-red-500 text-xs mt-1 mb-[24px] ml-1">{errors.password as string}</Text>
          )}

          {isError && (
            <Text className="text-red-500 text-xs mt-1 mb-[14px] text-center">
              {/* @ts-ignore */}
              {error?.data?.message || "Registration failed. Please try again."}
            </Text>
          )}

          <TouchableOpacity
            className={`h-[44px] rounded-[12px] ${type === "business" ? "bg-orange-600" : "bg-teal-600"} justify-center items-center mb-11 shadow-lg flex-row disabled:opacity-70 mt-5`}
            onPress={() => handleSubmit()}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-base font-semibold">
                Sign Up
              </Text>
            )}
          </TouchableOpacity>

          <View className="mt-[20px] flex-row justify-center items-center">
            <Text className="text-slate-500 text-[11px]">
              Already have an account?
            </Text>
            <Link href="/signin" asChild>
              <TouchableOpacity>
                <Text className="text-teal-500 font-bold text-[11px] ml-[4px]">
                  Sign In
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </>
      )}
    </Formik>
  );
}
