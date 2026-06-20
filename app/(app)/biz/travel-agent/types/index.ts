// ── Travel Agent Onboarding — TypeScript Types ────────────────────────────

export type AgentType =
  | "Individual Consultant"
  | "Registered Travel Agency"
  | "Tour Operator"
  | "Online Travel Company"
  | "DMC / Destination Partner";

export type PackageTier =
  | "Budget"
  | "Standard"
  | "Luxury"
  | "Family"
  | "Honeymoon"
  | "Group Tour";

export type CancellationPolicyKey =
  | "flexible"
  | "moderate"
  | "strict"
  | "custom";

// ── Step 1 — Agent Type & ID ───────────────────────────────────────────────
export type TAStep1Values = {
  agentType: AgentType;
  experience: string;
  accreditations: string[];
  accreditationNumber: string;
};

// ── Step 2 — Profile & Contact ─────────────────────────────────────────────
export type TAStep2Values = {
  profilePhotoUri: string | null;
  legalName: string;
  agencyName: string;
  displayNameFormat: string;
  tagline: string;
  bio: string;
  countryCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  emergencyNumber: string;
  streetAddress: string;
  city: string;
  country: string;
  homeBased: boolean;
  website: string;
  instagram: string;
  facebook: string;
  youtube: string;
  linkedin: string;
  supportOpenTime: string;
  supportCloseTime: string;
  timezone: string;
  weekendAvailability: boolean;
  emergency24x7: boolean;
};

// ── Step 3 — Services & Regions ────────────────────────────────────────────
export type TAStep3Values = {
  services: string[];
  regions: string[];
  languages: string[];
};

// ── Full Package (all 3 sub-steps merged) ─────────────────────────────────
export type FullPackage = {
  id: string;
  tier: PackageTier;
  status: "draft" | "live";
  // Sub-step 1 – Details & Itinerary
  title: string;
  destination: string;
  duration: string;
  description: string;
  departureCity: string;
  minPax: string;
  itinerary: ItineraryDay[];
  // Sub-step 2 – Inclusions & Photos
  quickInclusions: string[];
  inclusions: string[];
  exclusions: string[];
  accommodations: AccommodationEntry[];
  packagePhotos: { uri: string; label: string; isCover?: boolean }[];
  // Sub-step 3 – Pricing & Departure
  adultRate: string;
  childRate: string;
  singleOccupancy: string;
  infantRate: string;
  gstHandling: string;
  earlyBirdDiscount: string;
  advancePercent: string;
  departureDates: DepartureSlot[];
  autoCloseWhenFull: boolean;
  enableWaitlist: boolean;
  acceptCustomDateRequests: boolean;
};

export type TAStep4Values = {
  packages: FullPackage[];
  selectedTierForNew: PackageTier;
  // Scratch space — the package currently being created/edited
  draftPackageId: string | null;
};

// ── Step 5 — Package Details & Itinerary ──────────────────────────────────
export type ItineraryDay = {
  id: string;
  dayLabel: string;
  title: string;
  activities: string;
};

export type TAStep5Values = {
  packageTitle: string;
  destination: string;
  duration: string;
  description: string;
  departureCity: string;
  minPax: string;
  itinerary: ItineraryDay[];
};

// ── Step 6 — Inclusions, Exclusions & Photos ──────────────────────────────
export type AccommodationEntry = {
  id: string;
  hotelName: string;
  starRating: string;
  roomType: string;
  mealPlan: string;
};

export type TAStep6Values = {
  quickInclusions: string[];
  inclusions: string[];
  exclusions: string[];
  accommodations: AccommodationEntry[];
  packagePhotos: { uri: string; label: string; isCover?: boolean }[];
};

// ── Step 7 — Pricing & Availability ───────────────────────────────────────
export type DepartureSlot = {
  id: string;
  startDate: string;
  endDate: string;
  totalSeats: number;
  bookedSeats: number;
  note: string;
  status: "open" | "filling" | "closed";
};

export type TAStep7Values = {
  adultRate: string;
  childRate: string;
  singleOccupancy: string;
  infantRate: string;
  gstHandling: string;
  earlyBirdDiscount: string;
  advancePercent: string;
  departureDates: DepartureSlot[];
  autoCloseWhenFull: boolean;
  enableWaitlist: boolean;
  acceptCustomDateRequests: boolean;
};

// ── Step 8 — Policies & Trust ──────────────────────────────────────────────
export type TAStep8Values = {
  cancellationPolicy: CancellationPolicyKey;
  allowDateChanges: boolean;
  minDaysToReschedule: string;
  rescheduleFee: string;
  emergency24x7Active: boolean;
  travelInsuranceOffered: boolean;
  showVerifiedBadge: boolean;
};

// ── Step 9 — Verification Documents ──────────────────────────────────────
export type TAStep9Values = {
  uploadedDocs: Record<string, "done" | "pending">;
};

// ── Step 10 — Review & Submit ─────────────────────────────────────────────
export type TAStep10Values = {
  platformTermsAccepted: boolean;
  cancellationPolicyAccepted: boolean;
  privacyPolicyAccepted: boolean;
  liabilityDisclaimerAccepted: boolean;
};

// ── Combined form type ─────────────────────────────────────────────────────
export type TravelAgentFormValues = TAStep1Values &
  TAStep2Values &
  TAStep3Values &
  TAStep4Values &
  TAStep5Values &
  TAStep6Values &
  TAStep7Values &
  TAStep8Values &
  TAStep9Values &
  TAStep10Values;
