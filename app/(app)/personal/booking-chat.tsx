import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useRef, useState } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

// ─── Attachment Sheet ───────────────────────────────────────────────────────────────
function AttachmentSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const options = [
    { emoji: "📷", label: "Camera",       sub: "Take a photo or video" },
    { emoji: "🖼️", label: "Photo Library", sub: "Share from your gallery" },
    { emoji: "📄", label: "Document",      sub: "Share a PDF, doc or file" },
    { emoji: "📍", label: "Location",      sub: "Share your current location" },
  ];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)" }} onPress={onClose} />
      <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 28 }}>
        <View style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: "#E0E0E0" }} />
        </View>
        <Text style={{ fontSize: 13, fontWeight: "700", color: P.navy, textAlign: "center", paddingVertical: 10 }}>Share attachment</Text>
        {options.map((opt, i) => (
          <TouchableOpacity
            key={opt.label}
            onPress={() => { onClose(); Alert.alert(opt.label, `${opt.label} picker coming soon`); }}
            activeOpacity={0.75}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              paddingHorizontal: 20,
              paddingVertical: 13,
              borderTopWidth: i === 0 ? 1 : 0,
              borderTopColor: "#F0F0F0",
              borderBottomWidth: 1,
              borderBottomColor: "#F0F0F0",
            }}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: P.cream2, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 20 }}>{opt.emoji}</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: P.text }}>{opt.label}</Text>
              <Text style={{ fontSize: 11, color: P.muted }}>{opt.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={onClose} style={{ margin: 16, backgroundColor: P.cream2, borderRadius: 12, padding: 13, alignItems: "center" }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: P.muted }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────
type Msg = { id: string; from: "biz" | "user"; text: string; time: string };

// ─── Static data ──────────────────────────────────────────────────────────────
type CardOption = { id: string; label: string; sub: string; price?: string; popular?: boolean };

const ROOM_CARDS: CardOption[] = [
  { id: "r1", label: "Standard Room", sub: "2 guests · Breakfast included", price: "₹3,500/n", popular: false },
  { id: "r2", label: "Deluxe Room",   sub: "2 guests · All meals · Best seller", price: "₹5,200/n", popular: true },
  { id: "r3", label: "Budget Room",   sub: "Shared facilities · Breakfast", price: "₹1,800/n", popular: false },
];

const MEAL_CARDS: CardOption[] = [
  { id: "ml1", label: "Breakfast only",     sub: "Morning meal included" },
  { id: "ml2", label: "Breakfast + Dinner",  sub: "Two meals daily", popular: true },
  { id: "ml3", label: "All meals",           sub: "Full board" },
  { id: "ml4", label: "No meals",            sub: "Self catering" },
];

const GUEST_CARDS: CardOption[] = [
  { id: "g1", label: "1 adult",             sub: "Solo traveller" },
  { id: "g2", label: "2 adults",            sub: "Couple / friends", popular: true },
  { id: "g3", label: "2 adults + 1 child",  sub: "Family" },
  { id: "g4", label: "Group (4+)",          sub: "Ask for group rate" },
];

const CHECKIN_CARDS: CardOption[] = [
  { id: "ci1", label: "Jun 14", sub: "Saturday" },
  { id: "ci2", label: "Jun 15", sub: "Sunday" },
  { id: "ci3", label: "Jun 16", sub: "Monday" },
  { id: "ci4", label: "Jun 17", sub: "Tuesday" },
];

const CHECKOUT_CARDS: CardOption[] = [
  { id: "co1", label: "Jun 18", sub: "Thursday" },
  { id: "co2", label: "Jun 19", sub: "Friday" },
  { id: "co3", label: "Jun 20", sub: "Saturday" },
  { id: "co4", label: "Jun 21", sub: "Sunday" },
];

const INITIAL_MSGS: Msg[] = [
  { id: "m1", from: "biz", text: "Hello! 👋 Welcome to Snow Peak Lodge. How can I help you with your Manali trip?", time: "10:00 AM" },
  { id: "m2", from: "user", text: "Hi! I'm interested in a Deluxe Room for Jun 14–20 (6 nights). Can you do ₹4,500/night?", time: "10:02 AM" },
  { id: "m3", from: "biz", text: "Hi Aarav! For 6 nights we can offer ₹4,800/night with all meals. That's our best group rate 😊", time: "10:05 AM" },
];

const QUICK_QUESTIONS = ["Cancellation policy?", "Pickup available?", "Early check-in?", "Pet friendly?"];

const SLIDER_WIDTH = 300;
const THUMB_WIDTH  = 72;
const MAX_DRAG     = SLIDER_WIDTH - THUMB_WIDTH - 8;

// ─── Card-style selector (matches business-profile package card UI) ────────────
function CardSelector({
  label, options, selectedId, onSelect,
}: { label: string; options: CardOption[]; selectedId: string; onSelect: (opt: CardOption) => void }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", color: P.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {label}
      </Text>
      {options.map((opt) => {
        const on = opt.id === selectedId;
        return (
          <TouchableOpacity
            key={opt.id}
            onPress={() => onSelect(opt)}
            activeOpacity={0.8}
            style={{
              backgroundColor: on ? P.amberLight ?? "#FFF8E1" : "#fff",
              borderWidth: 1.5,
              borderColor: on ? P.amber : opt.popular ? P.amber : P.border,
              borderRadius: 12,
              padding: 11,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 6,
              position: "relative",
            }}
          >
            {opt.popular && (
              <View style={{ position: "absolute", top: -8, left: 10, backgroundColor: P.amber, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Text style={{ fontSize: 8, color: "#fff", fontWeight: "700" }}>POPULAR</Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{opt.label}</Text>
              <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>{opt.sub}</Text>
            </View>
            {opt.price && (
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: P.amber }}>{opt.price}</Text>
              </View>
            )}
            {on && (
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: P.amber, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 11, color: "#fff" }}>✓</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Real drag-to-confirm slider ──────────────────────────────────────────────
function DragSlider({ onConfirm }: { onConfirm: () => void }) {
  // Fresh Animated.Value and confirmed flag on every mount (key prop forces remount on focus)
  const dragX = useRef(new Animated.Value(0)).current;
  const confirmed = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gs) => {
        const clamped = Math.max(0, Math.min(gs.dx, MAX_DRAG));
        dragX.setValue(clamped);
      },
      onPanResponderRelease: (_, gs) => {
        if (gs.dx >= MAX_DRAG * 0.8 && !confirmed.current) {
          confirmed.current = true;
          Animated.timing(dragX, { toValue: MAX_DRAG, duration: 80, useNativeDriver: false }).start(() => {
            onConfirm();
          });
        } else {
          // Snap back
          Animated.spring(dragX, { toValue: 0, useNativeDriver: false, friction: 6 }).start();
        }
      },
    })
  ).current;

  const fillWidth = dragX.interpolate({ inputRange: [0, MAX_DRAG], outputRange: [THUMB_WIDTH + 8, SLIDER_WIDTH] });
  const labelOpacity = dragX.interpolate({ inputRange: [0, MAX_DRAG * 0.4], outputRange: [1, 0] });

  return (
    <View style={{ height: 48, backgroundColor: P.cream2, borderRadius: 14, overflow: "hidden", position: "relative", marginBottom: 4 }}>
      {/* Animated fill */}
      <Animated.View style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: fillWidth, backgroundColor: P.coral, opacity: 0.25, borderRadius: 14 }} />

      {/* Center label */}
      <Animated.View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", opacity: labelOpacity }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: P.muted }}>Hold & drag right to confirm →</Text>
      </Animated.View>

      {/* Draggable thumb */}
      <Animated.View
        {...panResponder.panHandlers}
        style={{
          position: "absolute",
          left: 4,
          top: 4,
          bottom: 4,
          width: THUMB_WIDTH,
          backgroundColor: P.coral,
          borderRadius: 11,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          transform: [{ translateX: dragX }],
        }}
      >
        <Text style={{ fontSize: 14 }}>✅</Text>
        <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>Slide</Text>
        <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.8)" }}>›</Text>
      </Animated.View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function BookingChatScreen() {
  // Pre-chat selection state
  const [chatStarted, setChatStarted]   = useState(false);
  const [showChange, setShowChange]     = useState(false);
  const [room,     setRoom]     = useState<CardOption>(ROOM_CARDS[1]);
  const [meals,    setMeals]    = useState<CardOption>(MEAL_CARDS[1]);
  const [guests,   setGuests]   = useState<CardOption>(GUEST_CARDS[1]);
  const [checkIn,  setCheckIn]  = useState<CardOption>(CHECKIN_CARDS[0]);
  const [checkOut, setCheckOut] = useState<CardOption>(CHECKOUT_CARDS[2]);

  // Chat state
  const [msgs, setMsgs]               = useState<Msg[]>(INITIAL_MSGS);
  const [priceAccepted, setPriceAccepted] = useState(false);
  const [counterSent, setCounterSent]   = useState(false);
  const [inputText, setInputText]       = useState("");
  const [attachVisible, setAttachVisible] = useState(false);
  // Bumped on every screen focus → forces DragSlider to fully remount → resets dragX + confirmed
  const [sliderKey, setSliderKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setSliderKey((k) => k + 1);
    }, [])
  );

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setMsgs((prev) => [...prev, { id: `u_${Date.now()}`, from: "user", text, time: "Now" }]);
    setInputText("");
  };

  const sendQuickQ = (q: string) => {
    setMsgs((prev) => [...prev, { id: `q_${prev.length}`, from: "user", text: q, time: "10:12 AM" }]);
  };

  const acceptPrice = () => {
    setPriceAccepted(true);
    setMsgs((prev) => [
      ...prev,
      { id: "ma", from: "user", text: "Deal! Let's proceed with ₹4,800/night. Including breakfast for 2?", time: "10:07 AM" },
      { id: "mb", from: "biz",  text: "Yes, breakfast + dinner included! Swipe right to confirm your booking 🙏", time: "10:08 AM" },
    ]);
  };

  const sendCounter = () => {
    setCounterSent(true);
    setMsgs((prev) => [...prev, { id: "mc", from: "user", text: "Can we do ₹4,600/night instead?", time: "10:07 AM" }]);
  };

  // ── Pre-chat selection screen ────────────────────────────────────────────────
  if (!chatStarted) {
    const allSelected = room && meals && guests && checkIn && checkOut;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
        <StatusBar style="light" backgroundColor={P.navy} />

        {/* Header */}
        <View style={{ backgroundColor: P.navy, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: P.amberMid, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 20 }}>🏡</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Snow Peak Lodge</Text>
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.6)" }}>Select your requirements to start chat</Text>
          </View>
        </View>

        <ScrollView style={{ flex: 1, backgroundColor: P.cream }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>

          {/* Intro card */}
          <View style={{ backgroundColor: P.blueBg, borderWidth: 1, borderColor: "#BBDEFB", borderRadius: 12, padding: 12, marginBottom: 16, flexDirection: "row", gap: 10 }}>
            <Text style={{ fontSize: 18 }}>ℹ️</Text>
            <Text style={{ fontSize: 11, color: P.blue, lineHeight: 16, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>Before you chat: </Text>
              Select your preferred room, dates, guests and meal plan below. This helps the business understand exactly what you need and provide the right offer.
            </Text>
          </View>

          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 14, padding: 14 }}>
            <CardSelector label="Room / Package" options={ROOM_CARDS}     selectedId={room.id}     onSelect={setRoom} />
            <CardSelector label="Check-in Date"  options={CHECKIN_CARDS}  selectedId={checkIn.id}  onSelect={setCheckIn} />
            <CardSelector label="Check-out Date" options={CHECKOUT_CARDS} selectedId={checkOut.id} onSelect={setCheckOut} />
            <CardSelector label="Guests"          options={GUEST_CARDS}    selectedId={guests.id}   onSelect={setGuests} />
            <CardSelector label="Meal Plan"       options={MEAL_CARDS}     selectedId={meals.id}    onSelect={setMeals} />
          </View>

          {/* Summary */}
          <View style={{ marginTop: 14, backgroundColor: P.navy, borderRadius: 12, padding: 12 }}>
            <Text style={{ fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.5)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>Your Selection</Text>
            {[
              ["🛏️ Room",     room.label],
              ["📅 Check-in",  checkIn.label],
              ["📅 Check-out", checkOut.label],
              ["👥 Guests",   guests.label],
              ["🍳 Meals",    meals.label],
            ].map(([k, v]) => (
              <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 }}>
                <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>{k}</Text>
                <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>{v}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 90 }} />
        </ScrollView>

        {/* Start chat CTA */}
        <View style={{ padding: 14, borderTopWidth: 1, borderTopColor: P.border, backgroundColor: "#fff" }}>
          <TouchableOpacity
            onPress={() => allSelected && setChatStarted(true)}
            style={{ backgroundColor: allSelected ? P.coral : P.border, borderRadius: 12, padding: 14, alignItems: "center" }}
            activeOpacity={allSelected ? 0.85 : 1}
          >
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>💬 Start Chat with Business</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>
              {allSelected ? "Your selection will be sent to the business" : "Please fill all selections above"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Chat Screen (after selection) ────────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.navy} />

      {/* Header */}
      <View style={{ backgroundColor: P.navy, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: P.amberMid, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 20 }}>🏡</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Snow Peak Lodge</Text>
            <View style={{ backgroundColor: P.greenBg, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 }}>
              <Text style={{ fontSize: 8, color: P.green, fontWeight: "700" }}>✓ Verified</Text>
            </View>
          </View>
          <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.6)" }}>🏡 Hotel · Manali</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/(app)/personal/safety-actions?type=business&name=Snow+Peak+Lodge")}
          style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}
        >
          <Text style={{ fontSize: 10, color: "#fff" }}>⋯</Text>
        </TouchableOpacity>
      </View>

      {/* Pinned selection summary */}
      <View style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: P.border, paddingHorizontal: 14, paddingVertical: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <Text style={{ fontSize: 10, fontWeight: "700", color: P.navy }}>📋 Booking context</Text>
          <TouchableOpacity onPress={() => setShowChange((s) => !s)}>
            <Text style={{ fontSize: 10, color: P.coral, fontWeight: "600" }}>
              {showChange ? "✕ Close" : "✏️ Change"}
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {[
            `🛏️ ${room.label}`, `📅 ${checkIn.label}–${checkOut.label}`, `👥 ${guests.label}`, `🍳 ${meals.label}`,
          ].map((chip) => (
            <View key={chip} style={{ backgroundColor: P.cream2, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: P.border }}>
              <Text style={{ fontSize: 9, color: P.text }}>{chip}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Change panel */}
        {showChange && (
          <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: P.cream2 }}>
            <CardSelector label="Room / Package" options={ROOM_CARDS}     selectedId={room.id}     onSelect={setRoom} />
            <CardSelector label="Check-in"       options={CHECKIN_CARDS}  selectedId={checkIn.id}  onSelect={setCheckIn} />
            <CardSelector label="Check-out"      options={CHECKOUT_CARDS} selectedId={checkOut.id} onSelect={setCheckOut} />
            <CardSelector label="Guests"          options={GUEST_CARDS}    selectedId={guests.id}   onSelect={setGuests} />
            <CardSelector label="Meal Plan"       options={MEAL_CARDS}     selectedId={meals.id}    onSelect={setMeals} />
            <TouchableOpacity
              onPress={() => setShowChange(false)}
              style={{ marginTop: 4, backgroundColor: P.navy, borderRadius: 10, padding: 9, alignItems: "center" }}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>✓ Update Selection</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView style={{ flex: 1, backgroundColor: P.cream }} contentContainerStyle={{ padding: 12, gap: 10 }}>

          {/* Messages */}
          {msgs.map((msg) => {
            const isBiz = msg.from === "biz";
            return (
              <View key={msg.id} style={{ flexDirection: isBiz ? "row" : "row-reverse", gap: 8, alignItems: "flex-end", marginBottom: 2 }}>
                {isBiz && (
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: P.amberMid, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 14 }}>🏡</Text>
                  </View>
                )}
                <View style={{ maxWidth: "75%", backgroundColor: isBiz ? "#fff" : P.coral, borderRadius: 14, borderBottomRightRadius: isBiz ? 14 : 4, borderBottomLeftRadius: isBiz ? 4 : 14, padding: 10, borderWidth: isBiz ? 1.5 : 0, borderColor: P.border }}>
                  <Text style={{ fontSize: 11, color: isBiz ? P.text : "#fff", lineHeight: 16 }}>{msg.text}</Text>
                  <Text style={{ fontSize: 8, color: isBiz ? P.muted : "rgba(255,255,255,0.6)", marginTop: 3 }}>{msg.time}</Text>
                </View>
              </View>
            );
          })}

          {/* Price card — shown until accepted */}
          {!priceAccepted && (
            <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.amber, borderRadius: 14, padding: 12, marginTop: 4, marginBottom: 4 }}>
              <Text style={{ fontSize: 9, fontWeight: "700", color: P.amberDark, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
                Offered Price
              </Text>
              <Text style={{ fontSize: 14, fontWeight: "800", color: P.navy, marginBottom: 2 }}>₹4,800 / night · 6 nights = ₹28,800</Text>
              <Text style={{ fontSize: 10, color: P.muted, marginBottom: 10 }}>Listed price: ₹5,200/night · You save ₹400/night</Text>

              {/* Business provides these details */}
              <View style={{ backgroundColor: P.cream, borderRadius: 8, padding: 8, marginBottom: 10 }}>
                <Text style={{ fontSize: 9, color: P.muted, marginBottom: 3 }}>Includes from business:</Text>
                {["🛏️ Deluxe Room (as requested)", "🍳 Breakfast + Dinner daily", "🚗 Airport pickup on Jun 14", "🧾 GST included"].map((item) => (
                  <Text key={item} style={{ fontSize: 10, color: P.text, paddingVertical: 2 }}>{item}</Text>
                ))}
              </View>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity onPress={acceptPrice}
                  style={{ flex: 1, backgroundColor: P.green, borderRadius: 10, padding: 9, alignItems: "center" }}
                  activeOpacity={0.85}
                >
                  <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>✓ Accept Price</Text>
                </TouchableOpacity>
                {!counterSent && (
                  <TouchableOpacity onPress={sendCounter}
                    style={{ flex: 1, borderWidth: 1.5, borderColor: P.border, borderRadius: 10, padding: 9, alignItems: "center" }}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 11, fontWeight: "600", color: P.navy }}>Counter offer</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Accepted badge */}
          {priceAccepted && (
            <View style={{ backgroundColor: P.greenBg, borderWidth: 1, borderColor: P.green, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Text style={{ fontSize: 16 }}>✅</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: P.green }}>Price Accepted · ₹4,800/night</Text>
                <Text style={{ fontSize: 10, color: P.muted }}>Swipe the slider below to confirm your booking</Text>
              </View>
            </View>
          )}

          <View style={{ height: 10 }} />
        </ScrollView>

        {/* Bottom bar */}
        <View style={{ backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: P.border }}>

          {/* Quick questions */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 10, paddingVertical: 6 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {QUICK_QUESTIONS.map((q) => (
                <TouchableOpacity key={q} onPress={() => sendQuickQ(q)}
                  style={{ backgroundColor: P.cream2, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: P.border }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 10, color: P.muted }}>{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Drag slider — only visible after price accepted */}
          {priceAccepted && (
            <View style={{ paddingHorizontal: 12, paddingBottom: 4 }}>
              <DragSlider key={sliderKey} onConfirm={() => router.push("/(app)/personal/booking-payment")} />
              <Text style={{ textAlign: "center", fontSize: 9, color: P.muted, marginBottom: 6 }}>
                ₹28,800 total · {checkIn.label}–{checkOut.label} · {room.label}
              </Text>
            </View>
          )}

          {/* Chat input */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingBottom: 12 }}>
            <TouchableOpacity onPress={() => setAttachVisible(true)} activeOpacity={0.75}>
              <Text style={{ fontSize: 20 }}>📎</Text>
            </TouchableOpacity>
            <TextInput
              placeholder="Type a message…"
              placeholderTextColor={P.muted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              style={{ flex: 1, backgroundColor: P.cream2, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9, fontSize: 12, color: P.text }}
            />
            <TouchableOpacity onPress={handleSend}
              style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: P.coral, alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>➤</Text>
            </TouchableOpacity>
          </View>
          <AttachmentSheet visible={attachVisible} onClose={() => setAttachVisible(false)} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
