import { WizardChrome } from "@/components/ui/WizardChrome";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { useCreateDraftMutation } from "@/store/apiSlice";
import { useSubmitListing } from "./form/useSubmitListing";
import {
    AdventureActivityFormProvider,
    useAAForm,
} from "./adventure-activity/form/AdventureActivityFormik";
import StepActivityDetails from "./adventure-activity/steps/StepActivityDetails";
import StepActivityManager from "./adventure-activity/steps/StepActivityManager";
import StepCancellationPolicy from "./adventure-activity/steps/StepCancellationPolicy";
import StepOperatingRegions from "./adventure-activity/steps/StepOperatingRegions";
import StepOperatorDocuments from "./adventure-activity/steps/StepOperatorDocuments";
import StepOperatorTypeId from "./adventure-activity/steps/StepOperatorTypeId";
import StepPricingSlots from "./adventure-activity/steps/StepPricingSlots";
import StepProfileContact from "./adventure-activity/steps/StepProfileContact";
import StepReviewSubmit from "./adventure-activity/steps/StepReviewSubmit";
import StepSafetyCompliance from "./adventure-activity/steps/StepSafetyCompliance";
import type { AdventureActivityFormValues } from "./adventure-activity/types";

const TOTAL_STEPS = 10;

const STEPS = [
  {
    label: "What kind of adventure operator are you?",
    description: "Your type shapes your profile & compliance needs",
  },
  {
    label: "Profile & contact details",
    description: "Shown publicly on every activity listing page",
  },
  {
    label: "Operating regions",
    description: "Where adventurers meet you and where activities happen",
  },
  {
    label: "Your activities",
    description: "Add all activities you offer. Each gets its own listing.",
  },
  {
    label: "Activity details",
    description: "Fill in details for the selected activity",
  },
  {
    label: "Safety & compliance",
    description: "Mandatory — reviewed before approval, shown to participants",
  },
  {
    label: "Operator documents",
    description: "Identity, certifications, permits & business documents",
  },
  {
    label: "Pricing & time slots",
    description: "Set rates and recurring session schedule",
  },
  {
    label: "Cancellation & weather policy",
    description: "Shown to participants before they confirm booking",
  },
  {
    label: "Review & go live",
    description: "Preview your operator profile before submitting for review",
  },
];

function StepNavigator() {
  const { currentStep, totalSteps, goNext, goBack, isSubmitting, values,
    errors,
  } = useAAForm();
  const [createDraft] = useCreateDraftMutation();
  const [savingDraft, setSavingDraft] = useState(false);

  const saveDraft = async () => {
    if (savingDraft) return;
    setSavingDraft(true);
    try {
      await createDraft({
        listingType: "adventure_activity",
        formData: {
          ...values,
          title: values.brandName || values.activityName || values.legalName,
          city: values.city,
          state: values.primaryState,
        },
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
      kind="Adventure Onboarding"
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
      {currentStep === 1 && <StepOperatorTypeId />}
      {currentStep === 2 && <StepProfileContact />}
      {currentStep === 3 && <StepOperatingRegions />}
      {currentStep === 4 && <StepActivityManager />}
      {currentStep === 5 && <StepActivityDetails />}
      {currentStep === 6 && <StepSafetyCompliance />}
      {currentStep === 7 && <StepOperatorDocuments />}
      {currentStep === 8 && <StepPricingSlots />}
      {currentStep === 9 && <StepCancellationPolicy />}
      {currentStep === 10 && <StepReviewSubmit />}
    </WizardChrome>
  );
}

export default function AddAdventureActivityScreen() {
  const router = useRouter();
  const submitListing = useSubmitListing("adventure_activity");

  const handleSubmit = async (values: AdventureActivityFormValues) => {
    await submitListing({
      formData: {
        ...values,
        title: values.brandName || values.activityName || values.legalName,
        city: values.city,
        state: values.primaryState,
      },
      photos: values.activityPhotos,
      currentStep: TOTAL_STEPS,
      onDone: () => router.back(),
    });
  };

  return (
    <AdventureActivityFormProvider
      totalSteps={TOTAL_STEPS}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <StepNavigator />
    </AdventureActivityFormProvider>
  );
}
