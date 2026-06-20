// ── Adventure Activity Operator Onboarding — TypeScript Types ─────────────

export type OperatorType =
  | "Individual Instructor / Guide"
  | "Adventure Company / Startup"
  | "Hotel / Resort Partner"
  | "Camp / Eco-tourism Operator";

export type DifficultyLevel = "Easy" | "Moderate" | "Difficult" | "Extreme";
export type CancellationPolicyKey =
  | "flexible"
  | "moderate"
  | "strict"
  | "custom";
export type SlotStatus = "open" | "filling" | "blocked";
export type ActivityStatus = "draft" | "live" | "review";

// ── Step 1 ─────────────────────────────────────────────────────────────────
export type AAStep1Values = {
  operatorType: OperatorType;
  yearsOfOperation: string;
  activityCategories: string[];
  certifications: string[];
  otherCertification: string;
};

// ── Step 2 ─────────────────────────────────────────────────────────────────
export type AAStep2Values = {
  profilePhotoUri: string | null;
  legalName: string;
  brandName: string;
  profilePhoto: string;
  tagline: string;
  description: string;
  countryCode: string;
  mobile: string;
  whatsapp: string;
  email: string;
  emergencyHotline: string;
  baseAddress: string;
  city: string;
  pinCode: string;
  gpsCoordinates: string;
  website: string;
  instagram: string;
  youtube: string;
  openFrom: string;
  closeAt: string;
  open7Days: boolean;
  seasonalOnly: boolean;
};

// ── Step 3 ─────────────────────────────────────────────────────────────────
export type AAStep3Values = {
  primaryState: string;
  districts: string[];
  additionalRegions: string[];
  hotelPickup: boolean;
  pickupCharge: string;
  meetingPointOnly: boolean;
  operatingMonths: string[];
};

// ── Step 4 ─────────────────────────────────────────────────────────────────
export type ActivityCard = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  format: string;
  duration: string;
  difficulty: DifficultyLevel;
  adultPrice: string;
  maxPerSession: string;
  status: ActivityStatus;
};

export type AAStep4Values = {
  activities: ActivityCard[];
  selectedCategoryForNew: string;
};

// ── Step 5 ─────────────────────────────────────────────────────────────────
export type AAStep5Values = {
  activityName: string;
  activitySite: string;
  activityDescription: string;
  duration: string;
  format: string;
  minGroupSize: string;
  maxGroupSize: string;
  difficulty: DifficultyLevel;
  minAge: string;
  maxAge: string;
  minWeight: string;
  maxWeight: string;
  medicalExclusions: string[];
  priorExperience: string;
  quickInclusions: string[];
  inclusions: string[];
  exclusions: string[];
  activityPhotos: { uri: string; label: string; isCover?: boolean }[];
};

// ── Step 6 ─────────────────────────────────────────────────────────────────
export type AAStep6Values = {
  firstAidStaff: boolean;
  evacuationPlan: boolean;
  emergencyCommsDevice: boolean;
  participantInsurance: boolean;
  digitalWaiver: boolean;
  weatherCheck: boolean;
  equipmentInspectionLog: boolean;
  ageWeightVerified: boolean;
  evacuationPlanDetails: string;
  sosContactName: string;
  sosPhone: string;
  nearestHospital: string;
  rescueAuthority: string;
};

// ── Step 7 ─────────────────────────────────────────────────────────────────
export type AAStep7Values = {
  uploadedDocs: Record<string, "done" | "pending" | "expiring">;
};

// ── Step 8 ─────────────────────────────────────────────────────────────────
export type TimeSlot = {
  id: string;
  startTime: string;
  endTime: string;
  meta: string;
  status: SlotStatus;
};

export type AddOn = {
  id: string;
  label: string;
  price: string;
};

export type AAStep8Values = {
  adultPrice: string;
  childPrice: string;
  privateSessionPrice: string;
  groupPrice: string;
  addOns: AddOn[];
  gstHandling: string;
  advancePercent: string;
  paymentMethods: string[];
  upiId: string;
  timeSlots: TimeSlot[];
  weatherDependentSlots: boolean;
  manualApproval: boolean;
};

// ── Step 9 ─────────────────────────────────────────────────────────────────
export type AAStep9Values = {
  cancellationPolicy: CancellationPolicyKey;
  fullRefundWeather: boolean;
  freeRescheduleWeather: boolean;
  platformCreditOption: boolean;
  noShowCharge: string;
  lateArrivalGrace: string;
};

// ── Step 10 ────────────────────────────────────────────────────────────────
export type AAStep10Values = {
  platformTermsAccepted: boolean;
  safetyComplianceAccepted: boolean;
  waiverFrameworkAccepted: boolean;
  cancellationPolicyAccepted: boolean;
  privacyPolicyAccepted: boolean;
  liabilityDisclaimerAccepted: boolean;
};

// ── Combined ───────────────────────────────────────────────────────────────
export type AdventureActivityFormValues = AAStep1Values &
  AAStep2Values &
  AAStep3Values &
  AAStep4Values &
  AAStep5Values &
  AAStep6Values &
  AAStep7Values &
  AAStep8Values &
  AAStep9Values &
  AAStep10Values;
