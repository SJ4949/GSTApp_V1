import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useGetMessagesQuery,
  useSendMessageMutation,
  useCreateBookingMutation,
  useGetExploreListingByIdQuery,
  useGetMyBookingByIdQuery,
} from "../../../store/apiSlice";
import { useAppSelector } from "../../../store/hooks";
import { useFieldColors } from "./tokens";
import { AttachmentSheet } from "@/components/ui/chat";
import { Icon } from "@/components/ui/Icon";
import { font, useTheme } from "@/theme";

// Numeric base price from a listing (per night/day/person), for booking totals.
function listingBasePrice(listing: any): number {
  const raw =
    listing?.pricePerNight ?? listing?.pricePerDay ?? listing?.basePrice ??
    listing?.formData?.basePrice ?? listing?.formData?.pricePerNight ??
    listing?.formData?.pricePerDay ?? listing?.formData?.price ?? 0;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}
function nightsBetween(inIso?: string, outIso?: string): number {
  if (!inIso || !outIso) return 1;
  const d = Math.ceil((new Date(outIso).getTime() - new Date(inIso).getTime()) / 86400000);
  return Math.max(1, d);
}

// ─── helpers ──────────────────────────────────────────────────────────────────
function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

// Generate next N dates as card options
function makeDateCards(count: number, startOffset = 0) {
  const cards = [];
  for (let i = startOffset; i < startOffset + count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const label = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
    const sub = d.toLocaleDateString("en-IN", { weekday: "long" });
    cards.push({ id: `d${i}`, label, sub, iso: d.toISOString().split("T")[0] });
  }
  return cards;
}

const CHECKIN_CARDS  = makeDateCards(4, 1);
const CHECKOUT_CARDS = makeDateCards(4, 3);

type CardOption = { id: string; label: string; sub: string; price?: string; popular?: boolean; iso?: string };

const ROOM_CARDS: CardOption[] = [
  { id: "r1", label: "Standard",  sub: "2 guests · Basic amenities",        price: "",    popular: false },
  { id: "r2", label: "Deluxe",    sub: "2 guests · Premium · Best seller",  price: "",    popular: true  },
  { id: "r3", label: "Budget",    sub: "Shared facilities",                  price: "",    popular: false },
];

const MEAL_CARDS: CardOption[] = [
  { id: "ml1", label: "Breakfast only",    sub: "Morning meal" },
  { id: "ml2", label: "Breakfast + Dinner", sub: "Two meals daily", popular: true },
  { id: "ml3", label: "All meals",          sub: "Full board" },
  { id: "ml4", label: "No meals",           sub: "Self catering" },
];

type GuestOption = CardOption & { count: number };
const GUEST_CARDS: GuestOption[] = [
  { id: "g1", label: "1 adult",            sub: "Solo traveller", count: 1 },
  { id: "g2", label: "2 adults",           sub: "Couple / friends", popular: true, count: 2 },
  { id: "g3", label: "2 adults + 1 child", sub: "Family", count: 3 },
  { id: "g4", label: "Group (4+)",         sub: "Ask for group rate", count: 4 },
];

const QUICK_QUESTIONS = ["Cancellation policy?", "Pickup available?", "Early check-in?", "Pet friendly?"];

const SLIDER_WIDTH = 300;
const THUMB_WIDTH  = 72;
const MAX_DRAG     = SLIDER_WIDTH - THUMB_WIDTH - 8;

// ─── Attachment Sheet ─────────────────────────────────────────────────────────

