import { TREK_LEGAL_DOCS } from "../constants";
import type { TrekGuideFormValues } from "../types";

export const initialTrekGuideValues: TrekGuideFormValues = {
  // Step 1 — Guide Type & ID
  guideType: "Individual Trek Guide",
  experience: "",
  certifications: [],
  otherCertification: "",

  // Step 2 — Profile & Contact
  profilePhotoUri: null,
  legalName: "",
  guideName: "",
  tagline: "",
  bio: "",
  countryCode: "+91",
  phone: "",
  whatsapp: "",
  email: "",
  emergencyContact: "",
  baseCity: "",
  regions: [],
  website: "",
  instagram: "",
  youtube: "",
  languages: [],

  // Step 3 — Trek Details
  trekName: "",
  trekDescription: "",
  startingPoint: "",
  region: "",
  country: "India",
  endPoint: "",
  durationDays: "",
  distance: "",
  maxAltitude: "",
  baseAltitude: "",
  difficulty: "Moderate",
  bestSeasons: [],
  minGroupSize: "2",
  maxGroupSize: "12",
  backupGuideThreshold: "≥ 8 pax",
  minAge: "14 yrs",
  fitnessLevel: "Moderate",

  // Step 4 — Itinerary
  itinerary: [],
  routeMapUri: null,

  // Step 5 — Inclusions & Photos
  quickInclusions: [],
  inclusions: [],
  exclusions: [],
  equipment: [],
  trekPhotos: [],

  // Step 6 — Safety Details
  safety: {
    firstAidTrained: false,
    satellitePhone: false,
    firstAidKit: false,
    evacuationPlan: false,
    backupGuide: false,
    altitudeMeds: false,
    medicalOxygen: false,
    guideInsurance: false,
  },
  evacuationPlanText: "",
  sosContactName: "",
  sosPhone: "",
  nearestHospital: "",

  // Step 7 — Pricing & Availability
  basePrice: "",
  childPrice: "",
  soloPrice: "",
  groupDiscount: "10% off",
  gstHandling: "Included in price",
  advancePercent: "50%",
  departureDates: [],
  autoClose: true,
  manualApproval: true,
  acceptSolo: false,
  otherTreks: [],

  // Step 8 — Cancellation Policy
  cancellationPolicy: "flexible",
  customPolicyText: "",
  weatherRefund: true,
  allowReschedule: true,
  noShowCharge: "100% (full cost)",

  // Step 9 — Verification Docs
  uploadedDocs: Object.fromEntries(
    TREK_LEGAL_DOCS.map((d) => [d.key, null]),
  ),

  // Step 10 — Review & Submit
  termsAccepted: false,
  liabilityWaiver: false,
  safetyDeclaration: false,
  refundAgreement: false,
  privacyPolicy: false,
};
