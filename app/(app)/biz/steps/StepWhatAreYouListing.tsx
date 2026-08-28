import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import { font, radius, useTheme } from "@/theme";
import {
  Clipboard,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { HOSTEL_CATEGORIES, PROPERTY_TYPES } from "../constants";
import { useListingForm } from "../form/ListingFormik";

/** Brand fill that carries white text in both modes (see theme/stepColors). */
const SOLID = "#0E8FA4";

export default function StepWhatAreYouListing() {
  const { t } = useTheme();
  const { values, setFieldValue, errors, touched } = useListingForm();

  const isHostel = values.propertyType === "Hostel";
  const selectedHostelCat = HOSTEL_CATEGORIES.find(
    (c) => c.label === values.hostelCategory,
  );

  const sectionLabel = {
    fontSize: 10,
    fontFamily: font.bodyBold,
    letterSpacing: 1.4,
    textTransform: "uppercase" as const,
    color: t.heading,
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <UniqueIdBanner label="Your unique property ID" id={values.propertyId} />

      {/* ── Hostel flow notice ── */}
      {isHostel && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 10,
            borderRadius: radius.lg,
            paddingHorizontal: 14,
            paddingVertical: 12,
            marginBottom: 14,
            backgroundColor: t.accentDim,
            borderWidth: 1,
            borderColor: t.accent,
          }}
        >
          <Icon name="dorm" size={17} color={t.accent} />
          <Text
            style={{
              flex: 1,
              fontSize: 12,
              lineHeight: 18,
              fontFamily: font.bodyMedium,
              color: t.text,
            }}
          >
            <Text style={{ fontFamily: font.bodyBold }}>Hostel selected.</Text> Your
            flow is 11 steps — includes a Dorm &amp; Bed Configuration screen (Step
            5A) for each dormitory you add. Star rating is replaced with a Hostel
            Category below.
          </Text>
        </View>
      )}

      {/* ── Property type ── */}
      {PROPERTY_TYPES.map((type) => (
        <TypeCard
          key={type.label}
          icon={type.icon}
          title={type.label === "Hostel" ? "Hostel / Backpacker" : type.label}
          desc={type.desc}
          selected={values.propertyType === type.label}
          onPress={() => {
            setFieldValue("propertyType", type.label);
            if (type.label !== "Hostel") setFieldValue("hostelCategory", null);
            if (type.label === "Hostel") setFieldValue("starRating", 0);
          }}
        />
      ))}

      {/* ── Hostel category — replaces star rating ── */}
      {isHostel && (
        <View style={{ marginTop: 28 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Text style={sectionLabel}>Hostel Category</Text>
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.bad }}>*</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: t.lineSoft, marginLeft: 4 }} />
            <Text
              style={{
                fontSize: 9.5,
                fontFamily: font.bodyMedium,
                color: t.faint,
                textTransform: "uppercase",
                letterSpacing: 0.8,
              }}
            >
              · replaces star rating
            </Text>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {HOSTEL_CATEGORIES.map((cat) => {
              const active = values.hostelCategory === cat.label;
              return (
                <PressableScale
                  key={cat.label}
                  haptic={false}
                  onPress={() => setFieldValue("hostelCategory", cat.label)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    minWidth: "47%",
                    paddingHorizontal: 12,
                    paddingVertical: 9,
                    borderRadius: radius.pill,
                    borderWidth: 1,
                    backgroundColor: active ? SOLID : t.surface,
                    borderColor: active ? SOLID : t.line,
                  }}
                >
                  <Icon
                    name={cat.icon}
                    size={15}
                    color={active ? "#FFFFFF" : t.accent}
                    weight={active ? "fill" : "duotone"}
                  />
                  <Text
                    numberOfLines={1}
                    style={{
                      flex: 1,
                      fontSize: 12,
                      fontFamily: font.bodySemi,
                      color: active ? "#FFFFFF" : t.text,
                    }}
                  >
                    {cat.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>

          {selectedHostelCat && (
            <Text
              style={{
                fontSize: 12,
                lineHeight: 18,
                fontFamily: font.bodyMedium,
                color: t.muted,
                marginTop: 10,
              }}
            >
              <Text style={{ fontFamily: font.bodyBold, color: t.text }}>
                {selectedHostelCat.label}
              </Text>
              {" — "}
              {selectedHostelCat.desc}
            </Text>
          )}

          {touched.hostelCategory && errors.hostelCategory && (
            <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.bad, marginTop: 8 }}>
              {errors.hostelCategory as string}
            </Text>
          )}

          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 10,
              borderRadius: radius.lg,
              paddingHorizontal: 14,
              paddingVertical: 12,
              marginTop: 16,
              backgroundColor: t.accentDim,
              borderWidth: 1,
              borderColor: t.accent,
            }}
          >
            <Icon name="info" size={16} color={t.accent} weight="fill" />
            <Text
              style={{
                flex: 1,
                fontSize: 12,
                lineHeight: 18,
                fontFamily: font.bodyMedium,
                color: t.text,
              }}
            >
              Star rating is not used for hostels. Your Hostel Category badge will
              appear on your public listing and in guest search filters.
            </Text>
          </View>
        </View>
      )}

      {/* ── Star rating — hotel / homestay only ── */}
      {!isHostel && (
        <>
          <Text style={{ ...sectionLabel, marginTop: 24, marginBottom: 6 }}>
            Star Category
          </Text>
          <Text
            style={{
              fontSize: 13,
              fontFamily: font.bodySemi,
              color: t.text,
              marginBottom: 10,
            }}
          >
            Official Star Rating <Text style={{ color: t.bad }}>*</Text>
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setFieldValue("starRating", star)}
              >
                <Icon
                  name="reviews"
                  size={28}
                  color={star <= values.starRating ? t.warm : t.line}
                  weight={star <= values.starRating ? "fill" : "duotone"}
                />
              </TouchableOpacity>
            ))}
            <Text
              style={{
                fontSize: 13,
                fontFamily: font.bodySemi,
                color: t.muted,
                marginLeft: 8,
              }}
            >
              {values.starRating} Star
            </Text>
          </View>
          {touched.starRating && errors.starRating && (
            <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.bad, marginTop: 4 }}>
              {errors.starRating as string}
            </Text>
          )}
          <Text
            style={{
              fontSize: 11.5,
              fontFamily: font.bodyMedium,
              color: t.faint,
              marginTop: 4,
              marginBottom: 16,
            }}
          >
            Select 0 for Unrated / Budget property
          </Text>

          {/* Chain / brand */}
          <Text style={{ ...sectionLabel, marginBottom: 6 }}>
            Chain / Brand Affiliation{" "}
            <Text
              style={{
                fontFamily: font.bodyMedium,
                color: t.faint,
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              (optional)
            </Text>
          </Text>
          <TextInput
            value={values.chainBrand}
            onChangeText={(v) => setFieldValue("chainBrand", v)}
            placeholder="e.g. Marriott, Taj, IHG…"
            placeholderTextColor={t.faint}
            style={{
              backgroundColor: t.surface,
              borderWidth: 1,
              borderColor: t.line,
              borderRadius: radius.lg,
              paddingHorizontal: 14,
              paddingVertical: 13,
              fontSize: 14.5,
              fontFamily: font.body,
              color: t.text,
              marginBottom: 20,
            }}
          />

          {/* Verification note */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 10,
              borderRadius: radius.lg,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: t.accentDim,
              borderWidth: 1,
              borderColor: t.accent,
            }}
          >
            <Icon name="info" size={16} color={t.accent} weight="fill" />
            <Text
              style={{
                flex: 1,
                fontSize: 12,
                lineHeight: 18,
                fontFamily: font.bodyMedium,
                color: t.text,
              }}
            >
              Your star rating will be verified by our team. Misrepresentation may
              lead to listing suspension.
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
