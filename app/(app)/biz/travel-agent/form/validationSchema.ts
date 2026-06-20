import * as Yup from "yup";

export const travelAgentStepSchemas: Yup.ObjectSchema<any>[] = [
  // Step 1
  Yup.object({
    agentType: Yup.string().required("Please select your agent type"),
    experience: Yup.string().required("Please select your experience"),
  }),
  // Step 2
  Yup.object({
    legalName: Yup.string().required("Legal name is required"),
    agencyName: Yup.string().required("Agency name is required"),
    phone: Yup.string().required("Mobile number is required"),
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    emergencyNumber: Yup.string().required("Emergency number is required"),
    streetAddress: Yup.string().required("Address is required"),
    city: Yup.string().required("City is required"),
  }),
  // Step 3
  Yup.object({
    services: Yup.array().min(1, "Please select at least one service"),
    regions: Yup.array().min(1, "Please select at least one region"),
    languages: Yup.array().min(1, "Please select at least one language"),
  }),
  // Step 4 — soft
  Yup.object({}),
  // Step 5
  Yup.object({
    packageTitle: Yup.string().required("Package title is required"),
    destination: Yup.string().required("Destination is required"),
    duration: Yup.string().required("Duration is required"),
    departureCity: Yup.string().required("Departure city is required"),
  }),
  // Step 6 — soft
  Yup.object({
    inclusions: Yup.array().min(1, "Please add at least one inclusion"),
  }),
  // Step 7
  Yup.object({
    adultRate: Yup.string().required("Adult rate is required"),
    advancePercent: Yup.string().required("Advance % is required"),
  }),
  // Step 8
  Yup.object({
    cancellationPolicy: Yup.string().required("Please select a cancellation policy"),
  }),
  // Step 9 — soft
  Yup.object({}),
  // Step 10
  Yup.object({
    platformTermsAccepted: Yup.boolean().oneOf([true], "Please accept Platform Terms"),
    cancellationPolicyAccepted: Yup.boolean().oneOf([true], "Please accept Cancellation Policy"),
    privacyPolicyAccepted: Yup.boolean().oneOf([true], "Please accept Privacy Policy"),
    liabilityDisclaimerAccepted: Yup.boolean().oneOf([true], "Please accept Liability Disclaimer"),
  }),
];
