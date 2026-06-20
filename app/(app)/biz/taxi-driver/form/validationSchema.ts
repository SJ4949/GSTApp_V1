import * as Yup from "yup";

// Per-step validation schemas — only the current step's fields are validated
export const taxiDriverStepSchemas: Yup.ObjectSchema<any>[] = [
  // Step 1 — Driver Type & ID
  Yup.object({
    driverType: Yup.string().required("Please select your driver type"),
    experience: Yup.string().required("Please select your years of experience"),
    languages: Yup.array().min(1, "Please select at least one language"),
  }),

  // Step 2 — Personal & Contact Details
  Yup.object({
    legalName: Yup.string().required("Legal name is required"),
    phone: Yup.string().required("Mobile number is required"),
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    emergencyContact: Yup.string().required("Emergency contact is required"),
    city: Yup.string().required("City is required"),
    pinCode: Yup.string().required("PIN code is required"),
  }),

  // Step 3 — Vehicle Details
  Yup.object({
    vehicleCategory: Yup.string().required("Vehicle category is required"),
    registrationNumber: Yup.string().required("Registration number is required"),
    make: Yup.string().required("Vehicle make is required"),
    model: Yup.string().required("Vehicle model is required"),
    year: Yup.string().required("Year of manufacture is required"),
    colour: Yup.string().required("Vehicle colour is required"),
    fuelType: Yup.string().required("Fuel type is required"),
    seatingCapacity: Yup.string().required("Seating capacity is required"),
    chassisNumber: Yup.string().required("Chassis / VIN number is required"),
    engineNumber: Yup.string().required("Engine number is required"),
  }),

  // Step 4 — Vehicle Documents (soft validation — warn but allow proceed)
  Yup.object({}),

  // Step 5 — Driver Documents (soft validation)
  Yup.object({}),

  // Step 6 — Service Area
  Yup.object({
    primaryCity: Yup.string().required("Primary city is required"),
    tripTypes: Yup.array().min(1, "Please select at least one trip type"),
  }),

  // Step 7 — Fares
  Yup.object({
    baseFare: Yup.string().required("Base fare is required"),
    perKmRate: Yup.string().required("Per km rate is required"),
    paymentModes: Yup.array().min(1, "Please select at least one payment mode"),
    advancePercent: Yup.string().required("Advance % is required"),
  }),

  // Step 8 — Availability
  Yup.object({
    minAdvanceHours: Yup.string().required("Minimum advance booking is required"),
  }),

  // Step 9 — Policies & Safety
  Yup.object({
    cancellationPolicy: Yup.string().required("Please select a cancellation policy"),
  }),

  // Step 10 — Review & Submit (all agreements required)
  Yup.object({
    platformTermsAccepted: Yup.boolean().oneOf([true], "Please accept Platform Terms"),
    safetyComplianceAccepted: Yup.boolean().oneOf([true], "Please accept Safety Compliance"),
    conductCodeAccepted: Yup.boolean().oneOf([true], "Please accept Code of Conduct"),
    privacyPolicyAccepted: Yup.boolean().oneOf([true], "Please accept Privacy Policy"),
    cancellationPolicyAccepted: Yup.boolean().oneOf([true], "Please accept Cancellation Policy"),
  }),
];
