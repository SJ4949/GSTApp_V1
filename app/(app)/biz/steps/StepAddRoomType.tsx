import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  Image,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  BED_TYPES,
  EXTRA_BED_OPTIONS,
  MAX_OCCUPANCY,
  NO_OF_BEDS,
  ROOM_AMENITIES,
  ROOM_CATEGORIES,
  ROOM_VIEWS,
  SIZE_UNITS,
  TOTAL_ROOMS_OPTIONS,
} from "../constants";
import { useListingForm } from "../form/ListingFormik";
import type { PhotoItem, RoomType } from "../types";

const DEFAULT_ROOM: RoomType = {
  id: Date.now().toString(),
  roomName: "",
  roomCategory: "Deluxe Room",
  roomDesc: "",
  bedType: "King Bed",
  noOfBeds: "1",
  maxOccupancy: "2 Adults",
  extraBed: "Yes (+₹800)",
  views: ["Sea View"],
  roomSize: "32",
  sizeUnit: "sqm",
  amenities: ["AC", "Smart TV", "Kettle", "Bathtub", "WiFi"],
  photos: [],
  totalRooms: "8 rooms",
  accessibleRoom: false,
};

export default function StepAddRoomType() {
  const { values, setFieldValue } = useListingForm();

  const isEditingExisting = values.roomTypes.length > 0;
  const currentRoom: RoomType = isEditingExisting
    ? values.roomTypes[0]
    : DEFAULT_ROOM;

  const [showBedType, setShowBedType] = useState(false);
  const [showNoOfBeds, setShowNoOfBeds] = useState(false);
  const [showOccupancy, setShowOccupancy] = useState(false);
  const [showExtraBed, setShowExtraBed] = useState(false);
  const [showSizeUnit, setShowSizeUnit] = useState(false);
  const [showTotalRooms, setShowTotalRooms] = useState(false);
  const [showCategory, setShowCategory] = useState(false);

  const updateRoom = (patch: Partial<RoomType>) => {
    const updated = { ...currentRoom, ...patch };
    if (isEditingExisting) {
      const newRoomTypes = [...values.roomTypes];
      newRoomTypes[0] = updated;
      setFieldValue("roomTypes", newRoomTypes);
    } else {
      setFieldValue("roomTypes", [updated]);
    }
  };

  const toggleView = (label: string) => {
    const current = currentRoom.views;
    updateRoom({
      views: current.includes(label)
        ? current.filter((v) => v !== label)
        : [...current, label],
    });
  };

  const toggleAmenity = (label: string) => {
    const current = currentRoom.amenities;
    updateRoom({
      amenities: current.includes(label)
        ? current.filter((a) => a !== label)
        : [...current, label],
    });
  };

  const pickPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    const newPhotos: PhotoItem[] = result.assets.map((asset, i) => ({
      uri: asset.uri,
      label: currentRoom.roomName || "Room",
      isCover: currentRoom.photos.length === 0 && i === 0,
    }));
    updateRoom({ photos: [...currentRoom.photos, ...newPhotos] });
  };

  const removePhoto = (index: number) => {
    const updated = currentRoom.photos.filter((_, i) => i !== index);
    if (currentRoom.photos[index]?.isCover && updated.length > 0) {
      updated[0].isCover = true;
    }
    updateRoom({ photos: updated });
  };

  const setCover = (index: number) => {
    const updated = currentRoom.photos.map((p, i) => ({
      ...p,
      isCover: i === index,
    }));
    updateRoom({ photos: updated });
  };

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Room Category — NEW v4.0 */}
      <FieldLabel label="Room Category" required />
      <TouchableOpacity
        onPress={() => setShowCategory(!showCategory)}
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between mb-[4px]"
      >
        <Text className="text-slate-900 text-[15px]">{currentRoom.roomCategory}</Text>
        <Feather name="chevron-down" size={15} color="#94a3b8" />
      </TouchableOpacity>
      {showCategory && (
        <DropdownList
          options={ROOM_CATEGORIES}
          selected={currentRoom.roomCategory}
          onSelect={(v) => {
            updateRoom({ roomCategory: v });
            setShowCategory(false);
          }}
        />
      )}
      <View className="mb-[12px]" />

      {/* Room Type Name */}
      <FieldLabel label="Room Type Name" required />
      <TextInput
        value={currentRoom.roomName}
        onChangeText={(v) => updateRoom({ roomName: v })}
        placeholder="e.g. Deluxe King Room"
        placeholderTextColor="#94a3b8"
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px] mb-[12px]"
      />

      {/* Room Description */}
      <FieldLabel label="Room Description" required />
      <TextInput
        value={currentRoom.roomDesc}
        onChangeText={(v) => updateRoom({ roomDesc: v })}
        placeholder="Spacious 32 sqm room with king bed, sea-facing balcony, marble bath..."
        placeholderTextColor="#94a3b8"
        multiline
        numberOfLines={3}
        textAlignVertical="top"
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[14px] mb-[12px]"
        style={{ minHeight: 80 }}
      />

      {/* Bed Type + No. of Beds */}
      <View className="flex-row gap-[10px] mb-[4px]">
        <View className="flex-1">
          <FieldLabel label="Bed Type" required />
          <TouchableOpacity
            onPress={() => { setShowBedType(!showBedType); setShowNoOfBeds(false); }}
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-slate-900 text-[15px]">{currentRoom.bedType}</Text>
            <Feather name="chevron-down" size={15} color="#94a3b8" />
          </TouchableOpacity>
        </View>
        <View style={{ width: 90 }}>
          <FieldLabel label="No. of Beds" />
          <TouchableOpacity
            onPress={() => { setShowNoOfBeds(!showNoOfBeds); setShowBedType(false); }}
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-slate-900 text-[15px]">{currentRoom.noOfBeds}</Text>
            <Feather name="chevron-down" size={15} color="#94a3b8" />
          </TouchableOpacity>
        </View>
      </View>
      {showBedType && (
        <DropdownList options={BED_TYPES} selected={currentRoom.bedType}
          onSelect={(v) => { updateRoom({ bedType: v }); setShowBedType(false); }} />
      )}
      {showNoOfBeds && (
        <DropdownList options={NO_OF_BEDS} selected={currentRoom.noOfBeds}
          onSelect={(v) => { updateRoom({ noOfBeds: v }); setShowNoOfBeds(false); }} />
      )}
      <View className="mb-[12px]" />

      {/* Max Occupancy + Extra Bed */}
      <View className="flex-row gap-[10px] mb-[4px]">
        <View className="flex-1">
          <FieldLabel label="Max Occupancy" required />
          <TouchableOpacity
            onPress={() => { setShowOccupancy(!showOccupancy); setShowExtraBed(false); }}
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-slate-900 text-[14px]" numberOfLines={1}>{currentRoom.maxOccupancy}</Text>
            <Feather name="chevron-down" size={15} color="#94a3b8" />
          </TouchableOpacity>
        </View>
        <View className="flex-1">
          <FieldLabel label="Extra Bed?" />
          <TouchableOpacity
            onPress={() => { setShowExtraBed(!showExtraBed); setShowOccupancy(false); }}
            className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-slate-900 text-[13px]" numberOfLines={1}>{currentRoom.extraBed}</Text>
            <Feather name="chevron-down" size={15} color="#94a3b8" />
          </TouchableOpacity>
        </View>
      </View>
      {showOccupancy && (
        <DropdownList options={MAX_OCCUPANCY} selected={currentRoom.maxOccupancy}
          onSelect={(v) => { updateRoom({ maxOccupancy: v }); setShowOccupancy(false); }} />
      )}
      {showExtraBed && (
        <DropdownList options={EXTRA_BED_OPTIONS} selected={currentRoom.extraBed}
          onSelect={(v) => { updateRoom({ extraBed: v }); setShowExtraBed(false); }} />
      )}
      <View className="mb-[12px]" />

      {/* ♿ Accessible Room Toggle — NEW v4.0 */}
      <View className="bg-white border border-slate-200 rounded-[14px] px-[16px] py-[14px] flex-row items-center gap-[12px] mb-[16px]">
        <Text style={{ fontSize: 22 }}>♿</Text>
        <View className="flex-1">
          <Text className="text-slate-800 font-bold text-[14px]">Accessible room</Text>
          <Text className="text-slate-400 text-[12px] mt-[2px]">
            Adapted for guests with mobility needs
          </Text>
        </View>
        <Switch
          value={currentRoom.accessibleRoom}
          onValueChange={(v) => updateRoom({ accessibleRoom: v })}
          trackColor={{ false: "#e2e8f0", true: "#f97316" }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Room View */}
      <FieldLabel label="Room View" required />
      <View className="flex-row flex-wrap gap-[8px] mb-[16px]">
        {ROOM_VIEWS.map((view) => {
          const selected = currentRoom.views.includes(view.label);
          return (
            <TouchableOpacity
              key={view.label}
              onPress={() => toggleView(view.label)}
              className={`flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border ${
                selected ? "bg-slate-800 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <Text style={{ fontSize: 14 }}>{view.emoji}</Text>
              <Text className={`text-[13px] font-semibold ${selected ? "text-white" : "text-slate-600"}`}>
                {view.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Room Size */}
      <FieldLabel label="Room Size" hint="(optional)" />
      <View className="flex-row gap-[10px] mb-[16px]">
        <TextInput
          value={currentRoom.roomSize}
          onChangeText={(v) => updateRoom({ roomSize: v })}
          placeholder="32"
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
          className="flex-1 bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] text-slate-900 text-[15px]"
        />
        <TouchableOpacity
          onPress={() => setShowSizeUnit(!showSizeUnit)}
          className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center gap-[6px]"
          style={{ minWidth: 90 }}
        >
          <Text className="text-slate-900 text-[15px]">{currentRoom.sizeUnit}</Text>
          <Feather name="chevron-down" size={15} color="#94a3b8" />
        </TouchableOpacity>
      </View>
      {showSizeUnit && (
        <DropdownList options={SIZE_UNITS} selected={currentRoom.sizeUnit}
          onSelect={(v) => { updateRoom({ sizeUnit: v as "sqm" | "sqft" }); setShowSizeUnit(false); }} />
      )}

      {/* Room Amenities */}
      <FieldLabel label="Room Amenities" />
      <View className="flex-row flex-wrap gap-[8px] mb-[20px]">
        {ROOM_AMENITIES.map((a) => {
          const selected = currentRoom.amenities.includes(a.label);
          return (
            <TouchableOpacity
              key={a.label}
              onPress={() => toggleAmenity(a.label)}
              className={`flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border ${
                selected ? "bg-slate-800 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <Text style={{ fontSize: 14 }}>{a.emoji}</Text>
              <Text className={`text-[13px] font-semibold ${selected ? "text-white" : "text-slate-600"}`}>
                {a.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Room Photos */}
      <FieldLabel label="Room Photos" />
      <View className="flex-row flex-wrap gap-[10px] mb-[20px]">
        {currentRoom.photos.map((photo, index) => (
          <View key={index} className="rounded-[12px] overflow-hidden" style={{ width: "47.5%", aspectRatio: 1 }}>
            <Image source={{ uri: photo.uri }} className="w-full h-full" resizeMode="cover" />
            {photo.isCover && (
              <View className="absolute bottom-[8px] left-[8px] bg-orange-400 rounded-full px-[8px] py-[3px]">
                <Text className="text-white text-[10px] font-bold">COVER</Text>
              </View>
            )}
            <View className="absolute top-[8px] left-[8px] gap-[4px]">
              {!photo.isCover && (
                <TouchableOpacity
                  onPress={() => setCover(index)}
                  className="bg-white/90 rounded-full w-[26px] h-[26px] items-center justify-center"
                >
                  <Feather name="star" size={13} color="#f97316" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => removePhoto(index)}
                className="bg-white/90 rounded-full w-[26px] h-[26px] items-center justify-center"
              >
                <Feather name="x" size={13} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <TouchableOpacity
          onPress={pickPhotos}
          className="rounded-[12px] border-2 border-dashed border-slate-300 bg-white items-center justify-center gap-[4px]"
          style={{ width: "47.5%", aspectRatio: 1 }}
        >
          <Feather name="plus" size={22} color="#94a3b8" />
          <Text className="text-slate-400 text-[13px]">Add photo</Text>
        </TouchableOpacity>
      </View>

      {/* Total Rooms */}
      <FieldLabel label="Total Rooms of This Type" required />
      <TouchableOpacity
        onPress={() => setShowTotalRooms(!showTotalRooms)}
        className="bg-white border border-slate-200 rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between mb-[4px]"
      >
        <Text className="text-slate-900 text-[15px]">{currentRoom.totalRooms}</Text>
        <Feather name="chevron-down" size={15} color="#94a3b8" />
      </TouchableOpacity>
      {showTotalRooms && (
        <DropdownList options={TOTAL_ROOMS_OPTIONS} selected={currentRoom.totalRooms}
          onSelect={(v) => { updateRoom({ totalRooms: v }); setShowTotalRooms(false); }} />
      )}
    </ScrollView>
  );
}

function FieldLabel({ label, required, hint }: { label: string; required?: boolean; hint?: string }) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[6px]">
      <Text className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">{label}</Text>
      {required && <Text className="text-red-500 text-[11px] font-bold">*</Text>}
      {hint && <Text className="text-slate-400 text-[11px]">{hint}</Text>}
    </View>
  );
}

function DropdownList({ options, selected, onSelect }: { options: string[]; selected: string; onSelect: (v: string) => void }) {
  return (
    <View className="bg-white border border-slate-200 rounded-[12px] mb-[8px] overflow-hidden">
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          onPress={() => onSelect(opt)}
          className="px-[14px] py-[11px] border-b border-slate-100 flex-row items-center justify-between"
        >
          <Text className={`text-[14px] ${selected === opt ? "text-orange-500 font-semibold" : "text-slate-800"}`}>
            {opt}
          </Text>
          {selected === opt && <Feather name="check" size={15} color="#f97316" />}
        </TouchableOpacity>
      ))}
    </View>
  );
}
