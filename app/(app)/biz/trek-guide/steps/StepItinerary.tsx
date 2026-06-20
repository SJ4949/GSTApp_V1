import { useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTrekGuideForm } from "../form/TrekGuideFormik";
import type { ItineraryDay } from "../types";

const C = {
  forestMid: "#2D7A47",
  forest: "#1E5631",
  forestLight: "#E8F5EE",
  border: "#DDD5C8",
  muted: "#7A7268",
  text: "#1C2B3A",
  cream2: "#EEE8DF",
  amber: "#E8A04A",
  amberLight: "#FDF8F1",
};

function SectionLabel({
  label,
  note,
}: {
  label: string;
  note?: string;
}) {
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
      {label}{" "}
      {note && (
        <Text style={{ fontSize: 9, color: "#B0A898", fontWeight: "400" }}>
          {note}
        </Text>
      )}
    </Text>
  );
}

function DayCard({
  day,
  index,
  onEdit,
  onRemove,
}: {
  day: ItineraryDay;
  index: number;
  onEdit: (d: ItineraryDay) => void;
  onRemove: () => void;
}) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: C.border,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <View
          style={{
            backgroundColor: C.forestLight,
            borderRadius: 20,
            paddingHorizontal: 10,
            paddingVertical: 3,
          }}
        >
          <Text
            style={{ fontSize: 10, fontWeight: "700", color: C.forest }}
          >
            ⛺ Day {index + 1}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity onPress={() => onEdit(day)}>
            <Text style={{ fontSize: 10, color: C.amber }}>Edit ✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onRemove}>
            <Text style={{ fontSize: 10, color: "#C0392B" }}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text
        style={{
          fontSize: 12,
          fontWeight: "700",
          color: C.text,
          marginBottom: 4,
        }}
      >
        {day.title}
      </Text>
      <Text
        style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}
      >
        {day.description}
      </Text>

      <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
        {day.distance ? (
          <View
            style={{
              backgroundColor: C.cream2,
              borderRadius: 6,
              paddingHorizontal: 8,
              paddingVertical: 4,
            }}
          >
            <Text style={{ fontSize: 9, color: C.text }}>
              📏 <Text style={{ color: C.forestMid, fontWeight: "700" }}>{day.distance}</Text>
            </Text>
          </View>
        ) : null}
        {day.elevationGain ? (
          <View
            style={{
              backgroundColor: C.cream2,
              borderRadius: 6,
              paddingHorizontal: 8,
              paddingVertical: 4,
            }}
          >
            <Text style={{ fontSize: 9, color: C.text }}>
              ⬆️ <Text style={{ color: C.forestMid, fontWeight: "700" }}>{day.elevationGain}</Text>
            </Text>
          </View>
        ) : null}
        {day.campsite ? (
          <View
            style={{
              backgroundColor: C.cream2,
              borderRadius: 6,
              paddingHorizontal: 8,
              paddingVertical: 4,
            }}
          >
            <Text style={{ fontSize: 9, color: C.text }}>
              🏕️ <Text style={{ color: C.forestMid, fontWeight: "700" }}>{day.campsite}</Text>
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function AddDayModal({
  existing,
  onSave,
  onClose,
}: {
  existing?: ItineraryDay;
  onSave: (d: ItineraryDay) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [distance, setDistance] = useState(existing?.distance ?? "");
  const [elevationGain, setElevationGain] = useState(existing?.elevationGain ?? "");
  const [campsite, setCampsite] = useState(existing?.campsite ?? "");
  const [altitude, setAltitude] = useState(existing?.altitude ?? "");

  const save = () => {
    if (!title.trim()) return;
    onSave({
      id: existing?.id ?? String(Date.now()),
      title: title.trim(),
      description: description.trim(),
      distance,
      elevationGain,
      campsite,
      altitude,
    });
  };

  return (
    <View
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1.5,
        borderColor: C.forestMid,
      }}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: "700",
          color: C.text,
          marginBottom: 12,
        }}
      >
        {existing ? "Edit Day" : "Add Day"}
      </Text>

      {[
        { label: "Day title *", val: title, set: setTitle, ph: "e.g. Manali → Jobra → Chika Camp" },
        {
          label: "Description",
          val: description,
          set: setDescription,
          ph: "Activities, highlights, meals…",
          multi: true,
        },
        { label: "Distance", val: distance, set: setDistance, ph: "e.g. 4 km" },
        { label: "Elevation gain/loss", val: elevationGain, set: setElevationGain, ph: "e.g. +350m" },
        { label: "Campsite / end point", val: campsite, set: setCampsite, ph: "e.g. Chika Meadow" },
        { label: "Altitude", val: altitude, set: setAltitude, ph: "e.g. 3100m" },
      ].map((f) => (
        <View key={f.label}>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "700",
              color: C.muted,
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginBottom: 4,
            }}
          >
            {f.label}
          </Text>
          <TextInput
            value={f.val}
            onChangeText={f.set}
            placeholder={f.ph}
            placeholderTextColor="#B0A898"
            multiline={"multi" in f && f.multi}
            numberOfLines={"multi" in f && f.multi ? 3 : 1}
            textAlignVertical={"multi" in f && f.multi ? "top" : "center"}
            style={{
              backgroundColor: "#F8F6F2",
              borderRadius: 8,
              padding: 10,
              fontSize: 12,
              color: C.text,
              marginBottom: 10,
              minHeight: "multi" in f && f.multi ? 66 : 38,
            }}
          />
        </View>
      ))}

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity
          onPress={onClose}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: C.border,
            borderRadius: 10,
            padding: 10,
            alignItems: "center",
          }}
        >
          <Text style={{ color: C.muted, fontWeight: "600" }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={save}
          style={{
            flex: 1,
            backgroundColor: C.forestMid,
            borderRadius: 10,
            padding: 10,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>Save Day</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function StepItinerary() {
  const { values, setFieldValue } = useTrekGuideForm();
  const [showModal, setShowModal] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const handleSaveDay = (day: ItineraryDay) => {
    const current = [...values.itinerary];
    if (editIndex !== null) {
      current[editIndex] = day;
    } else {
      current.push(day);
    }
    setFieldValue("itinerary", current);
    setShowModal(false);
    setEditIndex(null);
  };

  const removeDay = (idx: number) => {
    const current = [...values.itinerary];
    current.splice(idx, 1);
    setFieldValue("itinerary", current);
  };

  return (
    <ScrollView
      style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Tip */}
      <View
        style={{
          backgroundColor: C.amberLight,
          borderLeftWidth: 3,
          borderLeftColor: C.amber,
          borderRadius: 6,
          padding: 10,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 16 }}>
          <Text style={{ fontWeight: "700", color: "#C47E2A" }}>Tip: </Text>
          Include campsite names, distances walked, altitude gained, and key
          highlights for each day. Detailed itineraries get 2× more bookings.
        </Text>
      </View>

      {/* Add / edit modal */}
      {showModal && (
        <AddDayModal
          existing={editIndex !== null ? values.itinerary[editIndex] : undefined}
          onSave={handleSaveDay}
          onClose={() => {
            setShowModal(false);
            setEditIndex(null);
          }}
        />
      )}

      {/* Day cards */}
      {values.itinerary.map((day, idx) => (
        <DayCard
          key={day.id}
          day={day}
          index={idx}
          onEdit={() => {
            setEditIndex(idx);
            setShowModal(true);
          }}
          onRemove={() => removeDay(idx)}
        />
      ))}

      {/* Add day button */}
      {!showModal && (
        <TouchableOpacity
          onPress={() => {
            setEditIndex(null);
            setShowModal(true);
          }}
          style={{
            width: "100%",
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: C.border,
            borderRadius: 12,
            padding: 12,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 6,
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 16, color: C.forestMid }}>+</Text>
          <Text
            style={{ fontSize: 12, fontWeight: "500", color: C.muted }}
          >
            Add / edit day
          </Text>
        </TouchableOpacity>
      )}

      {/* Route map */}
      <SectionLabel label="Route map" note="(recommended)" />
      <View
        style={{
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 14,
          padding: 16,
          alignItems: "center",
          backgroundColor: "#F8F6F2",
        }}
      >
        <Text style={{ fontSize: 26, marginBottom: 6 }}>🗺️</Text>
        <Text
          style={{ fontSize: 12, fontWeight: "500", color: C.text, marginBottom: 3 }}
        >
          Upload route map image
        </Text>
        <Text
          style={{ fontSize: 10, color: C.muted, marginBottom: 10 }}
        >
          JPG/PNG · Shows trekkers the path
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: C.forestMid,
            borderRadius: 8,
            paddingHorizontal: 16,
            paddingVertical: 8,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}>
            Upload Map
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
