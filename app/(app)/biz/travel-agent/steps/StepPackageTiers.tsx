import { DataIcon } from "@/components/ui/DataIcon";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { PACKAGE_TIERS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";
import type { PackageTier } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

// token names — resolved against the live palette at render time
const TIER_ACCENT: Record<string, keyof StepColors> = {
  Budget: "blue",
  Standard: "teal",
  Luxury: "amber",
  Family: "green",
  Honeymoon: "red",
  "Group Tour": "violet",
};

// token names — resolved against the live palette at render time
const TIER_STATUS_COLOR: Record<string, keyof StepColors> = {
  draft: "amber",
  live: "teal",
};

export default function StepPackageTiers() {
  const C = useStepColors();
  const { values, setFieldValue, startCreate, startEdit, clonePackage } =
    useTravelAgentForm();

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          alignItems: "flex-start",
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 14 }}>Info</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Add one or more packages. Same destination with different tiers should
          be separate packages, each with its own itinerary, inclusions, photos,
          pricing and dates.
        </Text>
      </View>

      {values.packages.length > 0 && (
        <>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "700",
              letterSpacing: 0.7,
              textTransform: "uppercase",
              color: C.muted,
              marginBottom: 8,
              marginTop: 4,
              paddingBottom: 4,
              borderBottomWidth: 1,
              borderBottomColor: C.border,
            }}
          >
            Your packages ({values.packages.length} added)
          </Text>

          {values.packages.map((pkg, index) => (
            <View
              key={pkg.id}
              style={{
                backgroundColor: C.surface,
                borderRadius: 14,
                borderWidth: 1.5,
                borderColor: C.border,
                borderTopWidth: 3,
                borderTopColor: C[TIER_ACCENT[pkg.tier] ?? "teal"],
                padding: 14,
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 8,
                }}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "700",
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                      color: C.muted,
                      marginBottom: 2,
                    }}
                  >
                    Package {index + 1}
                  </Text>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: C.text }}>
                    {pkg.title || `Untitled ${pkg.tier} Package`}
                  </Text>
                </View>

                <View
                  style={{
                    borderRadius: 20,
                    paddingHorizontal: 9,
                    paddingVertical: 3,
                    backgroundColor: C.tealBg,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "600",
                      color: C[TIER_ACCENT[pkg.tier] ?? "teal"],
                    }}
                  >
                    {pkg.tier}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {[
                  { label: "Destination", value: pkg.destination || "-" },
                  { label: "Duration", value: pkg.duration || "-" },
                  { label: "From price", value: pkg.adultRate || "-" },
                  { label: "Status", value: pkg.status },
                ].map(({ label, value }) => (
                  <View
                    key={label}
                    style={{
                      backgroundColor: C.cream2,
                      borderRadius: 8,
                      paddingHorizontal: 10,
                      paddingVertical: 7,
                      minWidth: "44%",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9,
                        color: C.muted,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                        marginBottom: 2,
                      }}
                    >
                      {label}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color:
                          label === "From price"
                            ? C.teal
                            : label === "Status"
                              ? C[TIER_STATUS_COLOR[value]]
                              : C.text,
                      }}
                    >
                      {value}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                {[
                  { label: "Edit", action: () => startEdit(pkg.id), primary: false },
                  { label: "Clone", action: () => clonePackage(pkg.id), primary: false },
                  { label: "+ Add Tier", action: () => startCreate(pkg.tier), primary: true },
                ].map(({ label, action, primary }) => (
                  <TouchableOpacity
                    key={label}
                    onPress={action}
                    style={{
                      flex: 1,
                      borderWidth: 1,
                      borderColor: primary ? C.teal : C.border,
                      borderRadius: 8,
                      paddingVertical: 7,
                      alignItems: "center",
                      backgroundColor: primary ? C.teal : C.surface,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "500",
                        color: primary ? "#fff" : C.muted,
                      }}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </>
      )}

      <Text
        style={{
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.7,
          textTransform: "uppercase",
          color: C.muted,
          marginBottom: 8,
          marginTop: 4,
          paddingBottom: 4,
          borderBottomWidth: 1,
          borderBottomColor: C.border,
        }}
      >
        Add a new package - choose tier
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {PACKAGE_TIERS.map((tier) => {
          const selected = values.selectedTierForNew === tier.key;
          return (
            <TouchableOpacity
              key={tier.key}
              onPress={() => setFieldValue("selectedTierForNew", tier.key as PackageTier)}
              style={{
                width: "47%",
                backgroundColor: selected ? C.tealBg : C.surface,
                borderRadius: 14,
                borderWidth: 1.5,
                borderColor: selected ? C.teal : C.border,
                borderTopWidth: 3,
                borderTopColor: tier.accentColor,
                padding: 12,
              }}
            >
              <DataIcon glyph={tier.emoji} size={20} color={C.blue} />
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.text, marginBottom: 2 }}>
                {tier.key}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{tier.desc}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        onPress={() => startCreate(values.selectedTierForNew)}
        style={{
          backgroundColor: C.teal,
          borderRadius: 10,
          paddingVertical: 13,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>
          Continue with {values.selectedTierForNew} Tier
        </Text>
      </TouchableOpacity>

      <View
        style={{
          flexDirection: "row",
          gap: 8,
          alignItems: "flex-start",
          backgroundColor: C.blueBg,
          borderRadius: 10,
          padding: 12,
        }}
      >
        <Text style={{ fontSize: 14 }}>Tip</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Use Clone to duplicate an existing package. The copied package gets a
          unique title, then opens in edit mode so you can change the tier,
          hotels, price, dates and inclusions.
        </Text>
      </View>
    </ScrollView>
  );
}
