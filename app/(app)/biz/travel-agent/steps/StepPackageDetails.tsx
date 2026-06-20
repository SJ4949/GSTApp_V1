import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { PACKAGE_TIERS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";
import type { ItineraryDay, PackageTier } from "../types";

const C = {
  teal: "#0D7377",
  tealBg: "#E0F4F4",
  border: "#E8E0D5",
  muted: "#8B8078",
  text: "#1C2B3A",
  amber: "#E8A04A",
};

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  required,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  required?: boolean;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>
        {label} {required && <Text style={{ color: C.amber }}>*</Text>}
      </Text>
      <TextInput
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          fontSize: 12,
          color: C.text,
          minHeight: multiline ? 62 : 42,
          textAlignVertical: multiline ? "top" : "center",
        }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#B8AFA6"
        multiline={multiline}
      />
    </View>
  );
}

export default function StepPackageDetails() {
  const { currentPackage, setPackageField } = useTravelAgentForm();

  if (!currentPackage) {
    return null;
  }

  const pkg = currentPackage;

  function addDay() {
    const newDay: ItineraryDay = {
      id: Date.now().toString(),
      dayLabel: `Day ${pkg.itinerary.length + 1}`,
      title: "",
      activities: "",
    };
    setPackageField("itinerary", [...pkg.itinerary, newDay]);
  }

  function updateDay(id: string, field: keyof ItineraryDay, val: string) {
    setPackageField(
      "itinerary",
      pkg.itinerary.map((day) =>
        day.id === id ? { ...day, [field]: val } : day,
      ),
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ backgroundColor: C.tealBg, borderRadius: 10, padding: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 11, fontWeight: "700", color: C.teal }}>
          {pkg.tier} package
        </Text>
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>
        Package tier
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {PACKAGE_TIERS.map((tier) => {
          const selected = pkg.tier === tier.key;
          return (
            <TouchableOpacity
              key={tier.key}
              onPress={() => setPackageField("tier", tier.key as PackageTier)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                backgroundColor: selected ? C.teal : "#fff",
                borderColor: selected ? C.teal : C.border,
              }}
            >
              <Text style={{ fontSize: 10, color: selected ? "#fff" : C.text }}>
                {tier.key}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FieldInput
        label="Package title"
        value={pkg.title}
        onChangeText={(v) => setPackageField("title", v)}
        placeholder="Bali Bliss - 6N/7D Standard Package"
        required
      />

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Destination"
            value={pkg.destination}
            onChangeText={(v) => setPackageField("destination", v)}
            placeholder="Bali, Indonesia"
            required
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Duration"
            value={pkg.duration}
            onChangeText={(v) => setPackageField("duration", v)}
            placeholder="6N / 7D"
            required
          />
        </View>
      </View>

      <FieldInput
        label="Package description"
        value={pkg.description}
        onChangeText={(v) => setPackageField("description", v)}
        placeholder="Describe this specific tier and what makes it different"
        multiline
        required
      />

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Departure city"
            value={pkg.departureCity}
            onChangeText={(v) => setPackageField("departureCity", v)}
            placeholder="Delhi (DEL)"
            required
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Min pax"
            value={pkg.minPax}
            onChangeText={(v) => setPackageField("minPax", v)}
            placeholder="2"
          />
        </View>
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Day-wise itinerary <Text style={{ color: C.amber }}>*</Text>
      </Text>

      {pkg.itinerary.map((day) => (
        <View key={day.id} style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 8 }}>
          <View style={{ backgroundColor: C.tealBg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start", marginBottom: 8 }}>
            <Text style={{ fontSize: 10, fontWeight: "600", color: C.teal }}>{day.dayLabel}</Text>
          </View>
          <TextInput
            style={{ fontSize: 12, fontWeight: "600", color: C.text, marginBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 4 }}
            value={day.title}
            onChangeText={(v) => updateDay(day.id, "title", v)}
            placeholder="Day title"
            placeholderTextColor="#B8AFA6"
          />
          <TextInput
            style={{ fontSize: 10, color: C.muted, lineHeight: 18 }}
            value={day.activities}
            onChangeText={(v) => updateDay(day.id, "activities", v)}
            placeholder="Activities, sights, meals"
            placeholderTextColor="#B8AFA6"
            multiline
          />
        </View>
      ))}

      <TouchableOpacity
        onPress={addDay}
        style={{
          width: "100%",
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 12,
          paddingVertical: 12,
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>
          Add day / edit full itinerary
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
