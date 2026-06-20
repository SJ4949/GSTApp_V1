import React, { useState } from "react";
import {
  FlatList,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  BORDER,
  BURNT_LIGHT,
  BURNT_MID,
  BURNT_PALE,
  CREAM,
  MUTED,
  TEXT,
} from "../constants/colors";
import { useRRForm } from "../form/RideRentalFormik";

const STATE_DISTRICTS: Record<string, string[]> = {
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Nellore",
    "Kurnool",
  ],

  "Arunachal Pradesh": ["Itanagar", "Tawang", "Ziro", "Pasighat"],

  Assam: ["Guwahati", "Dibrugarh", "Silchar", "Jorhat"],

  Bihar: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur"],

  Chhattisgarh: ["Raipur", "Bilaspur", "Durg", "Korba"],

  Goa: [
    "North Goa",
    "South Goa",
    "Panaji",
    "Calangute",
    "Panjim",
    "Baga / Anjuna",
    "Margao",
    "Vasco da Gama",
    "Colva",
    "Palolem",
  ],

  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],

  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala"],

  "Himachal Pradesh": ["Shimla", "Manali", "Dharamshala", "Solan"],

  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"],

  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],

  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur"],

  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur"],

  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],

  Manipur: ["Imphal", "Churachandpur", "Thoubal"],

  Meghalaya: ["Shillong", "Tura", "Jowai"],

  Mizoram: ["Aizawl", "Lunglei", "Champhai"],

  Nagaland: ["Kohima", "Dimapur", "Mokokchung"],

  Odisha: ["Bhubaneswar", "Cuttack", "Puri", "Rourkela"],

  Punjab: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala"],

  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],

  Sikkim: ["Gangtok", "Namchi", "Pelling"],

  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],

  Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],

  Tripura: ["Agartala", "Udaipur", "Dharmanagar"],

  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Noida",
    "Varanasi",
    "Agra",
    "Prayagraj",
  ],

  Uttarakhand: ["Dehradun", "Haridwar", "Nainital", "Haldwani"],

  "West Bengal": ["Kolkata", "Howrah", "Siliguri", "Durgapur"],
};

const STATES = Object.keys(STATE_DISTRICTS);

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      style={{
        width: 38,
        height: 22,
        borderRadius: 11,
        backgroundColor: value ? BURNT_MID : "#C8C0B4",
        position: "relative",
      }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: "#fff",
          position: "absolute",
          top: 2,
          left: value ? 18 : 2,
        }}
      />
    </TouchableOpacity>
  );
}

