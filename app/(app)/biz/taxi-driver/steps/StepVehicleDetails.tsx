import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FUEL_TYPES, VEHICLE_AMENITIES, VEHICLE_CATEGORIES } from "../constants";
import { useTaxiDriverForm } from "../form/TaxiDriverFormik";

const C = {
  royalMid: "#2352C4",
  royalLight: "#E8EFFE",
  royalPale: "#C5D3F5",
  border: "#DDDAD0",
  muted: "#7A7570",
  text: "#1C2B3A",
  blue: "#1565C0",
  blueBg: "#E8F1FB",
  cream: "#F7F6F2",
  cream2: "#EEEAE0",
  navy: "#1C2B3A",
};

function SectionLabel({ label, note }: { label: string; note?: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
        marginTop: 14,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
        gap: 6,
      }}
    >
      <Text
        style={{
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.7,
          textTransform: "uppercase",
          color: C.muted,
        }}
      >
        {label}
      </Text>
      {note ? (
        <Text style={{ fontSize: 9, color: "#B0ABA0" }}>{note}</Text>
      ) : null}
    </View>
  );
}

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  required,
  style: styleProp,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  style?: object;
}) {
  return (
    <View style={[{ marginBottom: 10 }, styleProp]}>
      <Text
        style={{
          fontSize: 10,
          fontWeight: "700",
          letterSpacing: 0.7,
          textTransform: "uppercase",
          color: C.muted,
          marginBottom: 5,
        }}
      >
        {label} {required && <Text style={{ color: "#E8A04A" }}>*</Text>}
      </Text>
      <TextInput
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 10,
          padding: 11,
          fontSize: 12,
          color: C.text,
          minHeight: 42,
        }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#B0ABA0"
      />
    </View>
  );
}

