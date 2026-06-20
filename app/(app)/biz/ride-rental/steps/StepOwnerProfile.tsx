import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import React, { useRef, useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import {
  AMBER,
  BORDER,
  BURNT_MID,
  CREAM,
  GREEN,
  GREEN_BG,
  MUTED,
  TEXT,
} from "../constants/colors";
import { useRRForm } from "../form/RideRentalFormik";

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

function Field({
  label,
  req,
  opt,
  value,
  onChangeText,
  placeholder,
  multiline,
}: any) {
  return (
    <View style={{ marginBottom: 11 }}>
      <Text style={lbl}>
        {label} {req && <Text style={{ color: AMBER }}>*</Text>}
        {opt && (
          <Text
            style={{
              color: "#B0AA9E",
              fontWeight: "400",
              textTransform: "none",
              fontSize: 9,
            }}
          >
            {" "}
            (optional)
          </Text>
        )}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={MUTED}
        multiline={multiline}
        style={[inp, multiline && { minHeight: 70, textAlignVertical: "top" }]}
      />
    </View>
  );
}

export default function StepOwnerProfile() {
  const COUNTRY_CODES = [
    { flag: "🇮🇳", code: "+91", country: "India" },
    { flag: "🇺🇸", code: "+1", country: "USA" },
    { flag: "🇬🇧", code: "+44", country: "UK" },
    { flag: "🇦🇪", code: "+971", country: "UAE" },
    { flag: "🇸🇬", code: "+65", country: "Singapore" },
    { flag: "🇨🇦", code: "+1", country: "Canada" },
    { flag: "🇦🇺", code: "+61", country: "Australia" },
  ];
  const { values, setField } = useRRForm();
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ x: 0, y: 0 });
  const [cropModalVisible, setCropModalVisible] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [whatsappSame, setWhatsappSame] = useState(false);
  const [waCodeOpen, setWaCodeOpen] = useState(false);
  const [waCode, setWaCode] = useState(COUNTRY_CODES[0]);

  const toggleWhatsapp = (val: boolean) => {
    setWhatsappSame(val);
    if (val) setField("whatsapp", values.mobile);
    else setField("whatsapp", "");
  };

  const countryTriggerRef = useRef<any>(null);

  async function handlePickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert("Permission is required to access photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      const imageUri = result.assets[0].uri;

      setTempImage(imageUri);
      setCropModalVisible(true);
    }
  }

  async function handleCropImage() {
    if (!tempImage) return;

    try {
      const cropped = await ImageManipulator.manipulateAsync(
        tempImage,
        [
          {
            crop: {
              originX: 0,
              originY: 0,
              width: 500,
              height: 500,
            },
          },
        ],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
        },
      );

      setField("profilePhoto", cropped.uri);

      setCropModalVisible(false);
      setTempImage(null);
    } catch (e) {
      console.log(e);
    }
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: CREAM }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Profile photo */}
      <Text style={secDiv}>Profile photo / company logo</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          marginBottom: 14,
        }}
      >
        <View
          style={{
            width: 68,
            height: 68,
            borderRadius: 34,
            backgroundColor: "#E8D5C0",
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 2,
            borderColor: BORDER,
            overflow: "hidden",
          }}
        >
          {values.profilePhoto ? (
            <Image
              source={{ uri: values.profilePhoto }}
              style={{
                width: "100%",
                height: "100%",
              }}
            />
          ) : (
            <Text style={{ fontSize: 26 }}>🚗</Text>
          )}
        </View>
        <View>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: TEXT,
              marginBottom: 3,
            }}
          >
            Company logo or owner photo
          </Text>
          <Text style={{ fontSize: 10, color: MUTED, marginBottom: 8 }}>
            Square · min 400×400px
          </Text>
          <TouchableOpacity
            onPress={handlePickImage}
            style={{
              backgroundColor: BURNT_MID,
              borderRadius: 8,
              paddingHorizontal: 14,
              paddingVertical: 7,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: "500", color: "#fff" }}>
              Upload Photo
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Info */}
      <View
        style={{
          backgroundColor: "#E8F1FB",
          borderRadius: 10,
          padding: 10,
          flexDirection: "row",
          gap: 8,
          marginBottom: 14,
        }}
      >
        <Text style={{ fontSize: 13 }}>💡</Text>
        <Text
          style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 16 }}
        >
          Your <Text style={{ fontWeight: "700" }}>full legal name</Text> is for
          verification. Your{" "}
          <Text style={{ fontWeight: "700" }}>business / brand name</Text> is
          what renters see. Both can be different.
        </Text>
      </View>

      <Text style={secDiv}>Name details</Text>
      <Field
        label="Full legal name"
        req
        value={values.legalName}
        onChangeText={(v: string) => setField("legalName", v)}
        placeholder="e.g. Vikram Sharma Kulkarni"
      />
      <Field
        label="Business / brand name"
        req
        value={values.brandName}
        onChangeText={(v: string) => setField("brandName", v)}
        placeholder="e.g. GoRide Goa Rentals"
      />
      <Field
        label="Tagline"
        req
        value={values.tagline}
        onChangeText={(v: string) => setField("tagline", v)}
        placeholder='"Explore Goa your way — bikes & cars on demand"'
      />
      <Field
        label="About / description"
        req
        opt
        value={values.about}
        onChangeText={(v: string) => setField("about", v)}
        placeholder="Tell renters about your fleet, service quality, what makes you different…"
        multiline
      />

      <Text style={secDiv}>Contact details</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Mobile number *</Text>
          <View
            style={[
              inp,
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              },
            ]}
          >
            {/* Country code trigger */}
            <TouchableOpacity
              ref={countryTriggerRef}
              onPress={() => {
                countryTriggerRef.current?.measureInWindow(
                  (x: number, y: number, _w: number, height: number) => {
                    setDropdownPos({ x, y: y + height });
                    setCountryDropdownOpen(true);
                  },
                );
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingRight: 10,
                borderRightWidth: 1,
                borderRightColor: BORDER,
              }}
            >
              <Text style={{ fontSize: 14 }}>{selectedCountry.flag}</Text>
              <Text style={{ fontSize: 12, color: TEXT, fontWeight: "500" }}>
                {selectedCountry.code}
              </Text>
              <Text style={{ fontSize: 9, color: MUTED }}>▼</Text>
            </TouchableOpacity>

            {/* Phone input */}
            <TextInput
              value={values.mobile}
              onChangeText={(v) => setField("mobile", v)}
              placeholder="98202 34567"
              placeholderTextColor={MUTED}
              style={{ paddingStart: 10, flex: 1, fontSize: 12, color: TEXT }}
              keyboardType="phone-pad"
            />

            <Text
              style={{
                fontSize: 9,
                backgroundColor: GREEN_BG,
                color: GREEN,
                paddingHorizontal: 6,
                paddingVertical: 2,
                borderRadius: 5,
                fontWeight: "600",
              }}
            >
              ✓ OTP
            </Text>

            {/* Floating dropdown */}
            <Modal
              visible={countryDropdownOpen}
              transparent
              animationType="none"
              onRequestClose={() => setCountryDropdownOpen(false)}
            >
              <TouchableWithoutFeedback
                onPress={() => setCountryDropdownOpen(false)}
              >
                <View style={{ flex: 1 }}>
                  <TouchableWithoutFeedback>
                    <View
                      style={{
                        position: "absolute",
                        top: dropdownPos.y,
                        left: dropdownPos.x,
                        width: 200,
                        backgroundColor: "#fff",
                        borderRadius: 10,
                        borderWidth: 1.5,
                        borderColor: BORDER,
                        overflow: "hidden",
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.1,
                        shadowRadius: 10,
                        elevation: 20,
                      }}
                    >
                      {COUNTRY_CODES.map((c, i) => (
                        <TouchableOpacity
                          key={`${c.country}`}
                          onPress={() => {
                            setSelectedCountry(c);
                            setCountryDropdownOpen(false);
                          }}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                            paddingHorizontal: 12,
                            paddingVertical: 9,
                            borderTopWidth: i === 0 ? 0 : 1,
                            borderTopColor: BORDER,
                            backgroundColor:
                              selectedCountry.country === c.country
                                ? "#F9F5F0"
                                : "#fff",
                          }}
                        >
                          <Text style={{ fontSize: 16 }}>{c.flag}</Text>
                          <Text
                            style={{
                              fontSize: 12,
                              color: TEXT,
                              fontWeight: "500",
                              flex: 1,
                            }}
                          >
                            {c.country}
                          </Text>
                          <Text style={{ fontSize: 12, color: MUTED }}>
                            {c.code}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </TouchableWithoutFeedback>
                </View>
              </TouchableWithoutFeedback>
            </Modal>
          </View>
        </View>
      </View>
      {/* WhatsApp */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: BORDER,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          marginBottom: 8,
        }}
      >
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: TEXT }}>WhatsApp same as mobile</Text>
          <Text style={{ fontSize: 10, color: MUTED, marginTop: 1 }}>Uses the mobile number entered above</Text>
        </View>
        <Toggle value={whatsappSame} onToggle={() => toggleWhatsapp(!whatsappSame)} />
      </View>
      {!whatsappSame && (
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
          <View style={{ width: 84 }}>
            <TouchableOpacity
              onPress={() => setWaCodeOpen(!waCodeOpen)}
              style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 10, height: 38, justifyContent: "center", flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Text style={{ fontSize: 14 }}>{waCode.flag}</Text>
              <Text style={{ fontSize: 12, color: TEXT, fontWeight: "500" }}>{waCode.code}</Text>
              <Text style={{ fontSize: 9, color: MUTED }}>▼</Text>
            </TouchableOpacity>
            {waCodeOpen && (
              <View style={{ position: "absolute", top: 44, left: 0, width: 190, backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, overflow: "hidden", zIndex: 200, elevation: 20 }}>
                {COUNTRY_CODES.map((c, i) => (
                  <TouchableOpacity
                    key={c.country}
                    onPress={() => { setWaCode(c); setWaCodeOpen(false); }}
                    style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 9, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: BORDER, backgroundColor: waCode.country === c.country ? "#F9F5F0" : "#fff" }}
                  >
                    <Text style={{ fontSize: 16 }}>{c.flag}</Text>
                    <Text style={{ fontSize: 12, color: TEXT, flex: 1 }}>{c.country}</Text>
                    <Text style={{ fontSize: 12, color: MUTED }}>{c.code}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          <TextInput
            value={values.whatsapp}
            onChangeText={(v) => setField("whatsapp", v)}
            placeholder="WhatsApp number"
            placeholderTextColor={MUTED}
            style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 12, fontSize: 12, color: TEXT, height: 38 }}
            keyboardType="phone-pad"
          />
        </View>
      )}

      <Field
        label="Email"
        req
        value={values.email}
        onChangeText={(v: string) => setField("email", v)}
        placeholder="vikram@goridegoa.in"
      />
      <Field
        label="24-hr helpline number"
        req
        value={values.helpline}
        onChangeText={(v: string) => setField("helpline", v)}
        placeholder="For breakdowns & emergencies during rental…"
      />

      <Text style={secDiv}>Business address & pickup hub</Text>
      <Field
        label="Office / garage address"
        req
        value={values.address}
        onChangeText={(v: string) => setField("address", v)}
        placeholder="Shop 4, Near Calangute Beach, North Goa"
      />
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>City *</Text>
          <TextInput
            value={values.city}
            onChangeText={(v) => setField("city", v)}
            style={inp}
            placeholder="Goa"
            placeholderTextColor={MUTED}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>PIN code *</Text>
          <TextInput
            value={values.pin}
            onChangeText={(v) => setField("pin", v)}
            style={inp}
            placeholder="403516"
            placeholderTextColor={MUTED}
            keyboardType="number-pad"
          />
        </View>
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl}>GPS location of pickup point *</Text>
        <TouchableOpacity
          style={[
            inp,
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            },
          ]}
        >
          <Text style={{ fontSize: 11, color: BURNT_MID }}>
            📍{" "}
            {values.gpsLat
              ? `${values.gpsLat}° N, ${values.gpsLng}° E · Pinned`
              : "Tap to pin on map"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={secDiv}>Online presence (optional)</Text>
      <Field
        label="Website"
        value={values.website}
        onChangeText={(v: string) => setField("website", v)}
        placeholder="https://www.goridegoa.in"
      />
      <Field
        label="Instagram"
        value={values.instagram}
        onChangeText={(v: string) => setField("instagram", v)}
        placeholder="goridegoa"
      />
      <Field
        label="Facebook / Google My Business"
        value={values.facebook}
        onChangeText={(v: string) => setField("facebook", v)}
        placeholder="Page URL…"
      />

      <Text style={secDiv}>Operating hours *</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Opens at</Text>
          <TouchableOpacity
            style={[
              inp,
              { justifyContent: "space-between", flexDirection: "row" },
            ]}
          >
            <Text style={{ fontSize: 12, color: TEXT }}>{values.opensAt}</Text>
            <Text style={{ color: MUTED }}>›</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Closes at</Text>
          <TouchableOpacity
            style={[
              inp,
              { justifyContent: "space-between", flexDirection: "row" },
            ]}
          >
            <Text style={{ fontSize: 12, color: TEXT }}>{values.closesAt}</Text>
            <Text style={{ color: MUTED }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
      {[
        {
          field: "openAllWeek",
          title: "Open 7 days a week",
          sub: "Including Sundays and public holidays",
        },
        {
          field: "airportPickup",
          title: "Airport / railway pickup available",
          sub: "Deliver vehicle to airport on advance booking",
        },
        {
          field: "hotelDelivery",
          title: "Home / hotel delivery",
          sub: "Drop vehicle to renter's location (extra charge)",
        },
      ].map((row) => (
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
            <Text style={{ fontSize: 10, color: MUTED }}>{row.sub}</Text>
          </View>
          <Toggle
            value={(values as any)[row.field]}
            onToggle={() => setField(row.field, !(values as any)[row.field])}
          />
        </View>
      ))}
      <Modal visible={cropModalVisible} transparent animationType="slide">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.85)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: "#fff",
              borderRadius: 18,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                padding: 14,
                borderBottomWidth: 1,
                borderBottomColor: BORDER,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: TEXT,
                }}
              >
                Crop Profile Photo
              </Text>
            </View>

            {tempImage && (
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 20,
                }}
              >
                <Image
                  source={{ uri: tempImage }}
                  style={{
                    width: 260,
                    height: 260,
                    borderRadius: 12,
                  }}
                  resizeMode="cover"
                />

                {/* Fake crop guide */}
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    width: 220,
                    height: 220,
                    borderWidth: 2,
                    borderColor: "#fff",
                  }}
                />
              </View>
            )}

            <View
              style={{
                flexDirection: "row",
                padding: 14,
                gap: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  setCropModalVisible(false);
                  setTempImage(null);
                }}
                style={{
                  flex: 1,
                  borderWidth: 1.5,
                  borderColor: BORDER,
                  borderRadius: 10,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: TEXT, fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleCropImage}
                style={{
                  flex: 1,
                  backgroundColor: BURNT_MID,
                  borderRadius: 10,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  Crop & Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
