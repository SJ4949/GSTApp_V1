import CachedImage from "@/components/CachedImage";
import { DataIcon } from "@/components/ui/DataIcon";
import { Feather } from "@expo/vector-icons";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentToken } from "@/store/authSlice";
import { API_BASE_URL } from "@/lib/apiConfig";
import { PHOTO_HOSTEL_TABS, PHOTO_TABS, TAB_LABELS } from "../constants";
import { useListingForm } from "../form/ListingFormik";
import type { PhotoItem, PhotoTab } from "../types";
import { useStepColors } from "@/theme/stepColors";

const BASE_URL = API_BASE_URL;

export default function StepPhotosMedia() {
  const C = useStepColors();
  const { values, setFieldValue } = useListingForm();
  const token = useAppSelector(selectCurrentToken);
  const isHostel = values.propertyType === "Hostel";
  const tabs = isHostel ? PHOTO_HOSTEL_TABS : PHOTO_TABS;
  const accentColor = isHostel ? C.forest : C.amber;
  const [activeTab, setActiveTab] = useState<PhotoTab>("Exterior");
  const [uploadingTab, setUploadingTab] = useState<PhotoTab | null>(null);

  async function uploadToServer(localUri: string): Promise<string> {
    const compressed = await ImageManipulator.manipulateAsync(
      localUri,
      [{ resize: { width: 1200 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    );
    const formData = new FormData();
    formData.append("file", { uri: compressed.uri, name: "photo.jpg", type: "image/jpeg" } as any);
    const res = await fetch(`${BASE_URL}/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (!res.ok) return localUri; // fallback to local URI on failure
    const json = await res.json();
    return (json?.data?.url as string) ?? localUri;
  }

  const pickImages = async (tab: PhotoTab, replaceIndex?: number) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: replaceIndex === undefined,
      quality: 1,
    });

    if (result.canceled) return;

    const existing = values.photos[tab] ?? [];
    const labelList = TAB_LABELS[tab] ?? [tab];
    setUploadingTab(tab);

    try {
      if (replaceIndex !== undefined) {
        const serverUrl = await uploadToServer(result.assets[0].uri);
        const updated = [...existing];
        updated[replaceIndex] = {
          uri: serverUrl,
          label: existing[replaceIndex]?.label || tab,
          isCover: existing[replaceIndex]?.isCover,
        };
        setFieldValue(`photos.${tab}`, updated);
      } else {
        const newPhotos: PhotoItem[] = await Promise.all(
          result.assets.map(async (asset, i) => {
            const serverUrl = await uploadToServer(asset.uri);
            return {
              uri: serverUrl,
              label: labelList[(existing.length + i) % labelList.length],
              isCover: existing.length === 0 && i === 0 && tab === "Exterior",
            };
          })
        );
        setFieldValue(`photos.${tab}`, [...existing, ...newPhotos]);
      }
    } finally {
      setUploadingTab(null);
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
          style={{ backgroundColor: C.forestLight, borderWidth: 1, borderColor: C.forest }}
        >
          <Text style={{ fontSize: 16 }}>📸</Text>
          <Text className="flex-1 text-[13px] leading-[18px]" style={{ color: C.forest }}>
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
                  backgroundColor: isActive ? (isHostel ? C.forest : C.text) : "#fff",
                  borderColor: isActive ? (isHostel ? C.forest : C.text) : C.border,
                }}
              >
                <DataIcon glyph={tab.emoji} size={15} color={C.blue} />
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
        style={{ backgroundColor: C.amberLight, borderWidth: 1, borderColor: "#fdba74" }}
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
          disabled={uploadingTab === activeTab}
          className="border-2 border-dashed border-day-line dark:border-night-line rounded-[16px] items-center justify-center py-[32px] mb-[16px] bg-day-surface dark:bg-night-surface"
        >
          {uploadingTab === activeTab ? (
            <>
              <ActivityIndicator size="large" color={accentColor} />
              <Text className="text-day-muted dark:text-night-muted text-[13px] mt-[10px]">Uploading…</Text>
            </>
          ) : (
            <>
              <Text style={{ fontSize: 40 }}>📷</Text>
              <Text className="text-day-text dark:text-night-text font-bold text-[15px] mt-[10px]">
                Drag & drop or choose photos
              </Text>
              <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[4px]">
                JPG, PNG · Max 10MB each · Min 1280×720px
              </Text>
              <View
                className="mt-[16px] rounded-full px-[20px] py-[10px]"
                style={{ backgroundColor: isHostel ? C.forest : C.text }}
              >
                <Text className="text-white font-semibold text-[14px]">
                  Choose from Gallery
                </Text>
              </View>
            </>
          )}
        </TouchableOpacity>
      )}

      {/* Uploaded photos grid */}
      {currentPhotos.length > 0 && (
        <>
          <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest mb-[10px]">
            {activeTab} Photos ({currentPhotos.length} Uploaded)
          </Text>

          <View className="flex-row flex-wrap gap-[10px] mb-[14px]">
            {currentPhotos.map((photo, index) => (
              <View
                key={index}
                className="rounded-[12px] overflow-hidden"
                style={{ width: "47.5%", aspectRatio: 1 }}
              >
                <CachedImage
                  uri={photo.uri}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
                <View className="absolute top-[8px] right-[8px] bg-[#121A2E]/80 rounded-full px-[8px] py-[3px]">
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
                      className="bg-day-surface dark:bg-night-surface/90 rounded-full w-[26px] h-[26px] items-center justify-center"
                    >
                      <Feather name="star" size={13} color={accentColor} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => removePhoto(activeTab, index)}
                    className="bg-day-surface dark:bg-night-surface/90 rounded-full w-[26px] h-[26px] items-center justify-center"
                  >
                    <Feather name="x" size={13} color={C.red} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => pickImages(activeTab)}
              disabled={uploadingTab === activeTab}
              className="rounded-[12px] border-2 border-dashed border-day-line dark:border-night-line bg-day-surface dark:bg-night-surface items-center justify-center gap-[4px]"
              style={{ width: "47.5%", aspectRatio: 1 }}
            >
              {uploadingTab === activeTab
                ? <ActivityIndicator color={accentColor} />
                : <>
                    <Feather name="plus" size={22} color={C.faint} />
                    <Text className="text-day-faint dark:text-night-faint text-[13px]">Add photo</Text>
                  </>}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Cover image tip */}
      <View className="flex-row items-start gap-[10px] bg-day-accent-dim dark:bg-night-accent-dim border border-day-accent dark:border-night-accent rounded-[12px] px-[14px] py-[12px] mb-[14px]">
        <Text style={{ fontSize: 16 }}>💡</Text>
        <Text className="flex-1 text-day-accent dark:text-night-accent text-[13px]">
          First exterior photo is your{" "}
          <Text className="font-bold">cover image</Text>. Tap any photo to set
          as cover.
        </Text>
      </View>

      {/* Property Video Tour */}
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest mb-[8px]">
        Video Tour{" "}
        <Text className="text-day-faint dark:text-night-faint normal-case tracking-normal font-normal">
          (optional)
        </Text>
      </Text>
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px] gap-[8px] mb-[14px]">
        <Text style={{ fontSize: 16 }}>🎬</Text>
        <TextInput
          value={values.videoLink}
          onChangeText={(v) => setFieldValue("videoLink", v)}
          placeholder="Upload MP4 or paste YouTube link..."
          placeholderTextColor={C.faint}
          keyboardType="url"
          autoCapitalize="none"
          className="flex-1 text-day-text dark:text-night-text text-[14px] py-[13px]"
        />
      </View>

      {/* ★ NEW v4.0: Cover photo alt text */}
      <View
        className="flex-row items-start gap-[10px] rounded-[12px] px-[12px] py-[10px] mb-[10px]"
        style={{ backgroundColor: isHostel ? C.forestLight : C.amberLight, borderWidth: 1, borderColor: accentColor }}
      >
        <Text style={{ fontSize: 14 }}>♿</Text>
        <Text className="flex-1 text-[12px]" style={{ color: accentColor }}>
          Add a brief description for each photo so screen readers can describe
          them to visually impaired guests.
        </Text>
      </View>
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest mb-[6px]">
        Cover Photo Alt Text{" "}
        <View className="inline">
          <Text className="bg-day-warm-dim dark:bg-night-warm-dim text-day-warm dark:text-night-warm text-[9px] font-bold rounded px-1">★ NEW</Text>
        </View>
        {"  "}
        <Text className="text-day-faint dark:text-night-faint normal-case tracking-normal font-normal">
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
        placeholderTextColor={C.faint}
        maxLength={125}
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[14px]"
      />
      <Text className="text-day-faint dark:text-night-faint text-[11px] text-right mt-[4px]">
        {(values.coverAltText ?? "").length} / 125 characters
      </Text>
    </ScrollView>
  );
}