export default function StepServiceArea() {
  const { values, setField } = useRRForm();
  const [newHub, setNewHub] = useState("");
  const [showStateModal, setShowStateModal] = useState(false);

  function toggleDistrict(d: string) {
    const next = values.districts.includes(d)
      ? values.districts.filter((x) => x !== d)
      : [...values.districts, d];
    setField("districts", next);
  }

  function addHub() {
    if (newHub.trim()) {
      setField("pickupHubs", [...values.pickupHubs, newHub.trim()]);
      setNewHub("");
    }
  }

  const TOGGLES = [
    {
      field: "doorstepDelivery",
      title: "Doorstep delivery (within city)",
      sub: "Extra delivery charge applies",
    },
    {
      field: "airportPickupArea",
      title: "Airport pickup / drop",
      sub: "Dabolim or Mopa (GOX) Airport",
    },
    {
      field: "railwayPickup",
      title: "Railway station handover",
      sub: "Madgaon / Thivim station",
    },
    {
      field: "allowInterstate",
      title: "Allow inter-state travel",
      sub: "Vehicle can cross state border",
    },
    {
      field: "gpsZoneEnforcement",
      title: "GPS-tracked zone enforcement",
      sub: "System alerts if vehicle exits approved zone",
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: CREAM }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Map visual */}
      <View
        style={{
          backgroundColor: "#D8E8F0",
          borderRadius: 12,
          height: 100,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
          overflow: "hidden",
        }}
      >
        <Text style={{ fontSize: 22, marginBottom: 4 }}>📍</Text>
        <Text style={{ fontSize: 11, fontWeight: "500", color: "#8B3A0F" }}>
          {values.districts.length > 0
            ? values.districts.join(", ")
            : "Select service regions below"}
        </Text>
        <Text style={{ fontSize: 10, color: "rgba(26,60,143,0.55)" }}>
          Tap to adjust zones
        </Text>
      </View>

      <Text style={secDiv}>Primary operating state / region *</Text>
      <View style={{ marginBottom: 12 }}>
        <Text style={lbl}>State *</Text>

        <TouchableOpacity
          onPress={() => setShowStateModal(true)}
          style={[
            inp,
            {
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            },
          ]}
        >
          <Text style={{ fontSize: 12, color: values.state ? TEXT : MUTED }}>
            {values.state || "Select state"}
          </Text>

          <Text style={{ color: MUTED, fontSize: 16 }}>⌄</Text>
        </TouchableOpacity>

        <Modal visible={showStateModal} transparent animationType="slide">
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.35)",
              justifyContent: "flex-end",
            }}
          >
            <View
              style={{
                backgroundColor: "#fff",
                borderTopLeftRadius: 18,
                borderTopRightRadius: 18,
                padding: 16,
                maxHeight: "75%",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  marginBottom: 14,
                  color: TEXT,
                }}
              >
                Select State
              </Text>

              <FlatList
                data={STATES}
                keyExtractor={(item) => item}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => {
                      setField("state", item);
                      setShowStateModal(false);
                    }}
                    style={{
                      paddingVertical: 14,
                      borderBottomWidth: 1,
                      borderBottomColor: BORDER,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        color: values.state === item ? BURNT_MID : TEXT,
                        fontWeight: values.state === item ? "600" : "400",
                      }}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />

              <TouchableOpacity
                onPress={() => setShowStateModal(false)}
                style={{
                  marginTop: 12,
                  alignItems: "center",
                  paddingVertical: 12,
                }}
              >
                <Text
                  style={{
                    color: "#C0392B",
                    fontWeight: "600",
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>

      <Text style={secDiv}>Districts / areas covered *</Text>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 12,
        }}
      >
        {(STATE_DISTRICTS[values.state] || []).map((d) => {
          const on = values.districts.includes(d);
          return (
            <TouchableOpacity
              key={d}
              onPress={() => toggleDistrict(d)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: on ? BURNT_MID : BORDER,
                backgroundColor: on ? BURNT_MID : "#fff",
              }}
            >
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>
                {d}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv}>Delivery & return options</Text>
      {TOGGLES.map((row) => (
        <View
          key={row.field}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: BORDER,
            borderRadius: 10,
            padding: 11,
            marginBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: TEXT }}>
              {row.title}
            </Text>
            {row.sub ? (
              <Text style={{ fontSize: 10, color: MUTED }}>{row.sub}</Text>
            ) : null}
          </View>
          <Toggle
            value={(values as any)[row.field]}
            onToggle={() => setField(row.field, !(values as any)[row.field])}
          />
        </View>
      ))}

      {values.doorstepDelivery && (
        <View style={{ marginBottom: 12 }}>
          <Text style={lbl}>Delivery charge (if applicable)</Text>
          <TextInput
            value={values.deliveryCharge}
            onChangeText={(v) => setField("deliveryCharge", v)}
            style={inp}
            placeholder="e.g. ₹150 – ₹300 depending on distance"
            placeholderTextColor={MUTED}
          />
        </View>
      )}

      {values.gpsZoneEnforcement && (
        <View style={{ marginBottom: 12 }}>
          <Text style={lbl}>Zone-exit penalty (optional)</Text>
          <TextInput
            value={values.zoneExitPenalty}
            onChangeText={(v) => setField("zoneExitPenalty", v)}
            style={inp}
            placeholder="e.g. ₹1,000 per zone breach…"
            placeholderTextColor={MUTED}
          />
        </View>
      )}

      <Text style={secDiv}>Pickup hubs / garage locations</Text>
      {values.pickupHubs.map((hub, i) => (
        <View
          key={i}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: i === 0 ? BURNT_LIGHT : "#fff",
            borderWidth: 1.5,
            borderColor: i === 0 ? BURNT_PALE : BORDER,
            borderRadius: 10,
            padding: 11,
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 16 }}>📍</Text>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "500",
                color: i === 0 ? BURNT_MID : TEXT,
              }}
            >
              Hub {i + 1} – {hub}
            </Text>
            <Text style={{ fontSize: 10, color: MUTED }}>
              {i === 0 ? "Main pickup point" : "Additional hub"}
            </Text>
          </View>
          {i === 0 && (
            <Text style={{ fontSize: 10, color: BURNT_MID, fontWeight: "600" }}>
              Primary
            </Text>
          )}
          {i > 0 && (
            <TouchableOpacity
              onPress={() =>
                setField(
                  "pickupHubs",
                  values.pickupHubs.filter((_, j) => j !== i),
                )
              }
            >
              <Text style={{ fontSize: 10, color: "#C0392B" }}>Remove</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput
          value={newHub}
          onChangeText={setNewHub}
          style={[inp, { flex: 1 }]}
          placeholder="Hub address or landmark…"
          placeholderTextColor={MUTED}
        />
        <TouchableOpacity
          onPress={addHub}
          style={{
            backgroundColor: BURNT_MID,
            borderRadius: 10,
            paddingHorizontal: 14,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600", fontSize: 12 }}>
            + Add
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const secDiv = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: MUTED,
  marginBottom: 8,
  marginTop: 4,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: BORDER,
};
const lbl = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: MUTED,
  marginBottom: 4,
};
const inp = {
  backgroundColor: "#fff",
  borderWidth: 1.5,
  borderColor: BORDER,
  borderRadius: 10,
  paddingHorizontal: 12,
  paddingVertical: 9,
  fontSize: 12,
  color: TEXT,
  minHeight: 38,
};
