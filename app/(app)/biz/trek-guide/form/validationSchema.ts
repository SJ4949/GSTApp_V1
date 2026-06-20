import * as Yup from "yup";

export const trekGuideStepSchemas = [
  // Step 1 — Guide Type & ID
  Yup.object({
    guideType: Yup.string().required("Select a guide type"),
    experience: Yup.string().required("Select your years of experience"),
  }),

  // Step 2 — Profile & Contact
  Yup.object({
    legalName: Yup.string().required("Legal name is required"),
    guideName: Yup.string().required("Guide / company name is required"),
    tagline: Yup.string().required("Tagline is required"),
    bio: Yup.string()
      .min(80, "Bio must be at least 80 characters")
      .required("Bio is required"),
    phone: Yup.string()
      .matches(/^\d{10}$/, "Enter a valid 10-digit number")
      .required("Mobile number is required"),
    email: Yup.string()
      .email("Enter a valid email address")
      .required("Email is required"),
    emergencyContact: Yup.string()
      .matches(/^\d{10}$/, "Enter a valid 10-digit number")
      .required("Emergency contact is required"),
    baseCity: Yup.string().required("Base city is required"),
    regions: Yup.array()
      .min(1, "Select at least one trekking region")
      .required(),
    languages: Yup.array()
      .min(1, "Select at least one language")
      .required(),
  }),

  // Step 3 — Trek Details
  Yup.object({
    trekName: Yup.string().required("Trek name is required"),
    trekDescription: Yup.string()
      .min(50, "Description must be at least 50 characters")
      .required("Trek description is required"),
    startingPoint: Yup.string().required("Starting point is required"),
    region: Yup.string().required("Region / state is required"),
    durationDays: Yup.string().required("Duration is required"),
    maxAltitude: Yup.string().required("Max altitude is required"),
    difficulty: Yup.string().required("Select a difficulty level"),
    bestSeasons: Yup.array()
      .min(1, "Select at least one best season")
      .required(),
    minGroupSize: Yup.string().required("Min group size is required"),
    maxGroupSize: Yup.string().required("Max group size is required"),
  }),

  // Step 4 — Itinerary (soft validation — at least 1 day encouraged)
  Yup.object({}),

  // Step 5 — Inclusions & Photos (no hard validation)
  Yup.object({}),

  // Step 6 — Safety Details
  Yup.object({
    sosContactName: Yup.string().required("SOS contact name is required"),
    sosPhone: Yup.string()
      .matches(/^\d{10}$/, "Enter a valid 10-digit number")
      .required("SOS phone number is required"),
  }),

  // Step 7 — Pricing & Availability
  Yup.object({
    basePrice: Yup.string().required("Base price is required"),
    advancePercent: Yup.string().required(
      "Select an advance payment percentage",
    ),
  }),

  // Step 8 — Cancellation Policy
  Yup.object({
    cancellationPolicy: Yup.string().required(
      "Select a cancellation policy",
    ),
    customPolicyText: Yup.string().when("cancellationPolicy", {
      is: "custom",
      then: (s) =>
        s
          .min(20, "Please describe your policy in more detail")
          .required("Custom policy description is required"),
      otherwise: (s) => s.notRequired(),
    }),
  }),

  // Step 9 — Verification Docs (no hard validation — upload is async)
  Yup.object({}),

  // Step 10 — Review & Submit
  Yup.object({
    termsAccepted: Yup.boolean().oneOf(
      [true],
      "You must accept the platform terms",
    ),
    liabilityWaiver: Yup.boolean().oneOf(
      [true],
      "You must accept the liability waiver",
    ),
    safetyDeclaration: Yup.boolean().oneOf(
      [true],
      "You must confirm your safety declaration",
    ),
    refundAgreement: Yup.boolean().oneOf(
      [true],
      "You must agree to the refund policy",
    ),
    privacyPolicy: Yup.boolean().oneOf(
      [true],
      "You must accept the data privacy policy",
    ),
  }),
];
