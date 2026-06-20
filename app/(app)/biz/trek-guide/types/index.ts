// ── Trek Guide Listing — TypeScript Types ─────────────────────────────────

export type GuideType =
  | "Individual Trek Guide"
  | "Trek Company"
  | "Adventure Operator"
  | "Mountaineering Club";

export type DifficultyLevel = "Easy" | "Moderate" | "Difficult" | "Expert";

export type TrekCancellationPolicyKey =
  | "flexible"
  | "moderate"
  | "strict"
  | "custom";

export type DocStatus = "done" | "pending" | "optional";

// ── Per-step form value types ──────────────────────────────────────────────

export type TGStep1Values = {
  guideType: GuideType;
  experience: string;
  certifications: string[];
  otherCertification: string;
};

export type TGStep2Values = {
  profilePhotoUri: string | null;
  legalName: string;
  guideName: string;
  tagline: string;
  bio: string;
  countryCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  emergencyContact: string;
  baseCity: string;
  regions: string[];
  website: string;
  instagram: string;
  youtube: string;
  languages: string[];
};

export type ItineraryDay = {
  id: string;
  title: string;
  description: string;
  distance: string;
  elevationGain: string;
  campsite: string;
  altitude: string;
};

export type TGStep3Values = {
  trekName: string;
  trekDescription: string;
  startingPoint: string;
  region: string;
  country: string;
  endPoint: string;
  durationDays: string;
  distance: string;
  maxAltitude: string;
  baseAltitude: string;
  difficulty: DifficultyLevel;
  bestSeasons: string[];
  minGroupSize: string;
  maxGroupSize: string;
  backupGuideThreshold: string;
  minAge: string;
  fitnessLevel: string;
};

export type TGStep4Values = {
  itinerary: ItineraryDay[];
  routeMapUri: string | null;
};

export type TGStep5Values = {
  quickInclusions: string[];
  inclusions: string[];
  exclusions: string[];
  equipment: string[];
  trekPhotos: { uri: string; label: string; isCover?: boolean }[];
};

export type SafetyToggles = {
  firstAidTrained: boolean;
  satellitePhone: boolean;
  firstAidKit: boolean;
  evacuationPlan: boolean;
  backupGuide: boolean;
  altitudeMeds: boolean;
  medicalOxygen: boolean;
  guideInsurance: boolean;
};

export type TGStep6Values = {
  safety: SafetyToggles;
  evacuationPlanText: string;
  sosContactName: string;
  sosPhone: string;
  nearestHospital: string;
};

export type DepartureSlot = {
  id: string;
  startDate: string;
  endDate: string;
  totalSlots: number;
  filledSlots: number;
  status: "open" | "filling" | "blocked";
  note: string;
};

export type OtherTrek = {
  id: string;
  name: string;
  region: string;
  duration: string;
  maxAltitude: string;
  difficulty: DifficultyLevel;
  pricePerPerson: string;
  status: "live" | "draft";
};

export type TGStep7Values = {
  basePrice: string;
  childPrice: string;
  soloPrice: string;
  groupDiscount: string;
  gstHandling: string;
  advancePercent: string;
  departureDates: DepartureSlot[];
  autoClose: boolean;
  manualApproval: boolean;
  acceptSolo: boolean;
  otherTreks: OtherTrek[];
};

export type TGStep8Values = {
  cancellationPolicy: TrekCancellationPolicyKey;
  customPolicyText: string;
  weatherRefund: boolean;
  allowReschedule: boolean;
  noShowCharge: string;
};

export type TGStep9Values = {
  uploadedDocs: Record<string, string | null>;
};

export type TGStep10Values = {
  termsAccepted: boolean;
  liabilityWaiver: boolean;
  safetyDeclaration: boolean;
  refundAgreement: boolean;
  privacyPolicy: boolean;
};

// ── Combined form type ────────────────────────────────────────────────────

export type TrekGuideFormValues = TGStep1Values &
  TGStep2Values &
  TGStep3Values &
  TGStep4Values &
  TGStep5Values &
  TGStep6Values &
  TGStep7Values &
  TGStep8Values &
  TGStep9Values &
  TGStep10Values;
