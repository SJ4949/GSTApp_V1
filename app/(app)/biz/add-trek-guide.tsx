import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useCreateDraftMutation } from "@/store/apiSlice";
import { useSubmitListing } from "./form/useSubmitListing";
import {
    TrekGuideFormProvider,
    useTrekGuideForm,
} from "./trek-guide/form/TrekGuideFormik";
import StepCancellationPolicy from "./trek-guide/steps/StepCancellationPolicy";
import StepGuideTypeId from "./trek-guide/steps/StepGuideTypeId";
import StepInclusionsPhotos from "./trek-guide/steps/StepInclusionsPhotos";
import StepItinerary from "./trek-guide/steps/StepItinerary";
import StepPricingAvailability from "./trek-guide/steps/StepPricingAvailability";
import StepProfileContact from "./trek-guide/steps/StepProfileContact";
import StepReviewSubmit from "./trek-guide/steps/StepReviewSubmit";
import StepSafetyDetails from "./trek-guide/steps/StepSafetyDetails";
import StepTrekDetails from "./trek-guide/steps/StepTrekDetails";
import StepVerificationDocs from "./trek-guide/steps/StepVerificationDocs";
import type { TrekGuideFormValues } from "./trek-guide/types";

// ── Step metadata ─────────────────────────────────────────────────────────

const TOTAL_STEPS = 10;

const STEPS = [
  {
    label: "What kind of trek professional are you?",
    description: "Your type shapes your profile and verification needs",
  },
  {
    label: "Profile & contact details",
    description: "Your public guide profile shown to trekkers",
  },
  {
    label: "Trek details",
    description: "Add your first trek. You can list multiple treks.",
  },
  {
    label: "Day-wise itinerary",
    description: "Build a detailed day-by-day trek plan",
  },
  {
    label: "What's included & trek photos",
    description: "Be specific so trekkers know what to pack",
  },
  {
    label: "Safety details",
    description: "Required section — shown prominently to trekkers",
  },
  {
    label: "Pricing & available dates",
    description: "Set rates and departure slots",
  },
  {
    label: "Cancellation & policies",
    description: "Shown to trekkers before they book",
  },
  {
    label: "Identity & verification",
    description: "Unlocks Verified Guide badge and higher search ranking",
  },
  {
    label: "Review & go live",
    description: "Preview your guide profile before submitting",
  },
];

// ── Inner navigator ───────────────────────────────────────────────────────

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values,
    errors,
  } =
    useTrekGuideForm();
  const [createDraft] = useCreateDraftMutation();
  const [savingDraft, setSavingDraft] = useState(false);

  const saveDraft = async () => {
    if (savingDraft) return;
    setSavingDraft(true);
    try {
      await createDraft({
        listingType: "trek_guide",
        formData: { ...values, title: values.trekName || values.guideName, city: values.baseCity },
        currentStep,
      }).unwrap();
      Alert.alert("Draft Saved", "You can resume this listing anytime from your drafts.");
    } catch (err: any) {
      Alert.alert("Could not save draft", err?.data?.message ?? "Please try again.");
    } finally {
      setSavingDraft(false);
    }
  };

  return (
    <WizardChrome
      kind="Guide Listing"
      steps={STEPS}
      currentStep={currentStep}
      totalSteps={totalSteps}
      goNext={goNext}
      goBack={goBack}
      errors={errors}
      isSubmitting={isSubmitting}
      onSaveDraft={saveDraft}
      savingDraft={savingDraft}
    >
      {currentStep === 1 && <StepGuideTypeId />}
      {currentStep === 2 && <StepProfileContact />}
      {currentStep === 3 && <StepTrekDetails />}
      {currentStep === 4 && <StepItinerary />}
      {currentStep === 5 && <StepInclusionsPhotos />}
      {currentStep === 6 && <StepSafetyDetails />}
      {currentStep === 7 && <StepPricingAvailability />}
      {currentStep === 8 && <StepCancellationPolicy />}
      {currentStep === 9 && <StepVerificationDocs />}
      {currentStep === 10 && <StepReviewSubmit />}
    </WizardChrome>
  );
}

// ── Root — provides Formik context ───────────────────────────────────────

export default function AddTrekGuideScreen() {
  const router = useRouter();
  const submitListing = useSubmitListing("trek_guide");

  const handleSubmit = async (values: TrekGuideFormValues) => {
    await submitListing({
      formData: {
        ...values,
        title: values.trekName || values.guideName,
        city: values.baseCity,
        state: values.regions?.[0] ?? "",
      },
      photos: values.trekPhotos,
      currentStep: TOTAL_STEPS,
      onDone: () => router.back(),
    });
  };

  return (
    <TrekGuideFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </TrekGuideFormProvider>
  );
}
