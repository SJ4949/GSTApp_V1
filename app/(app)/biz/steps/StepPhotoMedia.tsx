import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { PHOTO_HOSTEL_TABS, PHOTO_TABS, TAB_LABELS } from "../constants";
import { useListingForm } from "../form/ListingFormik";
import type { PhotoItem, PhotoTab } from "../types";

export default function StepPhotosMedia() {
  const { values, setFieldValue } = useListingForm();
  const isHostel = values.propertyType === "Hostel";
  const tabs = isHostel ? PHOTO_HOSTEL_TABS : PHOTO_TABS;
  const accentColor = isHostel ? "#0A6B6E" : "#E8A04A";
  const [activeTab, setActiveTab] = useState<PhotoTab>("Exterior");

  const pickImages = async (tab: PhotoTab, replaceIndex?: number) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: replaceIndex === undefined,
      quality: 0.8,
    });

    if (result.canceled) return;

    const existing = values.photos[tab] ?? [];
    const labelList = TAB_LABELS[tab] ?? [tab];

    if (replaceIndex !== undefined) {
      const updated = [...existing];
      updated[replaceIndex] = {
        uri: result.assets[0].uri,
        label: existing[replaceIndex]?.label || tab,
        isCover: existing[replaceIndex]?.isCover,
      };
      setFieldValue(`photos.${tab}`, updated);
    } else {
      const newPhotos: PhotoItem[] = result.assets.map((asset, i) => ({
        uri: asset.uri,
        label: labelList[(existing.length + i) % labelList.length],
        isCover: existing.length === 0 && i === 0 && tab === "Exterior",
      }));
      setFieldValue(`photos.${tab}`, [...existing, ...newPhotos]);
    }
  };

  const removePhoto = (tab: PhotoTab, index: number) => {
    const updated = (values.photos[tab] ?? []).filter((_, i) => i !== index);
    if (values.photos[tab][index]?.isCover && updated.length > 0) {
      updated[0].isCover = true;
    }
    setFieldValue(`photos.${tab}`, updated);
  };

  const setCover = (tab: PhotoTab, index: number) => {
    const updated = (values.photos[tab] ?? []).map((photo, i) => ({
      ...photo,
      isCover: i === index,
    }));
    setFieldValue(`photos.${tab}`, updated);
  };

  const currentPhotos = values.photos[activeTab] ?? [];
  const totalUploaded = Object.values(values.photos).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Hostel required photo set alert */}
      {isHostel && (
        <View
          className="flex-row items-start gap-[10px] rounded-[12px] px-[14px] py-[12px] mb-[14px]"
          style={{ backgroundColor: "#E6F4F4", borderWidth: 1, borderColor: "#0A6B6E" }}
        >
          <Text style={{ fontSize: 16 }}>📸</Text>
          <Text className="flex-1 text-[13px] leading-[18px]" style={{ color: "#0A6B6E" }}>
            <Text className="font-bold">Required hostel photo set:</Text>{" "}
            Exterior, Dorm interior (showing bunks), Common lounge, Shared
            kitchen, Bathroom/showers, Lockers room.
          </Text>
        </View>
      )}

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mb-[14px]"
      >
        <View className="flex-row gap-[8px]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = (values.photos[tab.key] ?? []).length;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                className="flex-row items-center gap-[6px] px-[14px] py-[8px] rounded-full border"
                style={{
                  backgroundColor: isActive ? (isHostel ? "#0A6B6E" : "#1e293b") : "#fff",
                  borderColor: isActive ? (isHostel ? "#0A6B6E" : "#1e293b") : "#e2e8f0",
                }}
              >
                <Text style={{ fontSize: 15 }}>{tab.emoji}</Text>
                <Text
                  className="text-[13px] font-semibold"
                  style={{ color: isActive ? "#fff" : "#475569" }}
                >
                  {tab.key}
                </Text>
                {count > 0 && (
                  <View
                    className="rounded-full w-[18px] h-[18px] items-center justify-center"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Text className="text-white text-[10px] font-bold">
                      {count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Plan notice */}
      <View
        className="rounded-[10px] px-[12px] py-[8px] mb-[14px] flex-row items-center gap-[6px]"
        style={{ backgroundColor: "#fff8f0", borderWidth: 1, borderColor: "#fdba74" }}
      >
        <Text className="text-orange-500 text-[13px] flex-1">
          <Text className="font-bold">Your Plan (Free):</Text> Up to 5 photos ·{" "}
          <Text className="text-orange-500 font-bold underline">
            Upgrade for 30
          </Text>
        </Text>
      </View>

      {/* Drop zone */}
      {currentPhotos.length === 0 && (
        <TouchableOpacity
          onPress={() => pickImages(activeTab)}
          className="border-2 border-dashed border-slate-300 rounded-[16px] items-center justify-center py-[32px] mb-[16px] bg-white"
        >
          <Text style={{ fontSize: 40 }}>📷</Text>
          <Text className="text-slate-700 font-bold text-[15px] mt-[10px]">
            Drag & drop or choose photos
          </Text>
          <Text className="text-slate-400 text-[12px] mt-[4px]">
            JPG, PNG · Max 10MB each · Min 1280×720px
          </Text>
          <View
            className="mt-[16px] rounded-full px-[20px] py-[10px]"
            style={{ backgroundColor: isHostel ? "#0A6B6E" : "#1e293b" }}
          >
            <Text className="text-white font-semibold text-[14px]">
              Choose from Gallery
            </Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Uploaded photos grid */}
      {currentPhotos.length > 0 && (
        <>
          <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-[10px]">
            {activeTab} Photos ({currentPhotos.length} Uploaded)
          </Text>

          <View className="flex-row flex-wrap gap-[10px] mb-[14px]">
            {currentPhotos.map((photo, index) => (
              <View
                key={index}
                className="rounded-[12px] overflow-hidden"
                style={{ width: "47.5%", aspectRatio: 1 }}
              >
                <Image
                  source={{ uri: photo.uri }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
                <View className="absolute top-[8px] right-[8px] bg-slate-800/80 rounded-full px-[8px] py-[3px]">
                  <Text className="text-white text-[10px] font-semibold">
                    {photo.label}
                  </Text>
                </View>
                {photo.isCover && (
                  <View
                    className="absolute bottom-[8px] left-[8px] rounded-full px-[8px] py-[3px]"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Text className="text-white text-[10px] font-bold">
                      COVER
                    </Text>
                  </View>
                )}
                <View className="absolute top-[8px] left-[8px] gap-[4px]">
                  {!photo.isCover && (
                    <TouchableOpacity
                      onPress={() => setCover(activeTab, index)}
                      className="bg-white/90 rounded-full w-[26px] h-[26px] items-center justify-center"
                    >
                      <Feather name="star" size={13} color={accentColor} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => removePhoto(activeTab, index)}
                    className="bg-white/90 rounded-full w-[26px] h-[26px] items-center justify-center"
                  >
                    <Feather name="x" size={13} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => pickImages(activeTab)}
              className="rounded-[12px] border-2 border-dashed border-slate-300 bg-white items-center justify-center gap-[4px]"
              style={{ width: "47.5%", aspectRatio: 1 }}
            >
              <Feather name="plus" size={22} color="#94a3b8" />
              <Text className="text-slate-400 text-[13px]">Add photo</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Cover image tip */}
      <View className="flex-row items-start gap-[10px] bg-blue-50 border border-blue-200 rounded-[12px] px-[14px] py-[12px] mb-[14px]">
        <Text style={{ fontSize: 16 }}>💡</Text>
        <Text className="flex-1 text-blue-700 text-[13px]">
          First exterior photo is your{" "}
          <Text className="font-bold">cover image</Text>. Tap any photo to set
          as cover.
        </Text>
      </View>

      {/* Property Video Tour */}
      <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-[8px]">
        Video Tour{" "}
        <Text className="text-slate-400 normal-case tracking-normal font-normal">
          (optional)
        </Text>
      </Text>
      <View className="bg-white border border-slate-200 rounded-[12px] flex-row items-center px-[14px] gap-[8px] mb-[14px]">
        <Text style={{ fontSize: 16 }}>🎬</Text>
        <TextInput
          value={values.videoLink}
          onChangeText={(v) => setFieldValue("videoLink", v)}
          placeholder="Upload MP4 or paste YouTube link..."
          placeholderTextColor="#94a3b8"
          keyboardType="url"
          autoCapitalize="none"
          className="flex-1 text-slate-900 text-[14px] py-[13px]"
        />
      </View>

      {/* ★ NEW v4.0: Cover photo alt text */}
      <View
        className="flex-row items-start gap-[10px] rounded-[12px] px-[12px] py-[10px] mb-[10px]"
        style={{ backgroundColor: isHostel ? "#E6F4F4" : "#fff8f0", borderWidth: 1, borderColor: accentColor }}
      >
        <Text style={{ fontSize: 14 }}>♿</Text>
        <Text className="flex-1 text-[12px]" style={{ color: accentColor }}>
          Add a brief description for each photo so screen readers can describe
          them to visually impaired guests.
        </Text>
      </View>
      <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-[6px]">
        Cover Photo Alt Text{" "}
        <View className="inline">
          <Text className="bg-amber-100 text-amber-700 text-[9px] font-bold rounded px-1">★ NEW</Text>
        </View>
        {"  "}
        <Text className="text-slate-400 normal-case tracking-normal font-normal">
          optional · max 125 chars
        </Text>
      </Text>
      <TextInput
        value={values.coverAltText}
        onChangeText={(v) => setFieldValue("coverAltText", v)}
        placeholder={
          isHostel
            ? 'e.g. "Mountain-view exterior of Zostel Manali at dusk"'
            : 'e.g. "Grand entrance of hotel at sunset with palm trees"'
        }
        placeholderTextColor="#94a3b8"
        maxLength={125}
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[14px]"
      />
      <Text className="text-slate-400 text-[11px] text-right mt-[4px]">
        {(values.coverAltText ?? "").length} / 125 characters
      </Text>
    </ScrollView>
  );
}
