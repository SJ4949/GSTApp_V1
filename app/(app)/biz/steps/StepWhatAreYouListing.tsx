import { Feather } from "@expo/vector-icons";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { HOSTEL_CATEGORIES, PROPERTY_TYPES } from "../constants";
import { useListingForm } from "../form/ListingFormik";

export default function StepWhatAreYouListing() {
  const { values, setFieldValue, errors, touched } = useListingForm();

  const isHostel = values.propertyType === "Hostel";
  const selectedHostelCat = HOSTEL_CATEGORIES.find(
    (c) => c.label === values.hostelCategory,
  );

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Property ID Banner */}
      <View
        className="flex-row items-center justify-between rounded-[12px] px-[16px] py-[12px] mb-[16px]"
        style={{
          backgroundColor: "#FFF8EE",
          borderWidth: 1,
          borderColor: "#F4C07A",
        }}
      >
        <View>
          <Text
            className="text-[10px] font-bold uppercase tracking-widest"
            style={{ color: "#C47E2A" }}
          >
            Your Unique Property ID
          </Text>
          <Text
            className="text-[15px] font-extrabold mt-[2px]"
            style={{ color: "#E8A04A" }}
          >
            {values.propertyId}
          </Text>
        </View>
        <TouchableOpacity
          className="rounded-[8px] px-[12px] py-[6px]"
          style={{ backgroundColor: "#E8A04A" }}
          onPress={() => {}}
        >
          <Text className="text-white text-[12px] font-bold">Copy ID</Text>
        </TouchableOpacity>
      </View>

      {/* Hostel info alert */}
      {isHostel && (
        <View
          className="flex-row items-start gap-[10px] rounded-[12px] px-[14px] py-[12px] mb-[14px]"
          style={{
            backgroundColor: "#E6F4F4",
            borderWidth: 1,
            borderColor: "#0A6B6E",
          }}
        >
          <Text style={{ fontSize: 16 }}>🛏️</Text>
          <Text
            className="flex-1 text-[13px] leading-[19px]"
            style={{ color: "#0A6B6E" }}
          >
            <Text className="font-bold">Hostel selected.</Text> Your flow is 11
            steps — includes a Dorm &amp; Bed Configuration screen (Step 5A) for
            each dormitory you add. Star rating is replaced with a Hostel
            Category below.
          </Text>
        </View>
      )}

      {/* Property type cards */}
      <View className="gap-[10px]">
        {PROPERTY_TYPES.map((type) => {
          const selected = values.propertyType === type.label;
          const isHostelCard = type.label === "Hostel";
          return (
            <TouchableOpacity
              key={type.label}
              onPress={() => {
                setFieldValue("propertyType", type.label);
                if (type.label !== "Hostel")
                  setFieldValue("hostelCategory", null);
                if (type.label === "Hostel") setFieldValue("starRating", 0);
              }}
              className={`flex-row items-center px-[14px] py-[14px] rounded-[14px] border ${
                selected && isHostelCard
                  ? "border-teal-600"
                  : selected
                    ? "border-orange-400 bg-orange-50"
                    : "border-slate-200 bg-white"
              }`}
              style={
                selected && isHostelCard
                  ? { backgroundColor: "#E6F4F4" }
                  : undefined
              }
            >
              <View
                className="w-[48px] h-[48px] rounded-[12px] items-center justify-center mr-[14px]"
                style={{
                  backgroundColor:
                    selected && isHostelCard ? "#B2D8D8" : "#fff8f0",
                }}
              >
                <Text style={{ fontSize: 26 }}>{type.emoji}</Text>
              </View>

              <View className="flex-1">
                <View className="flex-row items-center gap-[8px]">
                  <Text className="text-slate-900 font-bold text-[15px]">
                    {isHostelCard ? "Hostel / Backpacker" : type.label}
                  </Text>
                </View>
                <Text className="text-slate-500 text-[13px] mt-[2px]">
                  {type.desc}
                </Text>
              </View>

              <View
                className={`w-[22px] h-[22px] rounded-full border-[2px] items-center justify-center ${
                  selected
                    ? isHostelCard
                      ? "border-teal-600"
                      : "border-orange-400"
                    : "border-slate-300"
                }`}
              >
                {selected && (
                  <View
                    className="w-[11px] h-[11px] rounded-full"
                    style={{
                      backgroundColor: isHostelCard ? "#0A6B6E" : "#fb923c",
                    }}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Hostel Category — replaces star rating */}
      {isHostel && (
        <View className="mt-[28px]">
          <View className="flex-row items-center gap-[8px] mb-[12px]">
            <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">
              Hostel Category
            </Text>
            <Text className="text-red-500 text-[11px] font-bold">*</Text>
            <View className="flex-1 h-[1px] bg-slate-200 ml-[4px]" />
            <Text className="text-slate-400 text-[10px] uppercase tracking-wide">
              · replaces star rating
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-[10px]">
            {HOSTEL_CATEGORIES.map((cat) => {
              const active = values.hostelCategory === cat.label;
              return (
                <TouchableOpacity
                  key={cat.label}
                  onPress={() => setFieldValue("hostelCategory", cat.label)}
                  className={`flex-row items-center px-[12px] py-[9px] rounded-full border`}
                  style={{
                    minWidth: "47%",
                    backgroundColor: active ? "#0A6B6E" : "#fff",
                    borderColor: active ? "#0A6B6E" : "#cbd5e1",
                  }}
                >
                  <Text style={{ fontSize: 14 }}>{cat.emoji}</Text>
                  <Text
                    className="ml-[6px] text-[13px] font-semibold"
                    style={{ color: active ? "#fff" : "#334155" }}
                    numberOfLines={1}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedHostelCat && (
            <Text className="text-slate-500 text-[12px] mt-[10px] leading-[18px]">
              <Text className="font-semibold text-slate-700">
                {selectedHostelCat.label}
              </Text>
              {" — "}
              {selectedHostelCat.desc}
            </Text>
          )}

          {touched.hostelCategory && errors.hostelCategory && (
            <Text className="text-red-500 text-[12px] mt-[8px]">
              {errors.hostelCategory as string}
            </Text>
          )}

          {/* Info alert */}
          <View
            className="flex-row items-start gap-[10px] rounded-[12px] px-[14px] py-[12px] mt-[16px]"
            style={{
              backgroundColor: "#E6F4F4",
              borderWidth: 1,
              borderColor: "#0A6B6E",
            }}
          >
            <Text style={{ fontSize: 16 }}>ℹ️</Text>
            <Text className="flex-1 text-[13px]" style={{ color: "#0A6B6E" }}>
              Star rating is not used for hostels. Your Hostel Category badge
              will appear on your public listing and in guest search filters.
            </Text>
          </View>
        </View>
      )}

      {/* Star rating — hotel/homestay only */}
      {!isHostel && (
        <>
          <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mt-[24px] mb-[4px]">
            Star Category
          </Text>
          <Text className="text-slate-700 text-[13px] font-semibold mb-[10px]">
            Official Star Rating <Text className="text-red-500">*</Text>
          </Text>
          <View className="flex-row items-center gap-[6px] mb-[6px]">
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setFieldValue("starRating", star)}
              >
                <Feather
                  name="star"
                  size={28}
                  color={star <= values.starRating ? "#f59e0b" : "#d1d5db"}
                />
              </TouchableOpacity>
            ))}
            <Text className="text-slate-600 text-[14px] ml-[8px]">
              {values.starRating} Star
            </Text>
          </View>
          {touched.starRating && errors.starRating && (
            <Text className="text-red-500 text-[12px] mt-[4px]">
              {errors.starRating as string}
            </Text>
          )}
          <Text className="text-slate-400 text-[12px] mt-[4px] mb-[16px]">
            Select 0 for Unrated / Budget property
          </Text>

          {/* Chain / Brand affiliation */}
          <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-[6px]">
            Chain / Brand Affiliation{" "}
            <Text className="text-slate-400 normal-case tracking-normal font-normal">
              (optional)
            </Text>
          </Text>
          <TextInput
            value={values.chainBrand}
            onChangeText={(v) => setFieldValue("chainBrand", v)}
            placeholder="e.g. Marriott, Taj, IHG…"
            placeholderTextColor="#94a3b8"
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px] mb-[20px]"
          />

          {/* Info banner */}
          <View className="flex-row items-start gap-[10px] bg-blue-50 border border-blue-200 rounded-[12px] px-[14px] py-[12px]">
            <Feather
              name="info"
              size={16}
              color="#3b82f6"
              style={{ marginTop: 1 }}
            />
            <Text className="flex-1 text-blue-700 text-[13px]">
              Your star rating will be verified by our team. Misrepresentation
              may lead to listing suspension.
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
