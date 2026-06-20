// Step 7: Location & Trek Tags
import React, { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { BLUE, BLUE_BG, BORDER, CREAM, MUTED, OLIVE, OLIVE_LIGHT, OLIVE_MID, OLIVE_PALE, TEXT } from "../constants/colors";

const REGIONS = ["🏔️ Himachal Pradesh","🏔️ Uttarakhand","🏔️ Ladakh","🏔️ Kashmir","🌿 Northeast India","🌄 Western Ghats","🌴 Andaman & Nicobar","🏕️ Rajasthan","🌊 Goa / Coastal"];
const TREKS = ["Hampta Pass","Kedarkantha","Chadar Trek","Roopkund","Valley of Flowers","Pin Parvati Pass","Bali Pass","Goecha La","Sandakphu","Dzongri","Rupin Pass"];
const ACTIVITIES = ["🧗 Rock climbing","🚵 Mountain biking","🏕️ Camping","🌊 River crossing","❄️ Winter sports","🪂 Paragliding","🚣 Rafting","🤿 Diving"];

const REGION_SUBS: Record<string, string> = {
  "🏔️ Himachal Pradesh": "Manali, Shimla, Spiti, Dharamshala",
  "🏔️ Uttarakhand": "Rishikesh, Kedarnath, Auli, Munsiyari",
  "🏔️ Ladakh": "Leh, Nubra, Pangong, Zanskar",
  "🏔️ Kashmir": "Srinagar, Sonamarg, Gulmarg",
  "🌿 Northeast India": "Meghalaya, Arunachal, Sikkim",
  "🌄 Western Ghats": "Coorg, Munnar, Kudremukh",
  "🌴 Andaman & Nicobar": "Port Blair, Havelock, Neil",
  "🏕️ Rajasthan": "Jaisalmer, Pushkar, Ranthambore",
  "🌊 Goa / Coastal": "North Goa, South Goa, Coastal routes",
};

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? OLIVE_MID : "#BEC8AE", position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepLocationTrekTags() {
  const { values, setField } = useGAForm();
  const pd = values.productDetails;
  const [trekSearch, setTrekSearch] = useState("");

  function setPD(field: string, val: any) {
    setField("productDetails", { ...pd, [field]: val });
  }
  function toggleArr(arr: string[] = [], val: string, field: string) {
    const next = arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
    setPD(field, next);
  }
  function removeRegion(r: string) {
    setPD("regionTags", (pd.regionTags ?? []).filter((x) => x !== r));
  }

  const filteredTreks = TREKS.filter((t) => t.toLowerCase().includes(trekSearch.toLowerCase()));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: OLIVE_LIGHT, borderLeftWidth: 3, borderLeftColor: OLIVE_MID, borderRadius: 6, padding: 9, marginBottom: 14 }}>
        <Text style={{ fontSize: 10, color: OLIVE, lineHeight: 16 }}>🌿 <Text style={{ fontWeight: "700" }}>Location tagging is optional.</Text> Adding region or trek tags dramatically improves discovery — when someone searches for gear near Manali or for the Hampta Pass trek, your product will appear.</Text>
      </View>

      {/* Region chips */}
      <Text style={secDiv}>Regions where this product is recommended (optional)</Text>
      <View style={{ backgroundColor: BLUE_BG, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>📍</Text>
        <Text style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 16 }}>Tag regions where this product is particularly useful. Boots suited for Himalayan cold treks will appear when someone in Manali searches for trekking footwear.</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {REGIONS.map((r) => {
          const on = (pd.regionTags ?? []).includes(r);
          return (
            <TouchableOpacity key={r} onPress={() => toggleArr(pd.regionTags, r, "regionTags")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{r}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Active region tags */}
      {(pd.regionTags ?? []).map((r) => (
        <View key={r} style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 9, marginBottom: 7 }}>
          <Text style={{ fontSize: 16 }}>🏔️</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: "500", color: TEXT }}>{r.replace(/^[^\s]+ /, "")}</Text>
            <Text style={{ fontSize: 10, color: MUTED }}>{REGION_SUBS[r] ?? ""}</Text>
          </View>
          <TouchableOpacity onPress={() => removeRegion(r)} style={{ borderWidth: 1, borderColor: BORDER, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 2 }}>
            <Text style={{ fontSize: 11, color: MUTED }}>Remove</Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Trek tags */}
      <Text style={secDiv}>Tag to specific treks (optional — highly recommended)</Text>
      <View style={{ backgroundColor: BLUE_BG, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>🥾</Text>
        <Text style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 16 }}>When someone reads about the Hampta Pass trek on StayDirect, they'll see gear recommended for that trek. Tag your product to the treks it's best suited for.</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {filteredTreks.map((t) => {
          const on = (pd.trekTags ?? []).includes(t);
          return (
            <TouchableOpacity key={t} onPress={() => toggleArr(pd.trekTags, t, "trekTags")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{t}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <TextInput value={trekSearch} onChangeText={setTrekSearch} style={[inp, { marginBottom: 10 }]} placeholder="+ Search and add any trek name…" placeholderTextColor={MUTED} />
      {/* Active trek pills */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 14 }}>
        {(pd.trekTags ?? []).map((t) => (
          <TouchableOpacity key={t} onPress={() => toggleArr(pd.trekTags, t, "trekTags")}
            style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: OLIVE_LIGHT, borderWidth: 1, borderColor: OLIVE_PALE, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, margin: 3 }}>
            <Text style={{ fontSize: 10, color: OLIVE_MID, fontWeight: "500" }}>{t}</Text>
            <Text style={{ fontSize: 11, color: OLIVE_MID }}>×</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Activity tags */}
      <Text style={secDiv}>Tag to adventure activities (optional)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {ACTIVITIES.map((a) => {
          const on = (pd.activityTags ?? []).includes(a);
          return (
            <TouchableOpacity key={a} onPress={() => toggleArr(pd.activityTags, a, "activityTags")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{a}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Physical presence */}
      <Text style={secDiv}>Seller's physical presence (if you have a physical shop)</Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 11, marginBottom: 8 }}>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: TEXT }}>I have a physical store</Text>
          <Text style={{ fontSize: 10, color: MUTED }}>Show your shop location to nearby buyers</Text>
        </View>
        <Toggle value={values.hasPhysicalStore} onToggle={() => setField("hasPhysicalStore", !values.hasPhysicalStore)} />
      </View>
      {values.hasPhysicalStore && (
        <>
          <View style={{ marginBottom: 10 }}>
            <Text style={lbl}>Shop / showroom city</Text>
            <TouchableOpacity style={[inp, { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
              <Text style={{ fontSize: 12, color: TEXT }}>{values.shopCity || "Select city"}</Text>
              <Text style={{ color: MUTED }}>›</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 11, marginBottom: 8 }}>
            <View>
              <Text style={{ fontSize: 12, fontWeight: "500", color: TEXT }}>In-store pickup available</Text>
              <Text style={{ fontSize: 10, color: MUTED }}>Buyers near your shop can pick up in person</Text>
            </View>
            <Toggle value={values.inStorePickup} onToggle={() => setField("inStorePickup", !values.inStorePickup)} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
const lbl = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 4 };
const inp = { backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: TEXT, minHeight: 38 };