// ─── Card selector ────────────────────────────────────────────────────────────
function CardSelector({ label, options, selectedId, onSelect }: {
  label: string; options: CardOption[]; selectedId: string; onSelect: (opt: CardOption) => void;
}) {
  const C = useFieldColors();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", color: C.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {label}
      </Text>
      {options.map((opt) => {
        const on = opt.id === selectedId;
        return (
          <TouchableOpacity key={opt.id} onPress={() => onSelect(opt)} activeOpacity={0.8}
            style={{ backgroundColor: on ? C.amberLight : "#fff", borderWidth: 1.5, borderColor: on ? C.amber : opt.popular ? C.amber : C.border,
              borderRadius: 12, padding: 11, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6, position: "relative" }}>
            {opt.popular && (
              <View style={{ position: "absolute", top: -8, left: 10, backgroundColor: C.amber, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Text style={{ fontSize: 8, color: "#fff", fontWeight: "700" }}>POPULAR</Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{opt.label}</Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{opt.sub}</Text>
            </View>
            {on && (
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: C.amber, alignItems: "center", justifyContent: "center" }}>
                <Icon name="check" size={10} color="#FFFFFF" weight="bold" />
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Drag slider ──────────────────────────────────────────────────────────────
function DragSlider({ onConfirm }: { onConfirm: () => void }) {
  const C = useFieldColors();
  const dragX = useRef(new Animated.Value(0)).current;
  const confirmed = useRef(false);
  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gs) => {
      dragX.setValue(Math.max(0, Math.min(gs.dx, MAX_DRAG)));
    },
    onPanResponderRelease: (_, gs) => {
      if (gs.dx >= MAX_DRAG * 0.8 && !confirmed.current) {
        confirmed.current = true;
        Animated.timing(dragX, { toValue: MAX_DRAG, duration: 80, useNativeDriver: false }).start(() => onConfirm());
      } else {
        Animated.spring(dragX, { toValue: 0, useNativeDriver: false, friction: 6 }).start();
      }
    },
  })).current;

  const fillWidth = dragX.interpolate({ inputRange: [0, MAX_DRAG], outputRange: [THUMB_WIDTH + 8, SLIDER_WIDTH] });
  const labelOpacity = dragX.interpolate({ inputRange: [0, MAX_DRAG * 0.4], outputRange: [1, 0] });

  return (
    <View style={{ height: 48, backgroundColor: C.cream2, borderRadius: 14, overflow: "hidden", position: "relative", marginBottom: 4 }}>
      <Animated.View style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: fillWidth, backgroundColor: C.coral, opacity: 0.25, borderRadius: 14 }} />
      <Animated.View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", opacity: labelOpacity }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.muted }}>Hold & drag right to confirm →</Text>
      </Animated.View>
      <Animated.View {...panResponder.panHandlers}
        style={{ position: "absolute", left: 4, top: 4, bottom: 4, width: THUMB_WIDTH, backgroundColor: C.coral, borderRadius: 11,
          flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, transform: [{ translateX: dragX }] }}>
        <Icon name="done" size={15} color={C.green} weight="fill" />
        <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>Slide</Text>
        <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.8)" }}>›</Text>
      </Animated.View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function BookingChatScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const params = useLocalSearchParams<{
    bookingId?: string;
    listingId?: string;
    listingName?: string;
    listingType?: string;
  }>();

  const { listingId, listingName, listingType } = params;
  const [activeBookingId, setActiveBookingId] = useState<string | undefined>(params.bookingId);

  const myUserId: string = useAppSelector((s: any) => s.auth?.user?.id ?? "");

  // Pre-chat state
  const [chatStarted, setChatStarted] = useState(!!params.bookingId);
  const [showChange, setShowChange]   = useState(false);
  const [room,     setRoom]     = useState<CardOption>(ROOM_CARDS[1]);
  const [meals,    setMeals]    = useState<CardOption>(MEAL_CARDS[1]);
  const [guests,   setGuests]   = useState<GuestOption>(GUEST_CARDS[1]);
  const [checkIn,  setCheckIn]  = useState<CardOption>(CHECKIN_CARDS[0]);
  const [checkOut, setCheckOut] = useState<CardOption>(CHECKOUT_CARDS[2]);

  // Chat state
  const [inputText, setInputText]           = useState("");
  const [attachVisible, setAttachVisible]   = useState(false);
  const [sliderKey, setSliderKey]           = useState(0);
  const [startingChat, setStartingChat]     = useState(false);
  const [paymentRequested, setPaymentRequested] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [createBooking] = useCreateBookingMutation();

  // Fetch the listing so we can price the booking and show its identity.
  const { data: listingResp } = useGetExploreListingByIdQuery(listingId!, { skip: !listingId });
  const listing = listingResp?.data?.listing ?? listingResp?.data ?? null;

  const { data: bookingResp } = useGetMyBookingByIdQuery(activeBookingId!, { skip: !activeBookingId });
  const bookingData = bookingResp?.data ?? bookingResp ?? null;
  const isPaymentReceived = bookingData?.paymentStatus === "paid" || bookingData?.paymentStatus === "partial" || bookingData?.status === "confirmed" || bookingData?.status === "completed";

  const { data: messagesData, refetch } = useGetMessagesQuery(
    activeBookingId!,
    { skip: !activeBookingId, pollingInterval: 4000 }
  );

  // Backend paginates messages under data.items.
  const messages: any[] = messagesData?.data?.items ?? messagesData?.data?.messages ?? [];

  useFocusEffect(useCallback(() => {
    setSliderKey((k) => k + 1);
  }, []));

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const handleStartChat = async () => {
    if (!listingId) {
      setChatStarted(true);
      return;
    }
    setStartingChat(true);
    try {
      // Backend contract: listingId + numeric guests + totalAmount>0 + RFC3339
      // dates + bookingDetails. Price the booking from the listing (fallback
      // keeps totalAmount>0 so the enquiry booking is always accepted).
      const inIso = checkIn.iso ?? CHECKIN_CARDS[0].iso!;
      const outIso = checkOut.iso ?? CHECKOUT_CARDS[2].iso!;
      const nights = nightsBetween(inIso, outIso);
      const unit = listingBasePrice(listing);
      const totalAmount = (unit > 0 ? unit : 2500) * nights;
      const res = await createBooking({
        listingId,
        totalAmount,
        checkIn: new Date(inIso).toISOString(),
        checkOut: new Date(outIso).toISOString(),
        guests: guests.count,
        bookingDetails: {
          room: room.label, meals: meals.label, guests: guests.label,
          nights, listingName: listingName ?? listing?.title,
        },
      }).unwrap();
      const newBookingId = res?.data?.id ?? res?.id;
      if (newBookingId) {
        setActiveBookingId(newBookingId);
        // Send first message with booking context
        await sendMessage({
          bookingId: newBookingId,
          content: `Hi! I'd like to enquire about:\n${room.label}\n${checkIn.label} – ${checkOut.label}\n${guests.label}\n${meals.label}\n\nIs this available?`,
        }).unwrap();
      }
      setChatStarted(true);
    } catch {
      // If booking creation fails (e.g. listing not available), still open chat in demo mode
      setChatStarted(true);
    } finally {
      setStartingChat(false);
    }
  };

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || !activeBookingId) return;
    setInputText("");
    try {
      await sendMessage({ bookingId: activeBookingId, content: text }).unwrap();
      refetch();
    } catch {
      Alert.alert("Error", "Could not send message. Please try again.");
      setInputText(text);
    }
  };

  const sendQuickQ = (q: string) => {
    setInputText(q);
  };

  const handleBookingConfirm = () => {
    setPaymentRequested(true);
    router.push({
      pathname: "/(app)/personal/booking-payment" as any,
      params: { bookingId: activeBookingId, listingId, listingName },
    });
  };

  const displayName = listingName ?? "Business";

  // ── Pre-chat selection ─────────────────────────────────────────────────────
  if (!chatStarted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
        <StatusBar style="light" backgroundColor={C.navy} />
        <View style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.amberMid, alignItems: "center", justifyContent: "center" }}>
            <Icon name="hotel" size={20} color={C.coral} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>{displayName}</Text>
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.6)" }}>Select your requirements to start chat</Text>
          </View>
        </View>

        <ScrollView style={{ flex: 1, backgroundColor: C.cream }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          <View style={{ backgroundColor: C.blueBg, borderWidth: 1, borderColor: "#BBDEFB", borderRadius: 12, padding: 12, marginBottom: 16, flexDirection: "row", gap: 10 }}>
            <Icon name="info" size={17} color={C.sky} weight="fill" />
            <Text style={{ fontSize: 11, color: C.blue, lineHeight: 16, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>Before you chat: </Text>
              Select your preferred dates, guests and preferences. Your selection is sent to the business as the first message.
            </Text>
          </View>

          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, padding: 14 }}>
            <CardSelector label="Package / Room"  options={ROOM_CARDS}     selectedId={room.id}     onSelect={setRoom} />
            <CardSelector label="Check-in Date"   options={CHECKIN_CARDS}  selectedId={checkIn.id}  onSelect={setCheckIn} />
            <CardSelector label="Check-out Date"  options={CHECKOUT_CARDS} selectedId={checkOut.id} onSelect={setCheckOut} />
            <CardSelector label="Guests"           options={GUEST_CARDS}    selectedId={guests.id}   onSelect={(o) => setGuests(o as GuestOption)} />
            <CardSelector label="Meal Plan"        options={MEAL_CARDS}     selectedId={meals.id}    onSelect={setMeals} />
          </View>

          {/* Summary */}
          <View style={{ marginTop: 14, backgroundColor: C.ink, borderRadius: 12, padding: 12 }}>
            <Text style={{ fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.5)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 }}>
              Your Selection
            </Text>
            {[
              ["Package", room.label],
              ["Check-in",  checkIn.label],
              ["Check-out", checkOut.label],
              ["Guests",   guests.label],
              ["Meals",    meals.label],
            ].map(([k, v]) => (
              <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 }}>
                <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>{k}</Text>
                <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>{v}</Text>
              </View>
            ))}
          </View>
          <View style={{ height: 90 }} />
        </ScrollView>

        <View style={{ padding: 14, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: "#fff" }}>
          <TouchableOpacity
            onPress={handleStartChat}
            disabled={startingChat}
            style={{ backgroundColor: C.coral, borderRadius: 12, padding: 14, alignItems: "center" }}
            activeOpacity={0.85}
          >
            {startingChat
              ? <ActivityIndicator color="#fff" />
              : <Text style={{ fontSize: 14, fontFamily: font.bodyBold, color: t.onAccent }}>Start chat with business</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Chat screen ────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />

      {/* Header */}
      <View style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.amberMid, alignItems: "center", justifyContent: "center" }}>
          <Icon name="hotel" size={20} color={C.coral} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>{displayName}</Text>
          <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.6)" }}>
            {listingType ? listingType.replace(/-/g, " ") + " · " : ""}
            {activeBookingId ? "Booking chat" : "Inquiry"}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/(app)/personal/safety-actions" as any,
              params: { type: "business", listingId: listingId ?? "", name: listingName ?? "" },
            })
          }
          style={{ backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}
        >
          <Text style={{ fontSize: 10, color: "#fff" }}>⋯</Text>
        </TouchableOpacity>
      </View>

      {/* Pinned selection chips */}
      <View style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: C.border, paddingHorizontal: 14, paddingVertical: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Icon name="file" size={11} color={C.coralDark} weight="fill" />
            <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: C.navy }}>Booking context</Text>
          </View>
          <TouchableOpacity onPress={() => setShowChange((s) => !s)}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon name={showChange ? "close" : "edit"} size={10} color={C.coralDark} weight="bold" />
              <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: C.coralDark }}>{showChange ? "Close" : "Change"}</Text>
            </View>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {[room.label, `${checkIn.label}–${checkOut.label}`, guests.label, meals.label].map((chip) => (
            <View key={chip} style={{ backgroundColor: C.cream2, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 9, color: C.text }}>{chip}</Text>
            </View>
          ))}
        </ScrollView>
        {showChange && (
          <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.cream2 }}>
            <CardSelector label="Package" options={ROOM_CARDS}     selectedId={room.id}     onSelect={setRoom} />
            <CardSelector label="Check-in" options={CHECKIN_CARDS} selectedId={checkIn.id}  onSelect={setCheckIn} />
            <CardSelector label="Check-out" options={CHECKOUT_CARDS} selectedId={checkOut.id} onSelect={setCheckOut} />
            <CardSelector label="Guests"   options={GUEST_CARDS}   selectedId={guests.id}   onSelect={(o) => setGuests(o as GuestOption)} />
            <CardSelector label="Meals"    options={MEAL_CARDS}    selectedId={meals.id}    onSelect={setMeals} />
            <TouchableOpacity onPress={() => setShowChange(false)}
              style={{ marginTop: 4, backgroundColor: C.ink, borderRadius: 10, padding: 9, alignItems: "center" }}>
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Update</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: C.cream }}
          contentContainerStyle={{ padding: 12, gap: 8 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}>

          {/* Empty state */}
          {messages.length === 0 && !activeBookingId && (
            <View style={{ alignItems: "center", paddingTop: 32 }}>
              <Icon name="chats" size={28} color={C.muted} />
              <Text style={{ fontSize: 12, color: C.muted, textAlign: "center" }}>
                No messages yet. Say hi to get started!
              </Text>
            </View>
          )}

          {/* Messages */}
          {messages.map((msg: any) => {
            const isMe = msg.senderId === myUserId;
            const time = msg.createdAt ? formatTime(msg.createdAt) : "";
            return (
              <View key={msg.id} style={{ flexDirection: isMe ? "row-reverse" : "row", gap: 8, alignItems: "flex-end", marginBottom: 2 }}>
                {!isMe && (
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.amberMid, alignItems: "center", justifyContent: "center" }}>
                    <Icon name="hotel" size={15} color={C.coral} />
                  </View>
                )}
                <View style={{ maxWidth: "75%", backgroundColor: isMe ? C.coral : "#fff", borderRadius: 14,
                  borderBottomRightRadius: isMe ? 4 : 14, borderBottomLeftRadius: isMe ? 14 : 4,
                  padding: 10, borderWidth: isMe ? 0 : 1.5, borderColor: C.border }}>
                  <Text style={{ fontSize: 11, color: isMe ? "#fff" : C.text, lineHeight: 16 }}>{msg.content}</Text>
                  {time ? <Text style={{ fontSize: 8, color: isMe ? "rgba(255,255,255,0.6)" : C.muted, marginTop: 3 }}>{time}</Text> : null}
                </View>
              </View>
            );
          })}

          {/* Booking confirmed badge */}
          {activeBookingId && !isPaymentReceived && !paymentRequested && (
            <View style={{ backgroundColor: C.greenBg, borderWidth: 1, borderColor: C.green, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Icon name="done" size={16} color={C.green} weight="fill" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: C.green }}>Booking request sent!</Text>
                <Text style={{ fontSize: 10, color: C.muted }}>Swipe the slider below to confirm payment</Text>
              </View>
            </View>
          )}
          {activeBookingId && !isPaymentReceived && paymentRequested && (
            <View style={{ backgroundColor: C.greenBg, borderWidth: 1, borderColor: C.green, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Icon name="done" size={16} color={C.green} weight="fill" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: C.green }}>Pricing confirmed!</Text>
                <Text style={{ fontSize: 10, color: C.muted }}>Proceeding with payment...</Text>
              </View>
            </View>
          )}
          {activeBookingId && isPaymentReceived && (
            <View style={{ backgroundColor: C.greenBg, borderWidth: 1, borderColor: C.green, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Icon name="done" size={16} color={C.green} weight="fill" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: C.green }}>Payment received!</Text>
                <Text style={{ fontSize: 10, color: C.muted }}>Your booking is confirmed.</Text>
              </View>
            </View>
          )}

          <View style={{ height: 10 }} />
        </ScrollView>

        {/* Bottom bar */}
        <View style={{ backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: C.border }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={{ paddingHorizontal: 10, paddingVertical: 6 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {QUICK_QUESTIONS.map((q) => (
                <TouchableOpacity key={q} onPress={() => sendQuickQ(q)}
                  style={{ backgroundColor: C.cream2, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: C.border }}>
                  <Text style={{ fontSize: 10, color: C.muted }}>{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Drag slider */}
          {activeBookingId && !isPaymentReceived && !paymentRequested && (
            <View style={{ paddingHorizontal: 12, paddingBottom: 4 }}>
              <DragSlider key={sliderKey} onConfirm={handleBookingConfirm} />
              <Text style={{ textAlign: "center", fontSize: 9, color: C.muted, marginBottom: 6 }}>
                Slide to proceed to payment · {checkIn.label}–{checkOut.label}
              </Text>
            </View>
          )}

          {/* Input */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingBottom: 12 }}>
            <TouchableOpacity onPress={() => setAttachVisible(true)} activeOpacity={0.75}>
              <Icon name="attach" size={17} color={C.muted} />
            </TouchableOpacity>
            <TextInput
              placeholder={activeBookingId ? "Type a message…" : "No booking ID — chat unavailable"}
              placeholderTextColor={C.muted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              editable={!!activeBookingId}
              style={{ flex: 1, backgroundColor: C.cream2, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9, fontSize: 12, color: C.text }}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={isSending || !activeBookingId || !inputText.trim()}
              style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: isSending ? C.muted : C.coral, alignItems: "center", justifyContent: "center" }}>
              {isSending
                ? <ActivityIndicator size="small" color="#fff" />
                : <Icon name="send" size={16} color={t.onAccent} weight="fill" />}
            </TouchableOpacity>
          </View>
          <AttachmentSheet
            visible={attachVisible}
            onClose={() => setAttachVisible(false)}
            onPick={(label) => Alert.alert(label, `${label} picker coming soon`)}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
