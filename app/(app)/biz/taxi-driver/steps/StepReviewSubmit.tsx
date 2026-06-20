import { Switch } from "react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { DRIVER_DOCS, LEGAL_AGREEMENTS, VEHICLE_DOCS } from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  royalPale: "#C5D3F5",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  cream: "#F7F6F2",
  cream2: "#EEEAE0",
  green: "#1B7A55",
  greenBg: "#EAF6F1",
  amber: "#E8A04A",
  amberLight: "#FDF8F1",
  red: "#C0392B",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  navy: "#1C2B3A",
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
          flex: 1,
          textAlign: "right",
          paddingLeft: 8,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

export default function StepReviewSubmit() {
  const { values, setFieldValue, errors } = useTaxiDriverForm();

  const DRIVER_ID = "DRV-IN-14726-RK";

  const mandatoryVehicleDocs = VEHICLE_DOCS.filter((d) => d.mandatory);
  const doneVehicleDocs = mandatoryVehicleDocs.filter(
    (d) => values.vehicleDocs[d.key]?.status === "done",
  );

  const mandatoryDriverDocs = DRIVER_DOCS.filter((d) => d.mandatory);
  const doneDriverDocs = mandatoryDriverDocs.filter(
    (d) => values.driverDocs[d.key] === "done",
  );

  const missingVehicleDocs = mandatoryVehicleDocs.filter(
    (d) => values.vehicleDocs[d.key]?.status !== "done",
  );
  const missingDriverDocs = mandatoryDriverDocs.filter(
    (d) => values.driverDocs[d.key] !== "done",
  );

  const agreementValues: Record<string, boolean> = {
    platformTermsAccepted: values.platformTermsAccepted,
    safetyComplianceAccepted: values.safetyComplianceAccepted,
    conductCodeAccepted: values.conductCodeAccepted,
    privacyPolicyAccepted: values.privacyPolicyAccepted,
    cancellationPolicyAccepted: values.cancellationPolicyAccepted,
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Driver preview card */}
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
            backgroundColor: C.royalPale,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 36 }}>🚙</Text>
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              backgroundColor: C.royalMid,
              borderRadius: 5,
              paddingHorizontal: 8,
              paddingVertical: 3,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 9, fontWeight: "700" }}>
              ✓ VERIFIED READY
            </Text>
          </View>
        </View>

        {/* Avatar */}
        <View
          style={{
            position: "absolute",
            top: 60,
            left: 16,
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: C.royalMid,
            borderWidth: 3,
            borderColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 22 }}>🧑‍✈️</Text>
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
              {values.legalName
                ? values.displayNameFormat === "Full name"
                  ? values.legalName
                  : `${values.legalName.split(" ")[0]} ${values.legalName.split(" ").slice(-1)[0]?.[0] ?? ""}.`
                : "Your Name"}
            </Text>
            <View
              style={{
                backgroundColor: C.royalLight,
                borderRadius: 10,
                paddingHorizontal: 8,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{ fontSize: 9, fontWeight: "700", color: C.royalMid }}
              >
                {DRIVER_ID}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            {values.driverType} · {values.experience || "—"} ·{" "}
            {values.city || "—"} ·{" "}
            {values.make && values.model
              ? `${values.make} ${values.model}`
              : "Vehicle TBD"}
          </Text>

          {values.tripTypes.length > 0 && (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 5,
                marginTop: 8,
              }}
            >
              {values.tripTypes.slice(0, 3).map((t) => (
                <View
                  key={t}
                  style={{
                    backgroundColor: C.royalLight,
                    borderRadius: 5,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "700",
                      color: C.royalMid,
                    }}
                  >
                    {t}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={{ flexDirection: "row", gap: 16, marginTop: 10 }}>
            {[
              { val: "—", label: "Rating" },
              { val: "0", label: "Trips done" },
              { val: values.vehicleCategory.split(" ")[0], label: "Category" },
              {
                val: values.baseFare ? `₹${values.baseFare}` : "—",
                label: "Base fare",
              },
            ].map(({ val, label }) => (
              <View key={label} style={{ alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: C.royalMid,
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

      {/* Vehicle summary */}
      <View
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <View
          style={{
            width: 50,
            height: 50,
            borderRadius: 12,
            backgroundColor: C.royalPale,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 24 }}>🚙</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: C.text }}>
            {values.make && values.model
              ? `${values.make} ${values.model} ${values.year}`
              : "Vehicle details not entered"}
          </Text>
          <Text style={{ fontSize: 11, color: C.muted }}>
            {values.registrationNumber || "—"} · {values.colour || "—"} ·{" "}
            {values.seatingCapacity || "—"} seats
          </Text>
          <Text
            style={{
              fontSize: 10,
              color: C.royalMid,
              fontWeight: "600",
              marginTop: 2,
            }}
          >
            {values.amenities.slice(0, 4).join(" · ") || "No amenities selected"}
          </Text>
        </View>
        {missingVehicleDocs.length > 0 && (
          <View
            style={{
              backgroundColor: C.amberLight,
              borderRadius: 10,
              paddingHorizontal: 8,
              paddingVertical: 3,
            }}
          >
            <Text style={{ fontSize: 9, fontWeight: "700", color: "#C47E2A" }}>
              {missingVehicleDocs.length} doc{missingVehicleDocs.length > 1 ? "s" : ""}{" "}
              pending
            </Text>
          </View>
        )}
      </View>

      {/* Summary checklist */}
      <SectionLabel label="Onboarding summary" />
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
        <SummaryRow label="Driver ID" value={DRIVER_ID} valueColor={C.royalMid} />
        <SummaryRow
          label="Display name"
          value={
            values.legalName
              ? `${values.legalName.split(" ")[0]} ${values.legalName.split(" ").slice(-1)[0]?.[0] ?? ""}.`
              : "—"
          }
        />
        <SummaryRow label="Driver type" value={values.driverType} />
        <SummaryRow
          label="Vehicle"
          value={
            values.make && values.model
              ? `${values.make} ${values.model} · ${values.vehicleCategory}`
              : "—"
          }
        />
        <SummaryRow
          label="Registration"
          value={values.registrationNumber || "—"}
        />
        <SummaryRow
          label="Home base"
          value={values.city ? `${values.city}` : "—"}
        />
        <SummaryRow
          label="Trip types"
          value={`${values.tripTypes.length} selected`}
          valueColor={values.tripTypes.length > 0 ? C.royalMid : undefined}
        />
        <SummaryRow
          label="Outstation routes"
          value={`${values.outstationDestinations.length} destinations`}
          valueColor={
            values.outstationDestinations.length > 0 ? C.royalMid : undefined
          }
        />
        <SummaryRow
          label="Base fare"
          value={
            values.baseFare
              ? `₹${values.baseFare} + ₹${values.perKmRate}/km`
              : "—"
          }
        />
        <SummaryRow
          label="Vehicle docs"
          value={`${doneVehicleDocs.length} of ${mandatoryVehicleDocs.length} mandatory`}
          valueColor={
            doneVehicleDocs.length < mandatoryVehicleDocs.length
              ? C.amber
              : C.green
          }
        />
        <SummaryRow
          label="Driver docs"
          value={`${doneDriverDocs.length} of ${mandatoryDriverDocs.length} uploaded`}
          valueColor={
            doneDriverDocs.length < mandatoryDriverDocs.length
              ? C.amber
              : C.green
          }
        />
        <SummaryRow
          label="Background check"
          value="Pending — after doc submission"
          valueColor={C.amber}
        />
        <SummaryRow
          label="Status after submit"
          value="Pending verification"
          valueColor={C.green}
        />
      </View>

      {/* Action required */}
      {(missingVehicleDocs.length > 0 || missingDriverDocs.length > 0) && (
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
            ⚠️ Complete before going live
          </Text>
          <View style={{ gap: 4 }}>
            {missingVehicleDocs.slice(0, 3).map((d) => (
              <Text
                key={d.key}
                style={{ fontSize: 11, color: C.muted, lineHeight: 18 }}
              >
                • Renew/upload{" "}
                <Text style={{ color: C.text, fontWeight: "600" }}>
                  {d.label}
                </Text>{" "}
                (mandatory)
              </Text>
            ))}
            {missingDriverDocs.slice(0, 2).map((d) => (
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
          </View>
        </View>
      )}

      {/* Ride requests preview */}
      <SectionLabel label="Ride requests — preview" />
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
        <Text style={{ fontSize: 24, marginBottom: 6 }}>🚗</Text>
        <Text
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: C.text,
            marginBottom: 3,
          }}
        >
          Ride requests appear after approval
        </Text>
        <Text
          style={{
            fontSize: 10,
            color: C.muted,
            textAlign: "center",
            lineHeight: 16,
          }}
        >
          Passenger booking requests will appear in your trip dashboard once
          verified and live. You do not add trips manually here.
        </Text>
      </View>

      {/* Legal agreements */}
      <SectionLabel label="Legal agreements *" />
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
                style={{ fontSize: 12, fontWeight: "500", color: C.text }}
              >
                {agreement.label}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
                {agreement.desc}
              </Text>
            </View>
            <Switch
              value={val}
              onValueChange={(v) => { setFieldValue(agreement.key, v); }}
              trackColor={{ false: "#C8C0B4", true: C.royalMid }}
              thumbColor="#fff"
            />
          </View>
        );
      })}

      {/* Error messages */}
      {Object.entries(errors).some(([k]) =>
        LEGAL_AGREEMENTS.some((a) => a.key === k),
      ) && (
        <Text style={{ color: C.red, fontSize: 12, marginBottom: 8 }}>
          Please accept all agreements to submit your profile.
        </Text>
      )}

      {/* Disclaimer */}
      <View
        style={{
          backgroundColor: C.cream2,
          borderRadius: 8,
          padding: 10,
          marginTop: 4,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>
          StayDirect connects passengers with drivers. All ride bookings and
          payments are arranged between the driver and passenger. StayDirect is
          not responsible for transportation services or financial transactions
          unless platform payment is enabled.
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
          Driver profiles are reviewed within{" "}
          <Text style={{ fontWeight: "700" }}>24–48 hours</Text>. Background
          verification runs in parallel and takes 3–5 business days. Your
          listing goes live once both are complete. You'll be notified by push,
          email & SMS.
        </Text>
      </View>
    </ScrollView>
  );
}
