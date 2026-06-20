import type { TaxiDriverFormValues } from "../types";
import { DAYS_OF_WEEK, DRIVER_DOCS, VEHICLE_DOCS } from "../constants";

export const initialTaxiDriverValues: TaxiDriverFormValues = {
  // Step 1 — Driver Type & ID
  driverType: "Individual Driver (Owner-Operator)",
  experience: "",
  languages: [],

  // Step 2 — Personal & Contact Details
  profilePhotoUri: null,
  legalName: "",
  displayNameFormat: "First name + initial",
  bio: "",
  countryCode: "+91",
  phone: "",
  whatsapp: "",
  email: "",
  emergencyContact: "",
  city: "",
  pinCode: "",
  preferredPickupArea: "",
  gender: "",

  // Step 3 — Vehicle Details & Photos
  vehicleCategory: "Sedan / Saloon",
  registrationNumber: "",
  make: "",
  model: "",
  year: "",
  colour: "",
  fuelType: "",
  seatingCapacity: "",
  chassisNumber: "",
  engineNumber: "",
  amenities: [],
  vehiclePhotos: [],

  // Step 4 — Vehicle Documents
  vehicleDocs: Object.fromEntries(
    VEHICLE_DOCS.map((d) => [d.key, { key: d.key, status: "pending" as const }])
  ),

  // Step 5 — Driver Documents
  driverDocs: Object.fromEntries(DRIVER_DOCS.map((d) => [d.key, "pending" as const])),

  // Step 6 — Service Area & Coverage
  primaryCity: "",
  airportServing: "",
  coverageRadius: "50 km",
  tripTypes: [],
  outstationDestinations: [],
  allIndiaTouristPermit: false,
  pickupFromOtherCities: false,
  returnTrips: true,

  // Step 7 — Fares & Pricing
  baseFare: "",
  perKmRate: "",
  waitingCharge: "",
  nightSurcharge: "1.2× (10PM–5AM)",
  outstationOneWayRate: "",
  outstationRoundRate: "",
  fullDayHireRate: "",
  driverAllowance: "",
  airportFares: {},
  fareInclusions: [],
  advancePercent: "25%",
  paymentModes: [],
  upiId: "",
  festivalSurcharge: false,
  acChargesSeparate: false,
  gstNumber: "",

  // Step 8 — Availability & Schedule
  weeklyAvailability: DAYS_OF_WEEK.map((day, i) => ({
    day,
    available: i < 6, // Mon–Sat available by default
    startTime: "6:00 AM",
    endTime: "10:00 PM",
  })),
  advanceBookingOnly: true,
  instantBookings: false,
  manualApproval: true,
  available24Hours: false,
  minAdvanceHours: "2 hrs",
  blockedDates: [],
  maxConcurrentBookings: "1 vehicle",

  // Step 9 — Policies & Safety
  cancellationPolicy: "flexible",
  fullRefundOnDriverCancel: true,
  minCancelNoticeHours: "4 hours",
  shareLiveLocation: true,
  sosButton: true,
  dashcamRecording: false,
  femaleOnlyRides: false,
  noSmokingPolicy: true,
  petsAllowed: false,
  eatingDrinkingAllowed: true,

  // Step 10 — Review & Submit
  platformTermsAccepted: false,
  safetyComplianceAccepted: false,
  conductCodeAccepted: false,
  privacyPolicyAccepted: false,
  cancellationPolicyAccepted: false,
};
