import * as Yup from "yup";

// ──────────────────────────────────────────────────────────────
// Shared schemas (used by both hotel & hostel at the same step #)
// ──────────────────────────────────────────────────────────────

const step1 = Yup.object({
  propertyType: Yup.string().required("Select a property type"),
  starRating: Yup.number().when("propertyType", {
    is: (v: string) => v !== "Hostel",
    then: (s) => s.min(1, "Select a star rating").required(),
    otherwise: (s) => s.notRequired(),
  }),
  hostelCategory: Yup.string()
    .nullable()
    .when("propertyType", {
      is: "Hostel",
      then: (s) => s.required("Select a hostel category"),
      otherwise: (s) => s.nullable().notRequired(),
    }),
});

const step2 = Yup.object({
  propertyName: Yup.string().required("Property name is required"),
  tagline: Yup.string().required("Tagline is required"),
  description: Yup.string().optional(),
  city: Yup.string().required("City is required"),
  state: Yup.string().required("State is required"),
  country: Yup.string().required("Country is required"),
  pinZip: Yup.string().required("PIN/ZIP is required"),
  fullAddress: Yup.string().required("Full address is required"),
});

const step3 = Yup.object({
  managerName: Yup.string().required("Manager name is required"),
  designation: Yup.string().required("Designation is required"),
  phone: Yup.string()
    .matches(/^\d{10}$/, "Enter a valid 10-digit number")
    .required("Phone number is required"),
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
});

const step4 = Yup.object({}); // Photos — optional

const cancelStep = Yup.object({
  cancellationPolicy: Yup.string().required("Select a cancellation policy"),
  customPolicyText: Yup.string().when("cancellationPolicy", {
    is: "custom",
    then: (s) =>
      s
        .min(20, "Please describe your policy in more detail")
        .required("Custom policy description is required"),
    otherwise: (s) => s.notRequired(),
  }),
});

const guestPrefStep = Yup.object({
  acceptedIds: Yup.array()
    .min(2, "Select at least 2 accepted ID types")
    .required(),
  minAge: Yup.string().required("Minimum age is required"),
});

const financeLegalStep = Yup.object({
  ownershipType: Yup.string().required("Select an ownership type"),
  panNumber: Yup.string().required("PAN number is required"),
  termsAccepted: Yup.boolean().oneOf(
    [true],
    "You must accept the platform terms to continue",
  ),
  commissionAcknowledged: Yup.boolean().oneOf(
    [true],
    "Please acknowledge the commission structure",
  ),
});

const pricingStep = Yup.object({
  weekdayRate: Yup.string().required("Weekday rate is required"),
  weekendRate: Yup.string().required("Weekend rate is required"),
});

const reviewStep = Yup.object({});

// ──────────────────────────────────────────────────────────────
// Hotel flow: 10 steps (index 0–9)
// ──────────────────────────────────────────────────────────────
export const hotelValidationSchemas = [
  step1, // 1 — What are you listing
  step2, // 2 — Property Details
  step3, // 3 — Contact Details
  step4, // 4 — Photos
  // Step 5 — Room Types
  Yup.object({
    roomTypes: Yup.array()
      .min(1, "Add at least one room type")
      .required("Add at least one room type"),
  }),
  pricingStep, // 6 — Pricing
  cancelStep, // 7 — Cancellation
  guestPrefStep, // 8 — Guest Preferences
  financeLegalStep, // 9 — Finance & Legal
  reviewStep, // 10 — Review & Publish
];

// ──────────────────────────────────────────────────────────────
// Hostel flow: 12 steps (index 0–11)
// ──────────────────────────────────────────────────────────────
export const hostelValidationSchemas = [
  step1, // 1 — What are you listing
  step2, // 2 — Property Details
  step3, // 3 — Contact Details
  step4, // 4 — Photos
  // Step 5 — Accommodation Units
  Yup.object({
    accommodationUnits: Yup.array()
      .min(1, "Add at least one accommodation unit")
      .required("Add at least one accommodation unit"),
  }),
  // Step 6 — Dorm/Bed Config (5A) — optional, mark done
  Yup.object({}),
  pricingStep, // 7 — Pricing
  cancelStep, // 8 — Cancellation
  // Step 9 — Hostel House Rules
  Yup.object({
    curfewPolicy: Yup.string().required("Select a curfew policy"),
    smokingPolicy: Yup.string().required("Select a smoking policy"),
  }),
  guestPrefStep, // 10 — Guest Preferences
  financeLegalStep, // 11 — Finance & Legal
  reviewStep, // 12 — Review & Publish
];

// ──────────────────────────────────────────────────────────────
// Legacy export — used by ListingFormik for backwards compat.
// We export both and the context will select the right one.
// ──────────────────────────────────────────────────────────────
export const stepValidationSchemas = hotelValidationSchemas;
