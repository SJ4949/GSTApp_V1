import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCreateReviewMutation } from "../../../store/apiSlice";
import { Icon } from "@/components/ui/Icon";
import { useFieldColors } from "./tokens";

const STAR_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Below average",
  3: "Okay",
  4: "Really good",
  5: "Exceptional",
};

export default function PostTripReviewScreen() {
  const C = useFieldColors();
  const { listingId, bookingId, listingName, checkIn, checkOut } =
    useLocalSearchParams<{
      listingId?: string;
      bookingId?: string;
      listingName?: string;
      checkIn?: string;
      checkOut?: string;
    }>();

  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [createReview, { isLoading }] = useCreateReviewMutation();

  const canSubmit = stars > 0 && comment.trim().length >= 10 && !!listingId;

  const handleSubmit = async () => {
    if (!canSubmit) {
      if (stars === 0) {
        Alert.alert("Rating required", "Please tap a star to rate your experience.");
        return;
      }
      if (comment.trim().length < 10) {
        Alert.alert("Review too short", "Please write at least a few words about your experience.");
        return;
      }
      if (!listingId) {
        Alert.alert("Missing info", "Cannot submit review: listing information not available.");
        return;
      }
    }

    try {
      await createReview({
        listingId: listingId!,
        bookingId: bookingId ?? "",
        rating: stars,
        comment: comment.trim(),
      }).unwrap();

      Alert.alert(
        "Review submitted",
        "Thank you for sharing your experience. Your review helps other travellers.",
        [{ text: "Done", onPress: () => router.back() }]
      );
    } catch (err: any) {
      const msg = err?.data?.error ?? "Failed to submit review. Please try again.";
      Alert.alert("Error", msg);
    }
  };

  const tripLabel = checkIn && checkOut
    ? `${new Date(checkIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} – ${new Date(checkOut).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}`
    : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.coral} />

      {/* Header */}
      <View style={{ backgroundColor: C.coral, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Leave a Review</Text>
          {tripLabel && (
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.7)" }}>
              Trip completed · {tripLabel}
            </Text>
          )}
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          style={{ flex: 1, backgroundColor: C.cream }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Listing badge */}
          {listingName ? (
            <View style={{ margin: 14, marginBottom: 10, backgroundColor: C.greenBg, borderWidth: 1.5, borderColor: "#B8E0CF", borderRadius: 14, padding: 14, alignItems: "center" }}>
              <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: C.greenBg, alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
            <Icon name="done" size={23} color={C.green} weight="fill" />
          </View>
              <Text style={{ fontSize: 15, fontWeight: "700", color: C.green, marginBottom: 2 }}>Trip Complete!</Text>
              <Text style={{ fontSize: 11, color: C.muted }}>{listingName}</Text>
            </View>
          ) : (
            <View style={{ margin: 14, marginBottom: 10, backgroundColor: C.amberMid, borderWidth: 1.5, borderColor: C.amber, borderRadius: 14, padding: 12 }}>
              <Text style={{ fontSize: 11, color: C.amberDark, textAlign: "center" }}>
                No booking context — your review will be submitted without a booking reference.
              </Text>
            </View>
          )}

          <View style={{ paddingHorizontal: 14 }}>
            {/* Overall star rating */}
            <Text style={{ fontSize: 10, fontWeight: "700", color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 4 }}>
              {listingName ? `Rate your experience with ${listingName}` : "Rate your experience"}
            </Text>

            <View style={{ alignItems: "center", marginBottom: 16 }}>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 6 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <TouchableOpacity key={s} onPress={() => setStars(s)} activeOpacity={0.7}>
                    <Icon
                      name="reviews"
                      size={36}
                      color={s <= stars ? "#F5A623" : "#D8D0C8"}
                      weight={s <= stars ? "fill" : "regular"}
                    />
                  </TouchableOpacity>
                ))}
              </View>
              {stars > 0 ? (
                <Text style={{ fontSize: 13, fontWeight: "600", color: C.navy }}>
                  {stars} star{stars > 1 ? "s" : ""} — {STAR_LABELS[stars]}
                </Text>
              ) : (
                <Text style={{ fontSize: 11, color: C.muted }}>Tap a star to rate</Text>
              )}
            </View>

            {/* Written review */}
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy, marginBottom: 6 }}>
              Your experience{" "}
              <Text style={{ fontSize: 10, color: C.red, fontWeight: "400" }}>(required)</Text>
            </Text>
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Share details of your experience — what you loved, what could be better..."
              placeholderTextColor={C.muted}
              multiline
              maxLength={500}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: comment.trim().length > 0 && comment.trim().length < 10 ? C.red : C.border,
                borderRadius: 12,
                padding: 12,
                fontSize: 11,
                color: C.text,
                lineHeight: 17,
                minHeight: 100,
                textAlignVertical: "top",
                marginBottom: 4,
              }}
            />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
              {comment.trim().length > 0 && comment.trim().length < 10 ? (
                <Text style={{ fontSize: 9, color: C.red }}>
                  Write at least 10 characters ({comment.trim().length}/10)
                </Text>
              ) : (
                <Text style={{ fontSize: 9, color: C.muted }}>Min. 10 characters</Text>
              )}
              <Text style={{ fontSize: 9, color: C.muted }}>{comment.length} / 500</Text>
            </View>

            {/* Submit button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isLoading || !canSubmit}
              style={{
                backgroundColor: canSubmit ? C.coral : C.border,
                borderRadius: 12,
                padding: 14,
                alignItems: "center",
              }}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={{ fontSize: 13, fontWeight: "700", color: canSubmit ? "#fff" : C.muted }}>
                  Submit review
                </Text>
              )}
            </TouchableOpacity>

            {!canSubmit && stars === 0 && (
              <Text style={{ fontSize: 10, color: C.muted, textAlign: "center", marginTop: 8 }}>
                Select a star rating and write your review to continue
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
