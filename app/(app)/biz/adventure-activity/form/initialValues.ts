import { OPERATOR_DOCS } from "../constants";
import type { AdventureActivityFormValues } from "../types";

export const initialAdventureActivityValues: AdventureActivityFormValues = {
  // Step 1
  operatorType: "Individual Instructor / Guide",
  yearsOfOperation: "",
  activityCategories: [],
  certifications: [],
  otherCertification: "",

  // Step 2
  profilePhotoUri: null,
  legalName: "",
  brandName: "",
  profilePhoto: "",
  tagline: "",
  description: "",
  countryCode: "+91",
  mobile: "",
  whatsapp: "",
  email: "",
  emergencyHotline: "",
  baseAddress: "",
  city: "",
  pinCode: "",
  gpsCoordinates: "",
  website: "",
  instagram: "",
  youtube: "",
  openFrom: "6:00 AM",
  closeAt: "6:00 PM",
  open7Days: true,
  seasonalOnly: false,

  // Step 3
  primaryState: "",
  districts: [],
  additionalRegions: [],
  hotelPickup: true,
  pickupCharge: "",
  meetingPointOnly: false,
  operatingMonths: [],

  // Step 4
  activities: [],
  selectedCategoryForNew: "paragliding",

  // Step 5
  activityName: "",
  activitySite: "",
  activityDescription: "",
  duration: "",
  format: "",
  minGroupSize: "1",
  maxGroupSize: "",
  difficulty: "Moderate",
  minAge: "",
  maxAge: "",
  minWeight: "",
  maxWeight: "",
  medicalExclusions: [],
  priorExperience: "None — beginner-friendly",
  quickInclusions: [],
  inclusions: [],
  exclusions: [],
  activityPhotos: [],

  // Step 6
  firstAidStaff: true,
  evacuationPlan: true,
  emergencyCommsDevice: true,
  participantInsurance: true,
  digitalWaiver: true,
  weatherCheck: true,
  equipmentInspectionLog: true,
  ageWeightVerified: true,
  evacuationPlanDetails: "",
  sosContactName: "",
  sosPhone: "",
  nearestHospital: "",
  rescueAuthority: "",

  // Step 7
  uploadedDocs: Object.fromEntries(
    OPERATOR_DOCS.map((d) => [d.key, "pending" as const]),
  ),

  // Step 8
  adultPrice: "",
  childPrice: "",
  privateSessionPrice: "",
  groupPrice: "",
  addOns: [],
  gstHandling: "Included in price",
  advancePercent: "25%",
  paymentMethods: ["📱 UPI", "💵 Cash", "🏦 Bank transfer"],
  upiId: "",
  timeSlots: [],
  weatherDependentSlots: true,
  manualApproval: true,

  // Step 9
  cancellationPolicy: "flexible",
  fullRefundWeather: true,
  freeRescheduleWeather: true,
  platformCreditOption: false,
  noShowCharge: "100%",
  lateArrivalGrace: "15 minutes",

  // Step 10
  platformTermsAccepted: false,
  safetyComplianceAccepted: false,
  waiverFrameworkAccepted: false,
  cancellationPolicyAccepted: false,
  privacyPolicyAccepted: false,
  liabilityDisclaimerAccepted: false,
};
