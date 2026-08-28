import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CHECKIN_TIMES,
  CHECKOUT_TIMES,
  MAX_STAY_OPTIONS,
  MIN_STAY_OPTIONS,
} from "../constants";
import { useListingForm } from "../form/ListingFormik";
import { useStepColors } from "@/theme/stepColors";

export default function StepPricingAvailability() {
  const C = useStepColors();
  const { values, setFieldValue, handleChange } = useListingForm();
  const isHostel = values.propertyType === "Hostel";
  const accentColor = isHostel ? C.forest : C.amber;

  const [showMinStay, setShowMinStay] = useState(false);
  const [showMaxStay, setShowMaxStay] = useState(false);

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Info banner */}
      <View className="flex-row items-start gap-[10px] bg-day-accent-dim dark:bg-night-accent-dim border border-day-accent dark:border-night-accent rounded-[12px] px-[14px] py-[12px] mb-[20px]">
        <Text style={{ fontSize: 16 }}>💰</Text>
        <Text className="flex-1 text-day-accent dark:text-night-accent text-[13px] leading-[18px]">
          <Text className="font-bold">Set competitive rates.</Text> Properties
          in the top 20% of value-for-money get 4× more bookings.
        </Text>
      </View>

      {/* Base Rates */}
      <SectionLabel label="Base Rates" />

      <FieldLabel label={isHostel ? "Price per Bed / Night" : "MRP / Rack Rate"} required />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px] mb-[12px]">
        <Text className="text-day-faint dark:text-night-faint text-[15px] mr-[6px]">₹</Text>
        <TextInput
          value={values.mrp}
          onChangeText={handleChange("mrp")}
          placeholder="5,000"
          placeholderTextColor={C.faint}
          keyboardType="numeric"
          className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
        />
        <Text className="text-day-faint dark:text-night-faint text-[13px]">/ {isHostel ? "bed" : "night"}</Text>
      </View>

      <View className="flex-row gap-[10px] mb-[12px]">
        <View className="flex-1">
          <FieldLabel label="Weekday Rate" />
          <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px]">
            <Text className="text-day-faint dark:text-night-faint mr-[4px]">₹</Text>
            <TextInput
              value={values.weekdayRate}
              onChangeText={handleChange("weekdayRate")}
              placeholder="4,500"
              placeholderTextColor={C.faint}
              keyboardType="numeric"
              className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
            />
          </View>
        </View>
        <View className="flex-1">
          <FieldLabel label="Weekend Rate" />
          <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px]">
            <Text className="text-day-faint dark:text-night-faint mr-[4px]">₹</Text>
            <TextInput
              value={values.weekendRate}
              onChangeText={handleChange("weekendRate")}
              placeholder="5,500"
              placeholderTextColor={C.faint}
              keyboardType="numeric"
              className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
            />
          </View>
        </View>
      </View>

      <View className="flex-row gap-[10px] mb-[20px]">
        <View className="flex-1">
          <FieldLabel label="Extra Adult" />
          <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px]">
            <Text className="text-day-faint dark:text-night-faint mr-[4px]">₹</Text>
            <TextInput
              value={values.extraAdult}
              onChangeText={handleChange("extraAdult")}
              placeholder="800"
              placeholderTextColor={C.faint}
              keyboardType="numeric"
              className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
            />
          </View>
        </View>
        <View className="flex-1">
          <FieldLabel label="Extra Child" />
          <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px]">
            <Text className="text-day-faint dark:text-night-faint mr-[4px]">₹</Text>
            <TextInput
              value={values.extraChild}
              onChangeText={handleChange("extraChild")}
              placeholder="500"
              placeholderTextColor={C.faint}
              keyboardType="numeric"
              className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
            />
          </View>
        </View>
      </View>

      {/* ⚡ Instant Book — NEW v4.0 */}
      <View
        className="rounded-[14px] px-[16px] py-[14px] flex-row items-center gap-[12px] mb-[20px]"
        style={{ backgroundColor: isHostel ? C.forestLight : C.amberLight, borderWidth: 1.5, borderColor: accentColor }}
      >
        <Text style={{ fontSize: 22 }}>⚡</Text>
        <View className="flex-1">
          <Text className="text-day-text dark:text-night-text font-bold text-[14px]">Instant Book</Text>
          <Text className="text-day-muted dark:text-night-muted text-[12px] mt-[2px]">
            Guests book instantly without waiting for approval — 3× more bookings
          </Text>
        </View>
        <Switch
          value={values.instantBook}
          onValueChange={(v) => { setFieldValue("instantBook", v); }}
          trackColor={{ false: C.border, true: isHostel ? C.forest : C.amber }}
          thumbColor="#ffffff"
        />
      </View>

      {/* Inclusions */}
      <SectionLabel label="Inclusions" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[20px]">
        <View className="flex-row items-center px-[16px] py-[14px] gap-[12px]">
          <Text style={{ fontSize: 20, width: 28 }}>🧾</Text>
          <View className="flex-1">
            <Text className="text-day-text dark:text-night-text font-semibold text-[14px]">GST Included in price</Text>
            <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">Shown to guests upfront</Text>
          </View>
          <Switch
            value={values.gstIncluded}
            onValueChange={(v) => { setFieldValue("gstIncluded", v); }}
            trackColor={{ false: C.border, true: C.amber }}
            thumbColor="#ffffff"
          />
        </View>
        <View className="flex-row items-center px-[16px] py-[14px] gap-[12px] border-t border-day-line dark:border-night-line">
          <Text style={{ fontSize: 20, width: 28 }}>🍳</Text>
          <View className="flex-1">
            <Text className="text-day-text dark:text-night-text font-semibold text-[14px]">Breakfast included</Text>
            <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">Shown as amenity on listing</Text>
          </View>
          <Switch
            value={values.breakfastIncluded}
            onValueChange={(v) => { setFieldValue("breakfastIncluded", v); }}
            trackColor={{ false: C.border, true: C.amber }}
            thumbColor="#ffffff"
          />
        </View>
      </View>

      {/* ★ NEW v4.0: Early Bird Discount */}
      <SectionLabel label="Early Bird Discount" badge="★ NEW" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[16px]">
        <View className="flex-row items-center px-[16px] py-[14px] gap-[12px]">
          <Text style={{ fontSize: 20 }}>🐦</Text>
          <View className="flex-1">
            <Text className="text-day-text dark:text-night-text font-semibold text-[14px]">Enable early bird</Text>
            <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">
              Discount for bookings made well in advance
            </Text>
          </View>
          <Switch
            value={values.earlyBirdEnabled}
            onValueChange={(v) => { setFieldValue("earlyBirdEnabled", v); }}
            trackColor={{ false: C.border, true: accentColor }}
            thumbColor="#ffffff"
          />
        </View>
        {values.earlyBirdEnabled && (
          <View className="border-t border-day-line dark:border-night-line px-[16px] py-[12px] gap-[10px]">
            <View className="flex-row gap-[10px]">
              <View className="flex-1">
                <FieldLabel label="Discount %" required />
                <View className="bg-day-ground dark:bg-night-ground border border-day-line dark:border-night-line rounded-[10px] flex-row items-center px-[12px]">
                  <TextInput
                    value={values.earlyBirdPercent}
                    onChangeText={(v) => setFieldValue("earlyBirdPercent", v)}
                    placeholder="10"
                    placeholderTextColor={C.faint}
                    keyboardType="numeric"
                    className="flex-1 text-day-text dark:text-night-text text-[15px] py-[10px]"
                  />
                  <Text className="text-day-faint dark:text-night-faint text-[13px]">%</Text>
                </View>
              </View>
              <View className="flex-1">
                <FieldLabel label="Booked before (days)" required />
                <View className="bg-day-ground dark:bg-night-ground border border-day-line dark:border-night-line rounded-[10px] flex-row items-center px-[12px]">
                  <TextInput
                    value={values.earlyBirdDays}
                    onChangeText={(v) => setFieldValue("earlyBirdDays", v)}
                    placeholder="30"
                    placeholderTextColor={C.faint}
                    keyboardType="numeric"
                    className="flex-1 text-day-text dark:text-night-text text-[15px] py-[10px]"
                  />
                  <Text className="text-day-faint dark:text-night-faint text-[13px]">days</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* ★ NEW v4.0: Last-Minute Discount */}
      <SectionLabel label="Last-Minute Discount" badge="★ NEW" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden mb-[20px]">
        <View className="flex-row items-center px-[16px] py-[14px] gap-[12px]">
          <Text style={{ fontSize: 20 }}>⏰</Text>
          <View className="flex-1">
            <Text className="text-day-text dark:text-night-text font-semibold text-[14px]">Enable last-minute</Text>
            <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">
              Fill beds/rooms close to check-in date
            </Text>
          </View>
          <Switch
            value={values.lastMinEnabled}
            onValueChange={(v) => { setFieldValue("lastMinEnabled", v); }}
            trackColor={{ false: C.border, true: accentColor }}
            thumbColor="#ffffff"
          />
        </View>
        {values.lastMinEnabled && (
          <View className="border-t border-day-line dark:border-night-line px-[16px] py-[12px]">
            <View className="flex-row gap-[10px]">
              <View className="flex-1">
                <FieldLabel label="Discount %" required />
                <View className="bg-day-ground dark:bg-night-ground border border-day-line dark:border-night-line rounded-[10px] flex-row items-center px-[12px]">
                  <TextInput
                    value={values.lastMinPercent}
                    onChangeText={(v) => setFieldValue("lastMinPercent", v)}
                    placeholder="15"
                    placeholderTextColor={C.faint}
                    keyboardType="numeric"
                    className="flex-1 text-day-text dark:text-night-text text-[15px] py-[10px]"
                  />
                  <Text className="text-day-faint dark:text-night-faint text-[13px]">%</Text>
                </View>
              </View>
              <View className="flex-1">
                <FieldLabel label="Within (hours)" required />
                <View className="bg-day-ground dark:bg-night-ground border border-day-line dark:border-night-line rounded-[10px] flex-row items-center px-[12px]">
                  <TextInput
                    value={values.lastMinHours}
                    onChangeText={(v) => setFieldValue("lastMinHours", v)}
                    placeholder="24"
                    placeholderTextColor={C.faint}
                    keyboardType="numeric"
                    className="flex-1 text-day-text dark:text-night-text text-[15px] py-[10px]"
                  />
                  <Text className="text-day-faint dark:text-night-faint text-[13px]">hrs</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Stay Rules */}
      <SectionLabel label="Stay Rules" />
      <View className="flex-row gap-[10px] mb-[20px]">
        <View className="flex-1">
          <FieldLabel label="Min Stay" />
          <TouchableOpacity
            onPress={() => { setShowMinStay(!showMinStay); setShowMaxStay(false); }}
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-day-text dark:text-night-text text-[14px]">{values.minStay}</Text>
            <Feather name="chevron-down" size={15} color={C.faint} />
          </TouchableOpacity>
          {showMinStay && (
            <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mt-[4px]">
              {MIN_STAY_OPTIONS.map((opt) => (
                <TouchableOpacity key={opt} onPress={() => { setFieldValue("minStay", opt); setShowMinStay(false); }}
                  className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line">
                  <Text className={`text-[14px] ${values.minStay === opt ? "font-semibold" : "text-slate-800"}`}
                    style={{ color: values.minStay === opt ? accentColor : undefined }}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View className="flex-1">
          <FieldLabel label="Max Stay" />
          <TouchableOpacity
            onPress={() => { setShowMaxStay(!showMaxStay); setShowMinStay(false); }}
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-day-text dark:text-night-text text-[14px]">{values.maxStay}</Text>
            <Feather name="chevron-down" size={15} color={C.faint} />
          </TouchableOpacity>
          {showMaxStay && (
            <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mt-[4px]">
              {MAX_STAY_OPTIONS.map((opt) => (
                <TouchableOpacity key={opt} onPress={() => { setFieldValue("maxStay", opt); setShowMaxStay(false); }}
                  className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line">
                  <Text className={`text-[14px] ${values.maxStay === opt ? "font-semibold" : "text-slate-800"}`}
                    style={{ color: values.maxStay === opt ? accentColor : undefined }}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function SectionLabel({ label, badge }: { label: string; badge?: string }) {
  return (
    <View className="flex-row items-center gap-[6px] mb-[10px]">
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">
        {label}
      </Text>
      {badge && (
        <View className="bg-day-warm-dim dark:bg-night-warm-dim rounded-full px-[7px] py-[1px]">
          <Text className="text-day-warm dark:text-night-warm text-[9px] font-bold">{badge}</Text>
        </View>
      )}
    </View>
  );
}

function FieldLabel({ label, required, hint }: { label: string; required?: boolean; hint?: string }) {
  return (
    <View className="flex-row items-center gap-[4px] mb-[6px]">
      <Text className="text-day-muted dark:text-night-muted text-[11px] font-bold uppercase tracking-widest">{label}</Text>
      {required && <Text className="text-day-bad dark:text-night-bad text-[11px] font-bold">*</Text>}
      {hint && <Text className="text-day-faint dark:text-night-faint text-[11px]">{hint}</Text>}
    </View>
  );
}
