import { Switch } from "react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { LEGAL_AGREEMENTS, TREK_LEGAL_DOCS } from "../constants";
import { useTrekGuideForm } from "../form/TrekGuideFormik";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  forestPale: "#C8E6D0",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream2: "#EEE8DF",
  cream: "#F7F5F1",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  amber: "#E8A04A",
  amberLight: "#FDF8F1",
  red: "#C0392B",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
};

function SectionLabel({ label }: { label: string }) {
  return (
    <Text
      style={{
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 0.7,
        textTransform: "uppercase",
        color: C.muted,
        marginTop: 16,
        marginBottom: 8,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
      }}
    >
      {label}
    </Text>
  );
}

function SummaryRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderBottomColor: C.cream2,
      }}
    >
      <Text style={{ fontSize: 11, color: C.muted }}>{label}</Text>
      <Text
        style={{
          fontSize: 11,
          color: valueColor ?? C.text,
          fontWeight: valueColor ? "600" : "400",
        }}
      >
        {value}
      </Text>
    </View>
  );
}

export default function StepReviewSubmit() {
  const { values, setFieldValue, errors, touched } = useTrekGuideForm();

  const GUIDE_ID = "TRK-IN-08312-AS";

  // Mandatory doc check
  const mandatoryDocs = TREK_LEGAL_DOCS.filter((d) => d.required && !d.optional);
  const uploadedCount = mandatoryDocs.filter((d) => !!values.uploadedDocs[d.key]).length;
  const missingDocs = mandatoryDocs.filter((d) => !values.uploadedDocs[d.key]);

  // Check if all agreements accepted
  const allAgreed =
    values.termsAccepted &&
    values.liabilityWaiver &&
    values.safetyDeclaration &&
    values.refundAgreement &&
    values.privacyPolicy;

  const agreementValues: Record<string, boolean> = {
    termsAccepted: values.termsAccepted,
    liabilityWaiver: values.liabilityWaiver,
    safetyDeclaration: values.safetyDeclaration,
    refundAgreement: values.refundAgreement,
    privacyPolicy: values.privacyPolicy,
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Guide preview card */}
      <View
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 16,
          overflow: "hidden",
          marginBottom: 14,
        }}
      >
        {/* Cover */}
        <View
          style={{
            height: 90,
            backgroundColor: C.forestPale,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 36 }}>🏔️</Text>
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              backgroundColor: C.forestMid,
              borderRadius: 5,
              paddingHorizontal: 8,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{ color: "#fff", fontSize: 9, fontWeight: "700" }}
            >
              ✓ VERIFIED READY
            </Text>
          </View>
        </View>

        {/* Avatar */}
        <View
          style={{
            position: "absolute",
            bottom: -24,
            left: 16,
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: C.forestMid,
            borderWidth: 3,
            borderColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
            top: 60,
          }}
        >
          <Text style={{ fontSize: 22 }}>🧗</Text>
        </View>

        {/* Info */}
        <View style={{ paddingTop: 38, paddingHorizontal: 14, paddingBottom: 14 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            <Text
              style={{ fontSize: 15, fontWeight: "700", color: C.text }}
            >
              {values.guideName || "Your Guide Name"}
            </Text>
            <View
              style={{
                backgroundColor: C.forestLight,
                borderRadius: 10,
                paddingHorizontal: 8,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: "700",
                  color: C.forestMid,
                }}
              >
                {GUIDE_ID}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            {values.guideType} · {values.experience || "—"} ·{" "}
            {values.baseCity || "—"} ·{" "}
            {values.certifications.slice(0, 2).join(", ") || "—"}
          </Text>

          {/* Regions */}
          {values.regions.length > 0 && (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 5,
                marginTop: 8,
              }}
            >
              {values.regions.map((r) => (
                <View
                  key={r}
                  style={{
                    backgroundColor: C.forestLight,
                    borderRadius: 5,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "700",
                      color: C.forestMid,
                    }}
                  >
                    {r}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Stats */}
          <View style={{ flexDirection: "row", gap: 16, marginTop: 10 }}>
            {[
              { val: "—", label: "Rating" },
              { val: "0", label: "Treks done" },
              {
                val: String(
                  1 + values.otherTreks.length,
                ),
                label: "Treks listed",
              },
              {
                val: values.certifications[0]?.split(" ")[0] ?? "—",
                label: "Certified",
              },
            ].map(({ val, label }) => (
              <View key={label} style={{ alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: C.forestMid,
                  }}
                >
                  {val}
                </Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Trek listings preview */}
      {values.trekName ? (
        <>
          <SectionLabel label={`Trek listings (${1 + values.otherTreks.length} added)`} />
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 14,
              overflow: "hidden",
              marginBottom: 8,
            }}
          >
            <View
              style={{
                height: 60,
                backgroundColor: C.forestPale,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 24 }}>🏔️</Text>
            </View>
            <View style={{ padding: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: C.text,
                    flex: 1,
                  }}
                >
                  {values.trekName}
                </Text>
              </View>
              <Text style={{ fontSize: 10, color: C.muted }}>
                {values.region} · {values.durationDays} ·{" "}
                {values.maxAltitude ? `${values.maxAltitude}m` : "—"} ·{" "}
                {values.basePrice ? `₹${values.basePrice}/pp` : "—"}
              </Text>
            </View>
          </View>
        </>
      ) : null}

      {/* Summary checklist */}
      <SectionLabel label="Listing summary" />
      <View
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 14,
          padding: 14,
          marginBottom: 10,
        }}
      >
        <SummaryRow label="Guide ID" value={GUIDE_ID} valueColor={C.forestMid} />
        <SummaryRow
          label="Guide / company name"
          value={values.guideName || "—"}
        />
        <SummaryRow label="Legal name" value={values.legalName || "—"} />
        <SummaryRow label="Guide type" value={values.guideType} />
        <SummaryRow label="Experience" value={values.experience || "—"} />
        <SummaryRow
          label="Certifications"
          value={values.certifications.join(", ") || "—"}
          valueColor={values.certifications.length ? C.forestMid : undefined}
        />
        <SummaryRow
          label="Operating regions"
          value={values.regions.join(", ") || "—"}
          valueColor={values.regions.length ? C.forestMid : undefined}
        />
        <SummaryRow
          label="Trek listings"
          value={`${1 + values.otherTreks.length} (${values.otherTreks.filter((t) => t.status === "draft").length} draft)`}
          valueColor={C.amber}
        />
        <SummaryRow
          label="Trek photos"
          value={`${values.trekPhotos.length} uploaded`}
          valueColor={values.trekPhotos.length >= 3 ? C.green : C.amber}
        />
        <SummaryRow
          label="Safety details"
          value={
            values.sosContactName && values.sosPhone
              ? "✓ Complete"
              : "Incomplete"
          }
          valueColor={
            values.sosContactName && values.sosPhone ? C.green : C.amber
          }
        />
        <SummaryRow
          label="Verification docs"
          value={`${uploadedCount} of ${mandatoryDocs.length} mandatory`}
          valueColor={uploadedCount >= mandatoryDocs.length ? C.green : C.amber}
        />
        <SummaryRow
          label="Status after submit"
          value="Pending review"
          valueColor={C.green}
        />
      </View>

      {/* Action required */}
      {(missingDocs.length > 0 || values.trekPhotos.length < 3) && (
        <View
          style={{
            backgroundColor: C.amberLight,
            borderWidth: 1.5,
            borderColor: C.amber,
            borderRadius: 14,
            padding: 12,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: "#C47E2A",
              marginBottom: 8,
            }}
          >
            ⚠️ Complete before submitting
          </Text>
          <View style={{ gap: 4 }}>
            {missingDocs.map((d) => (
              <Text
                key={d.key}
                style={{ fontSize: 11, color: C.muted, lineHeight: 18 }}
              >
                • Upload{" "}
                <Text style={{ color: C.text, fontWeight: "600" }}>
                  {d.label}
                </Text>{" "}
                (mandatory)
              </Text>
            ))}
            {values.trekPhotos.length < 3 && (
              <Text style={{ fontSize: 11, color: C.muted, lineHeight: 18 }}>
                • Add {3 - values.trekPhotos.length} more trek photos{" "}
                <Text style={{ color: "#B0A898" }}>(minimum 3)</Text>
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Bookings preview */}
      <SectionLabel label="Booking requests — preview" />
      <View
        style={{
          backgroundColor: "rgba(255,255,255,0.85)",
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 12,
          padding: 14,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 24, marginBottom: 6 }}>📋</Text>
        <Text
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: C.text,
            marginBottom: 3,
          }}
        >
          Bookings appear after approval
        </Text>
        <Text
          style={{ fontSize: 10, color: C.muted, textAlign: "center", lineHeight: 16 }}
        >
          Trekker booking requests will appear in your dashboard once your
          listing goes live. Bookings are not added manually.
        </Text>
      </View>

      {/* Legal agreements */}
      <SectionLabel label="Legal agreements" />
      {LEGAL_AGREEMENTS.map((agreement) => {
        const val = agreementValues[agreement.key];
        return (
          <View
            key={agreement.key}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              marginBottom: 8,
            }}
          >
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: C.text,
                }}
              >
                {agreement.label}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
                {agreement.desc}
              </Text>
            </View>
            <Switch
              value={val}
              onValueChange={(v) => setFieldValue(agreement.key, v)}
              trackColor={{ false: "#C8C0B4", true: C.forestMid }}
              thumbColor="#fff"
            />
          </View>
        );
      })}

      {/* Error messages for agreements */}
      {Object.entries(errors).some(([k]) =>
        LEGAL_AGREEMENTS.some((a) => a.key === k),
      ) && (
        <Text style={{ color: C.red, fontSize: 12, marginBottom: 8 }}>
          Please accept all agreements to submit your listing.
        </Text>
      )}

      {/* Disclaimer */}
      <View
        style={{
          backgroundColor: C.cream2,
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>
          StayDirect connects trekkers with guides. All trek bookings and
          payments are arranged between the guide and trekker. StayDirect is not
          responsible for trek safety or financial transactions unless platform
          payment is enabled.
        </Text>
      </View>

      {/* Review timeline */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
        }}
      >
        <Text style={{ fontSize: 14 }}>⏱️</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Guide profiles are reviewed within{" "}
          <Text style={{ fontWeight: "700" }}>24–48 hours</Text>. You'll be
          notified by push, email & SMS once approved. You can add more treks
          while under review.
        </Text>
      </View>
    </ScrollView>
  );
}


