import * as Yup from "yup";

export const adventureActivityStepSchemas: Yup.ObjectSchema<any>[] = [
  // Step 1
  Yup.object({
    operatorType: Yup.string().required("Please select your operator type"),
    yearsOfOperation: Yup.string().required("Please select years of operation"),
    activityCategories: Yup.array().min(1, "Select at least one activity category"),
  }),
  // Step 2
  Yup.object({
    legalName: Yup.string().required("Legal name is required"),
    brandName: Yup.string().required("Brand / company name is required"),
    mobile: Yup.string().required("Mobile number is required"),
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    emergencyHotline: Yup.string().required("Emergency hotline is required"),
    baseAddress: Yup.string().required("Base address is required"),
    city: Yup.string().required("City is required"),
    pinCode: Yup.string().required("PIN code is required"),
  }),
  // Step 3
  Yup.object({
    primaryState: Yup.string().required("Primary state is required"),
    operatingMonths: Yup.array().min(1, "Select at least one operating month"),
  }),
  // Step 4 — soft
  Yup.object({}),
  // Step 5
  Yup.object({
    activityName: Yup.string().required("Activity name is required"),
    activitySite: Yup.string().required("Activity site is required"),
    activityDescription: Yup.string().required("Description is required"),
    duration: Yup.string().required("Duration is required"),
    maxGroupSize: Yup.string().required("Max group size is required"),
  }),
  // Step 6
  Yup.object({
    sosContactName: Yup.string().required("SOS contact name is required"),
    sosPhone: Yup.string().required("SOS phone is required"),
  }),
  // Step 7 — soft
  Yup.object({}),
  // Step 8
  Yup.object({
    adultPrice: Yup.string().required("Adult price is required"),
    advancePercent: Yup.string().required("Advance % is required"),
  }),
  // Step 9
  Yup.object({
    cancellationPolicy: Yup.string().required("Please select a cancellation policy"),
  }),
  // Step 10
  Yup.object({
    platformTermsAccepted: Yup.boolean().oneOf([true], "Please accept Platform Terms"),
    safetyComplianceAccepted: Yup.boolean().oneOf([true], "Please accept Safety Compliance Declaration"),
    waiverFrameworkAccepted: Yup.boolean().oneOf([true], "Please accept Waiver Framework"),
    cancellationPolicyAccepted: Yup.boolean().oneOf([true], "Please accept Cancellation Policy Agreement"),
    privacyPolicyAccepted: Yup.boolean().oneOf([true], "Please accept Privacy Policy"),
    liabilityDisclaimerAccepted: Yup.boolean().oneOf([true], "Please accept Liability Disclaimer"),
  }),
];
