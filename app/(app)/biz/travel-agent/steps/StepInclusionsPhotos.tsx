import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { QUICK_INCLUSIONS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";

const C = {
  teal: "#0D7377",
  border: "#E8E0D5",
  muted: "#8B8078",
  text: "#1C2B3A",
  cream2: "#F4EFE8",
  amber: "#E8A04A",
  amberLight: "#FDF8F1",
  green: "#1B7A55",
  red: "#C0392B",
};

export default function StepInclusionsPhotos() {
  const { currentPackage, setPackageField } = useTravelAgentForm();

  if (!currentPackage) {
    return null;
  }

  const pkg = currentPackage;

  function toggleQuickInclusion(item: string) {
    const quickInclusions = pkg.quickInclusions.includes(item)
      ? pkg.quickInclusions.filter((x) => x !== item)
      : [...pkg.quickInclusions, item];
    const inclusions = pkg.inclusions.includes(item)
      ? pkg.inclusions.filter((x) => x !== item)
      : [...pkg.inclusions, item];

    setPackageField("quickInclusions", quickInclusions);
    setPackageField("inclusions", inclusions);
  }

  function addListItem(field: "inclusions" | "exclusions", item: string) {
    const value = item.trim();
    if (!value) return;
    setPackageField(field, [...pkg[field], value]);
  }

  function removeListItem(field: "inclusions" | "exclusions", item: string) {
    setPackageField(field, pkg[field].filter((x) => x !== item));
    if (field === "inclusions") {
      setPackageField("quickInclusions", pkg.quickInclusions.filter((x) => x !== item));
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Quick-add inclusions <Text style={{ color: C.amber }}>*</Text>
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {QUICK_INCLUSIONS.map((item) => {
          const active = pkg.quickInclusions.includes(item);
          return (
            <TouchableOpacity
              key={item}
              onPress={() => toggleQuickInclusion(item)}
              style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: active ? C.teal : "#fff", borderColor: active ? C.teal : C.border }}
            >
              <Text style={{ fontSize: 10, color: active ? "#fff" : C.text }}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Inclusions & exclusions builder
      </Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
        {[
          { title: "Included", field: "inclusions" as const, color: C.green },
          { title: "Excluded", field: "exclusions" as const, color: C.red },
        ].map(({ title, field, color }) => (
          <View key={field} style={{ flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 10, borderWidth: 1.5, borderColor: C.border, borderTopWidth: 3, borderTopColor: color }}>
            <Text style={{ fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6, color, marginBottom: 6 }}>
              {title}
            </Text>
            {pkg[field].map((item) => (
              <View key={item} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 3, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
                <Text style={{ fontSize: 10, color: C.text, flex: 1 }}>{item}</Text>
                <TouchableOpacity onPress={() => removeListItem(field, item)}>
                  <Text style={{ color: C.muted, fontSize: 14 }}>x</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TextInput
              style={{ fontSize: 10, color: C.muted, marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: C.border }}
              placeholder="Add item"
              placeholderTextColor="#B8AFA6"
              onSubmitEditing={(e) => addListItem(field, e.nativeEvent.text)}
              returnKeyType="done"
            />
          </View>
        ))}
      </View>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Accommodation for this package
      </Text>
      {pkg.accommodations.map((acc) => (
        <View key={acc.id} style={{ backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: C.border, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.text, marginBottom: 8 }}>
            {acc.hotelName}
          </Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {[
              { label: "Room type", value: acc.roomType },
              { label: "Meal plan", value: acc.mealPlan },
            ].map(({ label, value }) => (
              <View key={label} style={{ flex: 1, backgroundColor: C.cream2, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 }}>
                <Text style={{ fontSize: 9, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 }}>{label}</Text>
                <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{value}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <TouchableOpacity
        onPress={() =>
          setPackageField("accommodations", [
            ...pkg.accommodations,
            { id: Date.now().toString(), hotelName: "New Hotel", starRating: "4", roomType: "Standard Room", mealPlan: "Breakfast incl." },
          ])
        }
        style={{ width: "100%", borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, paddingVertical: 10, alignItems: "center", marginBottom: 14 }}
      >
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>
          Add accommodation / night
        </Text>
      </TouchableOpacity>

      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Photos for this package <Text style={{ color: C.amber }}>*</Text>
      </Text>
      <View style={{ backgroundColor: C.amberLight, borderLeftWidth: 3, borderLeftColor: C.amber, borderRadius: 6, padding: 10, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15 }}>
          Photos added here are specific to this package. Each package has its
          own gallery and cover image.
        </Text>
      </View>
      <View style={{ borderWidth: 2, borderStyle: "dashed", borderColor: C.border, borderRadius: 14, padding: 16, alignItems: "center", marginBottom: 10, backgroundColor: "#FAFAF8" }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}>
          Add photos for this package
        </Text>
        <Text style={{ fontSize: 10, color: C.muted, marginBottom: 10 }}>
          Destination, hotel, activities - JPG/PNG - max 10MB
        </Text>
        <TouchableOpacity style={{ backgroundColor: C.teal, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 }}>
          <Text style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}>Choose Photos</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