function ChipGroup({
  options,
  selected,
  onToggle,
  single,
}: {
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  single?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {options.map((opt) => {
        const active = single ? selected[0] === opt : selected.includes(opt);
        return (
          <TouchableOpacity
            key={opt}
            onPress={() => onToggle(opt)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              borderWidth: 1,
              backgroundColor: active ? C.royalMid : "#fff",
              borderColor: active ? C.royalMid : C.border,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                color: active ? "#fff" : C.text,
                fontWeight: active ? "600" : "400",
              }}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function StepVehicleDetails() {
  const { values, setFieldValue, errors, touched } = useTaxiDriverForm();

  const toggleAmenity = (a: string) => {
    const cur = values.amenities;
    setFieldValue(
      "amenities",
      cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a],
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Vehicle category */}
      <SectionLabel label="Vehicle category" note="*" />
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 4,
        }}
      >
        {VEHICLE_CATEGORIES.map((cat) => {
          const sel = values.vehicleCategory === cat.label;
          return (
            <TouchableOpacity
              key={cat.label}
              onPress={() => setFieldValue("vehicleCategory", cat.label)}
              style={{
                width: "47%",
                backgroundColor: sel ? C.royalLight : "#fff",
                borderWidth: 1.5,
                borderColor: sel ? C.royalMid : C.border,
                borderRadius: 12,
                padding: 12,
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: sel ? C.royalPale : C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 6,
                }}
              >
                <Text style={{ fontSize: 21 }}>{cat.emoji}</Text>
              </View>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "500",
                  color: C.text,
                  marginBottom: 2,
                  textAlign: "center",
                }}
              >
                {cat.label}
              </Text>
              <Text
                style={{ fontSize: 9, color: C.muted, textAlign: "center" }}
              >
                {cat.desc}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Vehicle identity */}
      <SectionLabel label="Vehicle identity" />
      <FieldInput
        label="Registration number (plate)"
        value={values.registrationNumber}
        onChangeText={(v) => setFieldValue("registrationNumber", v)}
        placeholder="e.g. MH 12 AB 4567"
        required
      />
      {touched.registrationNumber && errors.registrationNumber ? (
        <Text style={{ color: "#C0392B", fontSize: 12, marginBottom: 8 }}>
          {errors.registrationNumber as string}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Make / brand"
            value={values.make}
            onChangeText={(v) => setFieldValue("make", v)}
            placeholder="e.g. Toyota"
            required
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Model"
            value={values.model}
            onChangeText={(v) => setFieldValue("model", v)}
            placeholder="e.g. Innova Crysta"
            required
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Year of manufacture"
            value={values.year}
            onChangeText={(v) => setFieldValue("year", v)}
            placeholder="e.g. 2021"
            required
          />
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Colour"
            value={values.colour}
            onChangeText={(v) => setFieldValue("colour", v)}
            placeholder="e.g. White"
            required
          />
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <View style={{ marginBottom: 10 }}>
            <Text
              style={{
                fontSize: 10,
                fontWeight: "700",
                letterSpacing: 0.7,
                textTransform: "uppercase",
                color: C.muted,
                marginBottom: 5,
              }}
            >
              Fuel type <Text style={{ color: "#E8A04A" }}>*</Text>
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5 }}>
              {FUEL_TYPES.map((f) => {
                const sel = values.fuelType === f;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setFieldValue("fuelType", f)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 20,
                      borderWidth: 1,
                      backgroundColor: sel ? C.royalMid : "#fff",
                      borderColor: sel ? C.royalMid : C.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        color: sel ? "#fff" : C.text,
                        fontWeight: sel ? "600" : "400",
                      }}
                    >
                      {f}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <FieldInput
            label="Seating capacity"
            value={values.seatingCapacity}
            onChangeText={(v) => setFieldValue("seatingCapacity", v)}
            placeholder="e.g. 6 + driver"
            required
          />
        </View>
      </View>

      <FieldInput
        label="Chassis / VIN number"
        value={values.chassisNumber}
        onChangeText={(v) => setFieldValue("chassisNumber", v)}
        placeholder="17-character VIN…"
        required
      />
      <FieldInput
        label="Engine number"
        value={values.engineNumber}
        onChangeText={(v) => setFieldValue("engineNumber", v)}
        placeholder="As on RC Book…"
        required
      />

      {/* Amenities */}
      <SectionLabel label="Vehicle amenities & features" />
      <ChipGroup
        options={VEHICLE_AMENITIES}
        selected={values.amenities}
        onToggle={toggleAmenity}
      />

      {/* Vehicle preview card */}
      <SectionLabel label="Vehicle preview" />
      <View
        style={{
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: C.border,
          borderRadius: 16,
          overflow: "hidden",
          marginBottom: 12,
        }}
      >
        <View
          style={{
            height: 90,
            backgroundColor: C.royalPale,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 44 }}>🚙</Text>
          {values.registrationNumber ? (
            <View
              style={{
                position: "absolute",
                bottom: 8,
                backgroundColor: "#fff",
                borderWidth: 2,
                borderColor: C.navy,
                borderRadius: 6,
                paddingHorizontal: 12,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  letterSpacing: 1,
                  color: C.navy,
                }}
              >
                {values.registrationNumber}
              </Text>
            </View>
          ) : null}
        </View>
        <View style={{ padding: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: "600", color: C.text, marginBottom: 2 }}>
            {values.make && values.model
              ? `${values.make} ${values.model}${values.colour ? ` · ${values.colour}` : ""}${values.year ? ` · ${values.year}` : ""}`
              : "Vehicle details will appear here"}
          </Text>
          <Text style={{ fontSize: 10, color: C.muted, marginBottom: 10 }}>
            {values.vehicleCategory}
            {values.fuelType ? ` · ${values.fuelType}` : ""}
            {values.seatingCapacity ? ` · ${values.seatingCapacity} passengers` : ""}
          </Text>
          <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
            {values.amenities.slice(0, 4).map((a) => (
              <View
                key={a}
                style={{
                  backgroundColor: C.royalLight,
                  borderRadius: 5,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                }}
              >
                <Text
                  style={{ fontSize: 9, fontWeight: "600", color: C.royalMid }}
                >
                  {a}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Vehicle photos */}
      <SectionLabel label="Vehicle photos" note="* min 4" />
      <View
        style={{
          backgroundColor: "#FDF8F1",
          borderLeftWidth: 3,
          borderLeftColor: "#E8A04A",
          borderRadius: 6,
          padding: 10,
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 16 }}>
          <Text style={{ fontWeight: "700" }}>Required: </Text>
          Front, rear, driver's side, interior. Clear photos, clean vehicle
          only.
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 7,
          marginBottom: 8,
        }}
      >
        {["📷 Front", "📷 Rear", "📷 Side", "📷 Interior", "+ Add more"].map(
          (label, i) => (
            <TouchableOpacity
              key={i}
              style={{
                width: "30%",
                aspectRatio: 4 / 3,
                borderRadius: 10,
                borderWidth: 1.5,
                borderStyle: "dashed",
                borderColor: C.border,
                backgroundColor: "#F8F6F2",
                alignItems: "center",
                justifyContent: "center",
                gap: 3,
              }}
            >
              <Text style={{ fontSize: 22 }}>
                {label.startsWith("📷") ? "📷" : "+"}
              </Text>
              <Text style={{ fontSize: 9, color: "#B0ABA0" }}>
                {label.replace("📷 ", "")}
              </Text>
            </TouchableOpacity>
          ),
        )}
      </View>
    </ScrollView>
  );
}
