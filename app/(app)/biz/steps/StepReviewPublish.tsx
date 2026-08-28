// Step: Review & Publish — Hotel & Hostel
import { Feather } from "@expo/vector-icons";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useListingForm } from "../form/ListingFormik";
import { useStepColors } from "@/theme/stepColors";

// ── helpers ──────────────────────────────────────────────────────
function Row({ label, value }: { label: string; value?: string | null }) {
  const C = useStepColors();
  if (!value) return null;
  return (
    <View style={{ flexDirection: "row", gap: 6, marginBottom: 4 }}>
      <Text style={{ fontSize: 12, color: C.muted, flex: 1 }}>{label}</Text>
      <Text style={{ fontSize: 12, fontWeight: "500", color: C.text, flex: 2 }}>{value}</Text>
    </View>
  );
}

function Section({
  icon,
  title,
  accent,
  children,
}: {
  icon: string;
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  const C = useStepColors();
  return (
    <View
      style={{
        backgroundColor: C.surface,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: C.border,
        marginBottom: 12,
        overflow: "hidden",
      }}
    >
      {/* header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderBottomColor: C.border,
          backgroundColor: C.ground,
        }}
      >
        <Text style={{ fontSize: 16 }}>{icon}</Text>
        <Text style={{ fontSize: 13, fontWeight: "700", color: accent }}>{title}</Text>
      </View>
      {/* body */}
      <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}>{children}</View>
    </View>
  );
}

function CheckRow({ ok, label }: { ok: boolean; label: string }) {
  const C = useStepColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
      <Feather name={ok ? "check-circle" : "alert-circle"} size={14} color={ok ? C.green : "#ea580c"} />
      <Text style={{ fontSize: 12, color: ok ? "#166534" : "#9a3412" }}>{label}</Text>
    </View>
  );
}

