import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    OLIVE,
    OLIVE_ACCENT,
    OLIVE_MID,
} from "./gear-apparel/constants/colors";
import {
    GearAppFormProvider,
    useGAForm,
} from "./gear-apparel/form/GearAppFormik";
import StepLocationTrekTags from "./gear-apparel/steps/StepLocationTrekTags";
import StepProductCatalogue from "./gear-apparel/steps/StepProductCatalogue";
import StepProductDetails from "./gear-apparel/steps/StepProductDetails";
import StepPurchaseSources from "./gear-apparel/steps/StepPurchaseSources";
import StepReviewSubmit from "./gear-apparel/steps/StepReviewSubmit";
import StepSellerTypeId from "./gear-apparel/steps/StepSellerTypeId";
import StepSellerVerification from "./gear-apparel/steps/StepSellerVerification";
import StepSizesVariantsPhotos from "./gear-apparel/steps/StepSizesVariantsPhotos";
import StepStoreProfile from "./gear-apparel/steps/StepStoreProfile";
import type { GearAppFormValues } from "./gear-apparel/types";

const TOTAL_STEPS = 9;

const STEPS = [
  {
    label: "What kind of seller are you?",
    desc: "Your type shapes your profile & catalogue options",
  },
  {
    label: "Store profile & contact",
    desc: "Shown on your store page and all product listings",
  },
  {
    label: "Your products",
    desc: "Add all items you sell. Each gets its own listing & purchase links.",
  },
  { label: "Product details", desc: "Add all specifications for this product" },
  {
    label: "Sizes, variants & photos",
    desc: "Add all available options and product imagery",
  },
  {
    label: "Where to buy this product",
    desc: "Add all purchase sources so buyers can choose",
  },
  {
    label: "Location & trek tags",
    desc: "Optional but boosts discovery on trek & region pages",
  },
  {
    label: "Seller verification",
    desc: "Unlocks Verified Seller badge & higher search visibility",
  },
  {
    label: "Review & go live",
    desc: "Preview your store before submitting for approval",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting } = useGAForm();
  const step = STEPS[currentStep - 1];
  const isFirst = currentStep === 1;
  const isLast = currentStep === totalSteps;

  return (
    <>
      <SafeAreaView style={{ flex: 1, backgroundColor: OLIVE }} edges={["top", "bottom"]}>
        <StatusBar style="light" backgroundColor={OLIVE} />

        {/* ── Header ── */}
        <View
          style={{
            backgroundColor: OLIVE,
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 22,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <TouchableOpacity
              onPress={goBack}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "rgba(255,255,255,0.15)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="chevron-left" size={18} color="#fff" />
            </TouchableOpacity>
            {/* 9 progress segments */}
            <View style={{ flex: 1, flexDirection: "row", gap: 3 }}>
              {Array.from({ length: totalSteps }).map((_, i) => (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 2,
                    backgroundColor:
                      i + 1 < currentStep
                        ? "rgba(255,255,255,0.55)"
                        : i + 1 === currentStep
                          ? OLIVE_ACCENT
                          : "rgba(255,255,255,0.18)",
                  }}
                />
              ))}
            </View>
          </View>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: OLIVE_ACCENT,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              marginBottom: 5,
            }}
          >
            Gear Seller Onboarding · Step {currentStep} of {totalSteps}
          </Text>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: "#fff",
              lineHeight: 26,
              marginBottom: 4,
            }}
          >
            {step.label}
          </Text>
          <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
            {step.desc}
          </Text>
        </View>

        {/* ── Step body + Footer (keyboard-aware) ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {/* ── Step body ── */}
          <View style={{ flex: 1, backgroundColor: "#F6F8F2" }}>
            {currentStep === 1 && <StepSellerTypeId />}
            {currentStep === 2 && <StepStoreProfile />}
            {currentStep === 3 && <StepProductCatalogue />}
            {currentStep === 4 && <StepProductDetails />}
            {currentStep === 5 && <StepSizesVariantsPhotos />}
            {currentStep === 6 && <StepPurchaseSources />}
            {currentStep === 7 && <StepLocationTrekTags />}
            {currentStep === 8 && <StepSellerVerification />}
            {currentStep === 9 && <StepReviewSubmit />}
          </View>

          {/* ── Footer nav ── */}
          <SafeAreaView
            edges={["bottom"]}
            style={{
              backgroundColor: "#fff",
              borderTopWidth: 1,
              borderTopColor: "#D8DDCA",
              paddingHorizontal: 16,
              paddingTop: 12,
            }}
          >
            {isLast ? (
              <View style={{ gap: 8 }}>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  style={{
                    height: 52,
                    borderRadius: 38,
                    backgroundColor: isSubmitting ? "#7AAD52" : OLIVE_MID,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}
                  >
                    {isSubmitting ? "Submitting…" : "Submit Store for Review 🚀"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    height: 48,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#D8DDCA",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A6050", fontWeight: "600", fontSize: 14 }}
                  >
                    Save as Draft
                  </Text>
                </TouchableOpacity>
              </View>
            ) : isFirst ? (
              <TouchableOpacity
                onPress={goNext}
                style={{
                  height: 52,
                  borderRadius: 38,
                  backgroundColor: OLIVE_MID,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 16 }}>
                  Continue
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={goBack}
                  style={{
                    flex: 1,
                    height: 52,
                    borderRadius: 38,
                    borderWidth: 1.5,
                    borderColor: "#D8DDCA",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#5A6050", fontWeight: "700", fontSize: 14 }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={goNext}
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    height: 52,
                    borderRadius: 38,
                    backgroundColor: isSubmitting ? "#7AAD52" : OLIVE_MID,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}
                  >
                    {isSubmitting ? "Saving…" : "Save & Next"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

export default function AddGearApparelScreen() {
  const router = useRouter();

  const handleSubmit = async (values: GearAppFormValues) => {
    console.log("✅ Gear & Apparel seller submitted:", values);
    // await api.createGearApparelListing(values);
    router.back();
  };

  return (
    <GearAppFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </GearAppFormProvider>
  );
}
