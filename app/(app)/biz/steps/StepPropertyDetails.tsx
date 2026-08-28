import { Icon } from "@/components/ui/Icon";
import { DataIcon } from "@/components/ui/DataIcon";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DropdownButton from "@/components/ui/DropdownButton";
import {
  ACCESSIBILITY_FEATURES,
  ALL_AMENITIES,
  ECO_CERTIFICATIONS,
  HOSTEL_AMENITIES,
  INDIAN_STATES,
} from "../constants";
import { useListingForm } from "../form/ListingFormik";
import { useStepColors } from "@/theme/stepColors";

export default function StepPropertyDetails() {
  const C = useStepColors();
  const { values, setFieldValue, handleChange, handleBlur, errors, touched } =
    useListingForm();
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [expandedAmenities, setExpandedAmenities] = useState(false);
  const [customAmenityInput, setCustomAmenityInput] = useState("");

  const toggleAmenity = (label: string) => {
    const current = values.amenities;
    setFieldValue(
      "amenities",
      current.includes(label)
        ? current.filter((a) => a !== label)
        : [...current, label],
    );
  };

  const toggleHostelAmenity = (label: string) => {
    const current = values.hostelAmenities ?? [];
    setFieldValue(
      "hostelAmenities",
      current.includes(label)
        ? current.filter((a) => a !== label)
        : [...current, label],
    );
  };

  const toggleEco = (label: string) => {
    const current = values.ecoFeatures ?? [];
    setFieldValue(
      "ecoFeatures",
      current.includes(label)
        ? current.filter((a) => a !== label)
        : [...current, label],
    );
  };

  const toggleAccessibility = (label: string) => {
    const current = values.accessibilityFeatures ?? [];
    setFieldValue(
      "accessibilityFeatures",
      current.includes(label)
        ? current.filter((a) => a !== label)
        : [...current, label],
    );
  };

  const addCustomAmenity = () => {
    if (customAmenityInput.trim()) {
      const customAmenities = values.customAmenities ?? [];
      if (!customAmenities.includes(customAmenityInput.trim())) {
        setFieldValue("customAmenities", [
          ...customAmenities,
          customAmenityInput.trim(),
        ]);
        setCustomAmenityInput("");
      }
    }
  };

  const removeCustomAmenity = (label: string) => {
    const customAmenities = values.customAmenities ?? [];
    setFieldValue(
      "customAmenities",
      customAmenities.filter((a) => a !== label),
    );
  };

  const isHostel = values.propertyType === "Hostel";

  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1 px-[16px] pt-[16px]"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Property Name */}
        <FieldLabel
          label={isHostel ? "Hostel Name" : "Property Name"}
          required
        />
        <TextInput
          value={values.propertyName}
          onChangeText={handleChange("propertyName")}
          onBlur={handleBlur("propertyName")}
          placeholder="Radisson Blu Resort, Goa Cavelossim Beach"
          placeholderTextColor={C.faint}
          className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[4px]"
        />
        {touched.propertyName && errors.propertyName && (
          <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
            {errors.propertyName}
          </Text>
        )}
        <View className="mb-[12px]" />

        {/* Tagline */}
        <FieldLabel label="Short Tagline" required />
        <TextInput
          value={values.tagline}
          onChangeText={handleChange("tagline")}
          onBlur={handleBlur("tagline")}
          placeholder='e.g. "Beachfront bliss in the heart of Goa"'
          placeholderTextColor={C.faint}
          className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[4px]"
        />
        {touched.tagline && errors.tagline && (
          <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
            {errors.tagline}
          </Text>
        )}
        <View className="mb-[12px]" />

        {/* Description */}
        <FieldLabel label="Description" hint="Optional " />
        <TextInput
          value={values.description}
          onChangeText={handleChange("description")}
          onBlur={handleBlur("description")}
          placeholder="Describe ambiance, key amenities & guest experience..."
          placeholderTextColor={C.faint}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[14px] mb-[4px]"
          style={{ minHeight: 100 }}
        />
        {touched.description && errors.description && (
          <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
            {errors.description}
          </Text>
        )}
        <View className="mb-[12px]" />

        {/* City + State */}
        <View className="flex-row gap-[10px] mb-[12px]">
          <View className="flex-1">
            <FieldLabel label="City" required />
            <TextInput
              value={values.city}
              onChangeText={handleChange("city")}
              onBlur={handleBlur("city")}
              placeholder="City"
              placeholderTextColor={C.faint}
              className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px]"
            />
            {touched.city && errors.city && (
              <Text className="text-day-bad dark:text-night-bad text-[11px] mt-[4px]">
                {errors.city}
              </Text>
            )}
          </View>
          <View className="flex-1">
            <FieldLabel label="State" required />
            <DropdownButton
              onPress={() => setShowStatePicker(!showStatePicker)}
              className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
            >
              <Text
                className={
                  values.state
                    ? "text-slate-900 text-[15px]"
                    : "text-slate-400 text-[15px]"
                }
              >
                {values.state || "Select..."}
              </Text>
              <Feather name="chevron-down" size={16} color={C.faint} />
            </DropdownButton>
            {touched.state && errors.state && (
              <Text className="text-day-bad dark:text-night-bad text-[11px] mt-[4px]">
                {errors.state}
              </Text>
            )}
          </View>
        </View>

        {/* State picker dropdown */}
        {showStatePicker && (
          <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mb-[12px] max-h-[200px]">
            <ScrollView nestedScrollEnabled>
              {INDIAN_STATES.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => {
                    setFieldValue("state", s);
                    setShowStatePicker(false);
                  }}
                  className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line"
                >
                  <Text className="text-day-text dark:text-night-text text-[14px]">{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Country + PIN */}
        <View className="flex-row gap-[10px] mb-[12px]">
          <View className="flex-1">
            <FieldLabel label="Country" required />
            <TextInput
              value={values.country}
              onChangeText={handleChange("country")}
              onBlur={handleBlur("country")}
              placeholder="India"
              placeholderTextColor={C.faint}
              className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px]"
            />
            {touched.country && errors.country && (
              <Text className="text-day-bad dark:text-night-bad text-[11px] mt-[4px]">
                {errors.country}
              </Text>
            )}
          </View>
          <View className="flex-1">
            <FieldLabel label="PIN/ZIP" required />
            <TextInput
              value={values.pinZip}
              onChangeText={handleChange("pinZip")}
              onBlur={handleBlur("pinZip")}
              placeholder="000000"
              placeholderTextColor={C.faint}
              keyboardType="numeric"
              className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px]"
            />
            {touched.pinZip && errors.pinZip && (
              <Text className="text-day-bad dark:text-night-bad text-[11px] mt-[4px]">
                {errors.pinZip}
              </Text>
            )}
          </View>
        </View>

        {/* Full Address */}
        <FieldLabel label="Full Address" required />
        <TextInput
          value={values.fullAddress}
          onChangeText={handleChange("fullAddress")}
          onBlur={handleBlur("fullAddress")}
          placeholder="Street, Area, Landmark"
          placeholderTextColor={C.faint}
          className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[4px]"
        />
        {touched.fullAddress && errors.fullAddress && (
          <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
            {errors.fullAddress}
          </Text>
        )}
        <View className="mb-[12px]" />

        {/* GPS */}
        <FieldLabel label="GPS Location" required />
        <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between mb-[20px]">
          <View className="flex-row items-center gap-[8px] flex-1">
            <Text>📍</Text>
            <Text className="text-day-faint dark:text-night-faint text-[14px]">
              {values.gpsLat && values.gpsLng
                ? `${values.gpsLat}, ${values.gpsLng}`
                : "Tap to pin location"}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              // TODO: open map picker, then setFieldValue("gpsLat", ...) etc.
              setFieldValue("gpsLat", "15.5580");
              setFieldValue("gpsLng", "73.7755");
            }}
          >
            <Text className="text-teal-500 font-semibold text-[13px]">
              {values.gpsLat ? "✓ Set" : "Set"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amenities */}
        <FieldLabel label="Amenities & Facilities" />
        <View className="flex-row flex-wrap gap-[8px] mt-[8px]">
          {ALL_AMENITIES.slice(0, expandedAmenities ? undefined : 5).map(
            (amenity) => {
              const selected = values.amenities.includes(amenity.label);
              return (
                <TouchableOpacity
                  key={amenity.label}
                  onPress={() => toggleAmenity(amenity.label)}
                  className={`flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border ${
                    selected
                      ? "bg-slate-800 border-slate-800"
                      : "bg-white border-slate-300"
                  }`}
                >
                  <DataIcon glyph={amenity.emoji} size={14} color={C.blue} />
                  <Text
                    className={`text-[13px] font-semibold ${selected ? "text-white" : "text-slate-600"}`}
                  >
                    {amenity.label}
                  </Text>
                </TouchableOpacity>
              );
            },
          )}
          {ALL_AMENITIES.length > 5 && !expandedAmenities && (
            <TouchableOpacity
              onPress={() => setExpandedAmenities(true)}
              className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border border-day-line dark:border-night-line bg-day-ground dark:bg-night-ground"
            >
              <Text className="text-[13px] font-semibold text-day-muted dark:text-night-muted">
                +{ALL_AMENITIES.length - 5} More
              </Text>
            </TouchableOpacity>
          )}
          {expandedAmenities && ALL_AMENITIES.length > 5 && (
            <TouchableOpacity
              onPress={() => setExpandedAmenities(false)}
              className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border border-day-line dark:border-night-line bg-day-ground dark:bg-night-ground"
            >
              <Text className="text-[13px] font-semibold text-day-muted dark:text-night-muted">
                Show Less
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Custom Amenities */}
        {(values.customAmenities ?? []).length > 0 && (
          <View className="mt-[12px]">
            <View className="flex-row flex-wrap gap-[8px]">
              {(values.customAmenities ?? []).map((amenity) => (
                <View
                  key={amenity}
                  className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border border-amber-300 bg-day-warm-dim dark:bg-night-warm-dim"
                >
                  <Text className="text-[13px] font-semibold text-day-warm dark:text-night-warm">
                    {amenity}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removeCustomAmenity(amenity)}
                  >
                    <Icon name="close" size={13} color={C.muted} weight="bold" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Add Custom Amenity */}
        <View className="flex-row gap-[8px] mt-[12px] mb-[12px]">
          <TextInput
            value={customAmenityInput}
            onChangeText={setCustomAmenityInput}
            placeholder="Add custom amenity..."
            placeholderTextColor={C.faint}
            className="flex-1 bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[12px] py-[10px] text-day-text dark:text-night-text text-[13px]"
          />
          <TouchableOpacity
            onPress={addCustomAmenity}
            className="bg-[#121A2E] rounded-[12px] px-[16px] py-[10px] justify-center"
          >
            <Text className="text-white font-semibold text-[13px]">Add</Text>
          </TouchableOpacity>
        </View>
        {/* Hostel-Specific Amenities & Eco & Sustainability */}
        {isHostel && (
          <>
            {/* Hostel-Specific Amenities */}
            <View className="mt-[24px]">
              <View className="flex-row items-center gap-[8px] mb-[8px]">
                <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">
                  Hostel-Specific Amenities
                </Text>
                <View className="bg-teal-100 rounded-full px-[7px] py-[1px]">
                  <Text className="text-teal-700 text-[9px] font-bold">
                    ★ NEW
                  </Text>
                </View>
              </View>
              <View
                className="rounded-[10px] px-[12px] py-[10px] mb-[10px] flex-row items-start gap-[8px]"
                style={{
                  backgroundColor: C.forestLight,
                  borderWidth: 1,
                  borderColor: C.forest,
                }}
              >
                <Text style={{ fontSize: 14 }}>🛏️</Text>
                <Text
                  className="flex-1 text-[12px]"
                  style={{ color: C.forest }}
                >
                  These hostel amenities appear as key badges on your listing.
                  'Female-only Dorms Available' is auto-set from Step 5A.
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-[8px] mb-[4px]">
                {HOSTEL_AMENITIES.map((amenity) => {
                  const selected = (values.hostelAmenities ?? []).includes(
                    amenity.label,
                  );
                  return (
                    <TouchableOpacity
                      key={amenity.label}
                      onPress={() => toggleHostelAmenity(amenity.label)}
                      className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border"
                      style={{
                        backgroundColor: selected ? C.forest : C.surface,
                        borderColor: selected ? C.forest : C.border,
                      }}
                    >
                      <DataIcon glyph={amenity.emoji} size={14} color={C.blue} />
                      <Text
                        className="text-[13px] font-semibold"
                        style={{ color: selected ? "#fff" : "#475569" }}
                      >
                        {amenity.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                {/* Auto badge */}
                <View className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full bg-day-glass dark:bg-night-glass border border-day-line dark:border-night-line opacity-60">
                  <Text style={{ fontSize: 14 }}>🚺</Text>
                  <Text className="text-[13px] font-semibold text-day-muted dark:text-night-muted">
                    Female-only Dorms (auto)
                  </Text>
                </View>
              </View>
            </View>

            {/* Eco & Sustainability */}
            <View className="mt-[20px]">
              <View className="flex-row items-center gap-[8px] mb-[8px]">
                <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">
                  Eco & Sustainability
                </Text>
                <View className="bg-day-warm-dim dark:bg-night-warm-dim rounded-full px-[7px] py-[1px]">
                  <Text className="text-day-warm dark:text-night-warm text-[9px] font-bold">
                    ★ NEW
                  </Text>
                </View>
              </View>
              <View className="bg-day-ok-dim dark:bg-night-ok-dim border border-day-ok dark:border-night-ok rounded-[10px] px-[12px] py-[10px] mb-[10px] flex-row items-start gap-[8px]">
                <Text style={{ fontSize: 14 }}>🌱</Text>
                <Text className="flex-1 text-day-ok dark:text-night-ok text-[12px]">
                  Eco certifications earn a 🌿 Eco-Friendly badge in search
                  results.
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-[8px] mb-[4px]">
                {ECO_CERTIFICATIONS.map((eco) => {
                  const selected = (values.ecoFeatures ?? []).includes(
                    eco.label,
                  );
                  return (
                    <TouchableOpacity
                      key={eco.label}
                      onPress={() => toggleEco(eco.label)}
                      className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border"
                      style={{
                        backgroundColor: selected ? "#166534" : C.surface,
                        borderColor: selected ? "#166534" : C.border,
                      }}
                    >
                      <DataIcon glyph={eco.emoji} size={14} color={C.blue} />
                      <Text
                        className="text-[13px] font-semibold"
                        style={{ color: selected ? "#fff" : "#475569" }}
                      >
                        {eco.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Accessibility Features */}
            <View className="mt-[20px]">
              <View className="flex-row items-center gap-[8px] mb-[8px]">
                <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">
                  Accessibility Features
                </Text>
                <View className="bg-day-warm-dim dark:bg-night-warm-dim rounded-full px-[7px] py-[1px]">
                  <Text className="text-day-warm dark:text-night-warm text-[9px] font-bold">
                    ★ NEW
                  </Text>
                </View>
              </View>
              <View className="flex-row flex-wrap gap-[8px] mb-[4px]">
                {ACCESSIBILITY_FEATURES.map((feature) => {
                  const selected = (
                    values.accessibilityFeatures ?? []
                  ).includes(feature.label);
                  return (
                    <TouchableOpacity
                      key={feature.label}
                      onPress={() => toggleAccessibility(feature.label)}
                      className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border"
                      style={{
                        backgroundColor: selected ? C.text : C.surface,
                        borderColor: selected ? C.text : C.border,
                      }}
                    >
                      <DataIcon glyph={feature.emoji} size={14} color={C.blue} />
                      <Text
                        className="text-[13px] font-semibold"
                        style={{ color: selected ? "#fff" : "#475569" }}
                      >
                        {feature.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function FieldLabel({
  label,
  required,
  hint,
}: {
  label: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[6px]">
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">
        {label}
      </Text>
      {required && (
        <Text className="text-day-bad dark:text-night-bad text-[11px] font-bold">*</Text>
      )}
      {hint && <Text className="text-day-faint dark:text-night-faint text-[11px]">{hint}</Text>}
    </View>
  );
}
