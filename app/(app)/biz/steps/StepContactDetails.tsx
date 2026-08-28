import { Icon } from "@/components/ui/Icon";
import { DataIcon } from "@/components/ui/DataIcon";
import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DropdownButton from "@/components/ui/DropdownButton";
import {
  CHECKIN_TIMES,
  CHECKOUT_TIMES,
  COUNTRY_CODES,
  DESIGNATIONS,
  LANGUAGES_SPOKEN
} from "../constants";
import { useListingForm } from "../form/ListingFormik";
import { useStepColors } from "@/theme/stepColors";

export default function StepContactDetails() {
  const C = useStepColors();
  const { values, setFieldValue, handleChange, handleBlur, errors, touched } =
    useListingForm();
  const [showDesignationPicker, setShowDesignationPicker] = useState(false);
  const [showCodePicker, setShowCodePicker] = useState(false);
  const [expandLanguages, setExpandLanguages] = useState(false);
  const [customLangInput, setCustomLangInput] = useState("");
  const LANG_INITIAL = 6;
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);

  const isHostel = values.propertyType === "Hostel";
  const accentColor = isHostel ? C.forest : C.amber;

  const selectedCode =
    COUNTRY_CODES.find((c) => c.code === values.countryCode) ??
    COUNTRY_CODES[0];

  const toggleLanguage = (lang: string) => {
    const current = values.languagesSpoken;
    const updated = current.includes(lang)
      ? current.filter((l) => l !== lang)
      : [...current, lang];
    setFieldValue("languagesSpoken", updated);
  };

  const addCustomLanguage = () => {
    const trimmed = customLangInput.trim();
    if (!trimmed) return;
    const current = values.languagesSpoken;
    if (!current.includes(trimmed)) setFieldValue("languagesSpoken", [...current, trimmed]);
    setCustomLangInput("");
  };

  const removeLanguage = (lang: string) => {
    setFieldValue("languagesSpoken", values.languagesSpoken.filter((l) => l !== lang));
  };

  return (
    <ScrollView
      className="flex-1 px-[16px] pt-[16px]"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {/* Manager Name */}
      <FieldLabel label="Manager Name" required />
      <TextInput
        value={values.managerName}
        onChangeText={handleChange("managerName")}
        onBlur={handleBlur("managerName")}
        placeholder="Rahul Mehta"
        placeholderTextColor={C.faint}
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[4px]"
      />
      {touched.managerName && errors.managerName && (
        <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
          {errors.managerName}
        </Text>
      )}
      <View className="mb-[12px]" />

      {/* Designation */}
      <FieldLabel label="Designation" required />
      <DropdownButton
        onPress={() => setShowDesignationPicker(!showDesignationPicker)}
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between mb-[4px]"
      >
        <Text className="text-day-text dark:text-night-text text-[15px]">
          {values.designation || "Select designation..."}
        </Text>
        <Feather name="chevron-right" size={16} color={C.faint} />
      </DropdownButton>
      {showDesignationPicker && (
        <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mb-[4px]">
          {DESIGNATIONS.map((d) => (
            <TouchableOpacity
              key={d}
              onPress={() => {
                setFieldValue("designation", d);
                setShowDesignationPicker(false);
              }}
              className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line"
            >
              <Text
                className={`text-[14px] ${values.designation === d ? "font-semibold" : "text-slate-800"}`}
                style={{
                  color: values.designation === d ? accentColor : undefined,
                }}
              >
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <View className="mb-[12px]" />

      {/* Phone */}
      <FieldLabel label="Phone Number" required />
      <View className="flex-row gap-[8px] mb-[4px]">
        <DropdownButton
          onPress={() => setShowCodePicker(!showCodePicker)}
          className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[10px] py-[13px] flex-row items-center gap-[6px]"
          style={{ minWidth: 80 }}
        >
          <Text style={{ fontSize: 18 }}>{selectedCode.flag}</Text>
          <Text className="text-day-text dark:text-night-text text-[15px] font-semibold">
            {selectedCode.code}
          </Text>
        </DropdownButton>
        <View className="flex-1 bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px]">
          <TextInput
            value={values.phone}
            onChangeText={handleChange("phone")}
            onBlur={handleBlur("phone")}
            placeholder="Phone number"
            placeholderTextColor={C.faint}
            keyboardType="phone-pad"
            className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
          />
          <TouchableOpacity
            onPress={() => setFieldValue("phoneVerified", true)}
          >
            <Text
              className="text-[13px] font-semibold"
              style={{ color: values.phoneVerified ? C.forest : accentColor }}
            >
              {values.phoneVerified ? "✓ OTP" : "Send OTP"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      {touched.phone && errors.phone && (
        <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
          {errors.phone}
        </Text>
      )}

      {showCodePicker && (
        <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mb-[12px]">
          {COUNTRY_CODES.map((c) => (
            <TouchableOpacity
              key={c.code}
              onPress={() => {
                setFieldValue("countryCode", c.code);
                setShowCodePicker(false);
              }}
              className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line flex-row items-center gap-[10px]"
            >
              <Text style={{ fontSize: 18 }}>{c.flag}</Text>
              <Text className="text-day-text dark:text-night-text text-[14px]">{c.country}</Text>
              <Text className="text-day-faint dark:text-night-faint text-[14px] ml-auto">
                {c.code}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <View className="mb-[12px]" />

      {/* WhatsApp */}
      <FieldLabel label="WhatsApp Number" hint="(optional)" />
      <View className="flex-row items-center justify-between bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[12px] mb-[8px]">
        <View className="flex-row items-center gap-[8px]">
          <Text style={{ fontSize: 16 }}>💬</Text>
          <Text className="text-day-text dark:text-night-text text-[14px] font-medium">
            Same as phone number
          </Text>
        </View>
        <Switch
          value={values.whatsappSameAsPhone}
          onValueChange={(val) => {
            setFieldValue("whatsappSameAsPhone", val);
            if (val) {
              setFieldValue("whatsapp", values.phone);
            } else {
              setFieldValue("whatsapp", "");
            }
          }}
          trackColor={{ false: C.border, true: accentColor }}
          thumbColor="#ffffff"
        />
      </View>
      {!values.whatsappSameAsPhone && (
        <View className="flex-row gap-[8px] mb-[4px]">
          <DropdownButton
            onPress={() => setShowCodePicker(!showCodePicker)}
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[10px] flex-row items-center gap-[6px]"
            style={{ minWidth: 80, minHeight: 50 }}
          >
            <Text style={{ fontSize: 18 }}>{selectedCode.flag}</Text>
            <Text className="text-day-text dark:text-night-text text-[15px] font-semibold">
              {selectedCode.code}
            </Text>
          </DropdownButton>
          <View className="flex-1 bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px]">
            <TextInput
              value={values.whatsapp}
              onChangeText={handleChange("whatsapp")}
              placeholder="WhatsApp number"
              placeholderTextColor={C.faint}
              keyboardType="phone-pad"
              className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
            />
          </View>
        </View>
      )}

      {/* Email */}
      <FieldLabel label="Business Email" required />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px] mb-[4px]">
        <TextInput
          value={values.email}
          onChangeText={handleChange("email")}
          onBlur={handleBlur("email")}
          placeholder="your@hotel.com"
          placeholderTextColor={C.faint}
          keyboardType="email-address"
          autoCapitalize="none"
          className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
        />
        <TouchableOpacity onPress={() => setFieldValue("emailVerified", true)}>
          <Text
            className="text-[13px] font-semibold"
            style={{ color: values.emailVerified ? C.forest : accentColor }}
          >
            {values.emailVerified ? "✓ Verified" : "Verify"}
          </Text>
        </TouchableOpacity>
      </View>
      {touched.email && errors.email && (
        <Text className="text-day-bad dark:text-night-bad text-[12px] mb-[8px]">
          {errors.email}
        </Text>
      )}
      <View className="mb-[12px]" />

      {/* Alt Email */}
      <FieldLabel label="Alternate Email" hint="(optional)" />
      <TextInput
        value={values.altEmail}
        onChangeText={handleChange("altEmail")}
        placeholder="reservations@..."
        placeholderTextColor={C.faint}
        keyboardType="email-address"
        autoCapitalize="none"
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[20px]"
      />

      {/* Check-in / Check-out */}
      <SectionLabel label="Check-in / Check-out Times" />
      <View className="flex-row gap-[10px] mb-[20px]">
        <View className="flex-1">
          <FieldLabel label="Check-in" required />
          <DropdownButton
            onPress={() => {
              setShowCheckIn(!showCheckIn);
              setShowCheckOut(false);
            }}
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-day-text dark:text-night-text text-[15px]">{values.checkIn}</Text>
            <Feather name="chevron-down" size={15} color={C.faint} />
          </DropdownButton>
          {showCheckIn && (
            <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mt-[4px]">
              {CHECKIN_TIMES.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => {
                    setFieldValue("checkIn", t);
                    setShowCheckIn(false);
                  }}
                  className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line"
                >
                  <Text
                    className={`text-[14px] ${values.checkIn === t ? "font-semibold" : "text-slate-800"}`}
                    style={{
                      color: values.checkIn === t ? accentColor : undefined,
                    }}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View className="flex-1">
          <FieldLabel label="Check-out" required />
          <DropdownButton
            onPress={() => {
              setShowCheckOut(!showCheckOut);
              setShowCheckIn(false);
            }}
            className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] flex-row items-center justify-between"
          >
            <Text className="text-day-text dark:text-night-text text-[15px]">
              {values.checkOut}
            </Text>
            <Feather name="chevron-down" size={15} color={C.faint} />
          </DropdownButton>
          {showCheckOut && (
            <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] mt-[4px]">
              {CHECKOUT_TIMES.map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => {
                    setFieldValue("checkOut", t);
                    setShowCheckOut(false);
                  }}
                  className="px-[14px] py-[11px] border-b border-day-line dark:border-night-line"
                >
                  <Text
                    className={`text-[14px] ${values.checkOut === t ? "font-semibold" : "text-slate-800"}`}
                    style={{
                      color: values.checkOut === t ? accentColor : undefined,
                    }}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Languages Spoken */}
      <SectionLabel label="Languages Spoken" />
      <View className="flex-row flex-wrap gap-[8px] mb-[4px]">
        {LANGUAGES_SPOKEN.slice(0, expandLanguages ? undefined : LANG_INITIAL).map((lang) => {
          const selected = values.languagesSpoken.includes(lang.label);
          return (
            <TouchableOpacity
              key={lang.label}
              onPress={() => toggleLanguage(lang.label)}
              className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border"
              style={{ backgroundColor: selected ? accentColor : C.surface, borderColor: selected ? accentColor : C.border }}
            >
              <DataIcon glyph={lang.emoji} size={14} color={C.blue} />
              <Text className="text-[13px] font-semibold" style={{ color: selected ? "#fff" : "#475569" }}>{lang.label}</Text>
            </TouchableOpacity>
          );
        })}
        {!expandLanguages && LANGUAGES_SPOKEN.length > LANG_INITIAL && (
          <TouchableOpacity
            onPress={() => setExpandLanguages(true)}
            className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border border-day-line dark:border-night-line bg-day-ground dark:bg-night-ground"
          >
            <Text className="text-[13px] font-semibold text-day-muted dark:text-night-muted">+{LANGUAGES_SPOKEN.length - LANG_INITIAL} More</Text>
          </TouchableOpacity>
        )}
        {expandLanguages && LANGUAGES_SPOKEN.length > LANG_INITIAL && (
          <TouchableOpacity
            onPress={() => setExpandLanguages(false)}
            className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border border-day-line dark:border-night-line bg-day-ground dark:bg-night-ground"
          >
            <Text className="text-[13px] font-semibold text-day-muted dark:text-night-muted">Show Less</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Custom language chips */}
      {values.languagesSpoken
        .filter((l) => !LANGUAGES_SPOKEN.some((x) => x.label === l))
        .length > 0 && (
        <View className="flex-row flex-wrap gap-[8px] mt-[8px] mb-[4px]">
          {values.languagesSpoken
            .filter((l) => !LANGUAGES_SPOKEN.some((x) => x.label === l))
            .map((lang) => (
              <View key={lang} className="flex-row items-center gap-[6px] px-[12px] py-[8px] rounded-full border border-amber-300 bg-day-warm-dim dark:bg-night-warm-dim">
                <Text className="text-[13px] font-semibold text-day-warm dark:text-night-warm">{lang}</Text>
                <TouchableOpacity onPress={() => removeLanguage(lang)}>
                  <Icon name="close" size={13} color={C.muted} weight="bold" />
                </TouchableOpacity>
              </View>
            ))}
        </View>
      )}

      {/* Add custom language */}
      <View className="flex-row gap-[8px] mt-[8px] mb-[20px]">
        <TextInput
          value={customLangInput}
          onChangeText={setCustomLangInput}
          placeholder="Add another language..."
          placeholderTextColor={C.faint}
          className="flex-1 bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[12px] py-[10px] text-day-text dark:text-night-text text-[13px]"
        />
        <TouchableOpacity
          onPress={addCustomLanguage}
          className="rounded-[12px] px-[16px] py-[10px] justify-center"
          style={{ backgroundColor: accentColor }}
        >
          <Text className="text-white font-semibold text-[13px]">Add</Text>
        </TouchableOpacity>
      </View>

      {/* Online Presence */}
      <SectionLabel label="Online Presence" />
      <FieldLabel label="Website" hint="(optional)" />
      <TextInput
        value={values.website}
        onChangeText={handleChange("website")}
        placeholder="https://www.yourhotel.com"
        placeholderTextColor={C.faint}
        keyboardType="url"
        autoCapitalize="none"
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[12px]"
      />

      <FieldLabel label="Instagram" hint="(optional)" />
      <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] flex-row items-center px-[14px] mb-[12px]">
        <Text className="text-day-faint dark:text-night-faint text-[15px] mr-[4px]">@</Text>
        <TextInput
          value={values.instagram}
          onChangeText={handleChange("instagram")}
          placeholder="yourhandle"
          placeholderTextColor={C.faint}
          autoCapitalize="none"
          className="flex-1 text-day-text dark:text-night-text text-[15px] py-[13px]"
        />
      </View>

      <FieldLabel label="Facebook" hint="(optional)" />
      <TextInput
        value={values.facebook}
        onChangeText={handleChange("facebook")}
        placeholder="Facebook page URL..."
        placeholderTextColor={C.faint}
        keyboardType="url"
        autoCapitalize="none"
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[12px]"
      />

      <FieldLabel label="Google My Business" hint="(optional)" />
      <TextInput
        value={values.gmb}
        onChangeText={handleChange("gmb")}
        placeholder="Paste GMB link..."
        placeholderTextColor={C.faint}
        keyboardType="url"
        autoCapitalize="none"
        className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[12px] px-[14px] py-[13px] text-day-text dark:text-night-text text-[15px] mb-[20px]"
      />

      {/* Hotel Policies */}
      <SectionLabel
        label={isHostel ? "Hostel Policies" : "Hotel Policies"}
        subtitle="· Shown to guests"
      />
      <PolicyUploadCard
        emoji="📄"
        title="House Rules PDF"
        desc="Upload your property rules document"
        fileName={values.houseRulesFile}
        accentColor={accentColor}
        onPress={async () => {
          const result = await DocumentPicker.getDocumentAsync({
            type: "application/pdf",
          });
          if (!result.canceled && result.assets.length > 0) {
            setFieldValue("houseRulesFile", result.assets[0].name);
          }
        }}
        onClear={() => setFieldValue("houseRulesFile", null)}
      />
      <View className="mb-[10px]" />
      <PolicyUploadCard
        emoji="📋"
        title="Terms & Conditions"
        desc="For guest booking agreement"
        fileName={values.tcFile}
        accentColor={accentColor}
        onPress={async () => {
          const result = await DocumentPicker.getDocumentAsync({
            type: "application/pdf",
          });
          if (!result.canceled && result.assets.length > 0) {
            setFieldValue("tcFile", result.assets[0].name);
          }
        }}
        onClear={() => setFieldValue("tcFile", null)}
      />
    </ScrollView>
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

function SectionLabel({
  label,
  subtitle,
  badge,
}: {
  label: string;
  subtitle?: string;
  badge?: string;
}) {
  return (
    <View className="flex-row items-center gap-[6px] mb-[12px]">
      <Text className="text-day-text dark:text-night-text text-[13px] font-extrabold uppercase tracking-widest">
        {label}
      </Text>
      {badge && (
        <View className="bg-day-warm-dim dark:bg-night-warm-dim rounded-full px-[7px] py-[1px]">
          <Text className="text-day-warm dark:text-night-warm text-[9px] font-bold">{badge}</Text>
        </View>
      )}
      {subtitle && (
        <Text className="text-day-faint dark:text-night-faint text-[12px]">{subtitle}</Text>
      )}
    </View>
  );
}

function PolicyUploadCard({
  emoji,
  title,
  desc,
  fileName,
  accentColor,
  onPress,
  onClear,
}: {
  emoji: string;
  title: string;
  desc: string;
  fileName?: string | null;
  accentColor: string;
  onPress: () => void;
  onClear?: () => void;
}) {
  const C = useStepColors();
  return (
    <View className="bg-day-surface dark:bg-night-surface border border-day-line dark:border-night-line rounded-[14px] overflow-hidden">
      <View className="flex-row items-center gap-[12px] px-[14px] py-[14px]">
        <View className="w-[42px] h-[42px] rounded-[10px] bg-day-glass dark:bg-night-glass items-center justify-center">
          <Text style={{ fontSize: 20 }}>{emoji}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-day-text dark:text-night-text font-bold text-[14px]">{title}</Text>
          <Text className="text-day-faint dark:text-night-faint text-[12px] mt-[2px]">{desc}</Text>
        </View>
        <TouchableOpacity onPress={fileName ? undefined : onPress}>
          <Text
            className="text-[13px] font-semibold"
            style={{ color: fileName ? C.forest : accentColor }}
          >
            {fileName ? "✓ Done" : "Upload"}
          </Text>
        </TouchableOpacity>
      </View>
      {fileName && (
        <View className="flex-row items-center gap-[8px] bg-teal-50 border-t border-teal-100 px-[14px] py-[10px]">
          <Feather name="file-text" size={14} color={C.forest} />
          <Text
            className="flex-1 text-teal-700 text-[13px]"
            numberOfLines={1}
            ellipsizeMode="middle"
          >
            {fileName}
          </Text>
          <TouchableOpacity
            onPress={onClear}
            className="flex-row items-center gap-[4px]"
          >
            <Feather name="refresh-cw" size={12} color={C.forest} />
            <Text className="text-teal-600 text-[12px] font-semibold">
              Replace
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