// ── Component ────────────────────────────────────────────────────
export default function StepReviewPublish() {
  const C = useStepColors();
  const { values } = useListingForm();
  const isHostel = values.propertyType === "Hostel";
  const accent = isHostel ? C.forest : C.amber;
  const accentLight = isHostel ? "#E0F2F2" : "#FFF7ED";

  const photoCount = Object.values(values.photos ?? {}).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0
  );
  const roomCount = isHostel
    ? (values.accommodationUnits ?? []).length
    : (values.roomTypes ?? []).length;

  // Readiness checks
  const checks = [
    { ok: !!values.propertyName?.trim(), label: "Property name entered" },
    { ok: !!values.city?.trim(), label: "City / location set" },
    { ok: !!values.phone?.trim(), label: "Contact phone number added" },
    { ok: !!values.email?.trim(), label: "Contact email added" },
    { ok: photoCount > 0, label: `Photos uploaded (${photoCount})` },
    { ok: roomCount > 0, label: `${isHostel ? "Accommodation units" : "Room types"} added (${roomCount})` },
    { ok: !!values.mrp?.trim() || !!values.weekdayRate?.trim(), label: "Pricing set" },
    { ok: !!values.cancellationPolicy, label: "Cancellation policy selected" },
    { ok: values.termsAccepted === true, label: "Terms & conditions accepted" },
  ];
  const allGood = checks.every((c) => c.ok);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.ground }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Hero banner */}
      <View
        style={{
          backgroundColor: accentLight,
          borderRadius: 14,
          padding: 16,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
          borderWidth: 1.5,
          borderColor: isHostel ? "#B2DFDF" : "#FED7AA",
        }}
      >
        <Text style={{ fontSize: 36 }}>{isHostel ? "🛏" : "🏨"}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: "800", color: accent }}>
            {values.propertyName || "Your Listing"}
          </Text>
          <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            {values.propertyType}
            {values.starRating ? ` · ${"⭐".repeat(values.starRating)}` : ""}
            {values.city ? ` · ${values.city}` : ""}
          </Text>
          {values.propertyId ? (
            <Text style={{ fontSize: 10, color: C.faint, marginTop: 2 }}>
              ID: {values.propertyId}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Readiness checklist */}
      <Section icon="📋" title="Listing Readiness" accent={accent}>
        {checks.map((c, i) => (
          <CheckRow key={i} ok={c.ok} label={c.label} />
        ))}
        {allGood ? (
          <View
            style={{
              backgroundColor: C.greenBg,
              borderRadius: 8,
              padding: 10,
              marginTop: 8,
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Feather name="check-circle" size={14} color={C.green} />
            <Text style={{ fontSize: 12, color: C.green, fontWeight: "600" }}>
              All checks passed — ready to publish!
            </Text>
          </View>
        ) : (
          <View
            style={{
              backgroundColor: "#FFF7ED",
              borderRadius: 8,
              padding: 10,
              marginTop: 8,
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Feather name="alert-triangle" size={14} color="#ea580c" />
            <Text style={{ fontSize: 12, color: "#9a3412" }}>
              Complete the items above before publishing.
            </Text>
          </View>
        )}
      </Section>

      {/* Property overview */}
      <Section icon="🏠" title="Property Details" accent={accent}>
        <Row label="Name" value={values.propertyName} />
        <Row label="Type" value={values.propertyType} />
        <Row label="Stars" value={values.starRating ? `${values.starRating} star` : undefined} />
        <Row label="Address" value={values.fullAddress || [values.city, values.state, values.country].filter(Boolean).join(", ")} />
        <Row label="PIN / ZIP" value={values.pinZip} />
        <Row label="Tagline" value={values.tagline} />
        <Row label="Amenities" value={values.amenities?.length ? `${values.amenities.length} selected` : undefined} />
      </Section>

      {/* Contact */}
      <Section icon="📞" title="Contact Details" accent={accent}>
        <Row label="Manager" value={values.managerName} />
        <Row label="Designation" value={values.designation} />
        <Row label="Phone" value={values.phone ? `${values.countryCode} ${values.phone}` : undefined} />
        <Row label="WhatsApp" value={values.whatsapp || (values.whatsappSameAsPhone ? "Same as phone" : undefined)} />
        <Row label="Email" value={values.email} />
        <Row label="Check-in" value={values.checkIn} />
        <Row label="Check-out" value={values.checkOut} />
        <Row label="Languages" value={values.languagesSpoken?.join(", ")} />
        <Row label="Response time" value={values.responseTime} />
      </Section>

      {/* Photos */}
      <Section icon="📷" title="Photos & Media" accent={accent}>
        <Row label="Total photos" value={`${photoCount} uploaded`} />
        {Object.entries(values.photos ?? {}).map(([cat, arr]) =>
          Array.isArray(arr) && arr.length > 0 ? (
            <Row key={cat} label={cat} value={`${arr.length} photo${arr.length > 1 ? "s" : ""}`} />
          ) : null
        )}
        <Row label="Video link" value={values.videoLink} />
      </Section>

      {/* Rooms / Units */}
      <Section
        icon={isHostel ? "🛏" : "🚪"}
        title={isHostel ? "Accommodation Units" : "Room Types"}
        accent={accent}
      >
        {isHostel ? (
          values.accommodationUnits?.length ? (
            values.accommodationUnits.map((u: any, i: number) => (
              <Row
                key={i}
                label={`Unit ${i + 1}`}
                value={[u.name, u.type, u.capacity ? `${u.capacity} beds` : ""].filter(Boolean).join(" · ")}
              />
            ))
          ) : (
            <Text style={{ fontSize: 12, color: C.faint }}>No units added yet</Text>
          )
        ) : values.roomTypes?.length ? (
          values.roomTypes.map((r: any, i: number) => (
            <Row
              key={i}
              label={`Room ${i + 1}`}
              value={[r.name, r.bedType, r.capacity ? `${r.capacity} guests` : ""].filter(Boolean).join(" · ")}
            />
          ))
        ) : (
          <Text style={{ fontSize: 12, color: C.faint }}>No room types added yet</Text>
        )}
      </Section>

      {/* Pricing */}
      <Section icon="💰" title="Pricing & Availability" accent={accent}>
        <Row label="MRP / Rack rate" value={values.mrp ? `₹${values.mrp}` : undefined} />
        <Row label="Weekday rate" value={values.weekdayRate ? `₹${values.weekdayRate}` : undefined} />
        <Row label="Weekend rate" value={values.weekendRate ? `₹${values.weekendRate}` : undefined} />
        <Row label="Min stay" value={values.minStay} />
        <Row label="GST" value={values.gstIncluded ? "Included in price" : "Added on top"} />
        <Row label="Breakfast" value={values.breakfastIncluded ? "Included" : "Not included"} />
        <Row label="Instant Book" value={values.instantBook ? "Enabled" : "Disabled"} />
      </Section>

      {/* Cancellation */}
      <Section icon="🔄" title="Cancellation Policy" accent={accent}>
        <Row
          label="Policy"
          value={
            values.cancellationPolicy === "flexible"
              ? "Flexible"
              : values.cancellationPolicy === "moderate"
                ? "Moderate"
                : values.cancellationPolicy === "strict"
                  ? "Strict"
                  : values.cancellationPolicy === "nonrefundable"
                    ? "Non-refundable"
                    : values.cancellationPolicy
          }
        />
        <Row label="No-show charge" value={values.noShowCharge} />
      </Section>

      {/* Legal */}
      <Section icon="⚖️" title="Financial & Legal" accent={accent}>
        <Row label="Ownership" value={values.ownershipType === "owner" ? "Property Owner" : "Authorized Agent"} />
        <Row label="GST No." value={values.gstNumber} />
        <Row label="PAN No." value={values.panNumber} />
        <Row label="Payout method" value={values.payoutMethod === "bank" ? "Bank Transfer" : values.payoutMethod} />
        <Row label="Terms accepted" value={values.termsAccepted ? "Yes ✓" : "Not yet"} />
      </Section>

      {/* Final note */}
      <View
        style={{
          backgroundColor: "#F0FDF4",
          borderRadius: 12,
          padding: 14,
          borderWidth: 1,
          borderColor: "#BBF7D0",
          flexDirection: "row",
          gap: 10,
          marginBottom: 8,
        }}
      >
        <Text style={{ fontSize: 18 }}>🎉</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: C.green, marginBottom: 3 }}>
            Almost there!
          </Text>
          <Text style={{ fontSize: 11, color: "#15803d", lineHeight: 17 }}>
            Tap <Text style={{ fontWeight: "700" }}>Publish</Text> below to submit your listing for review. It typically goes live within 24 hours after verification.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
