// ── Taxi Driver Onboarding — TypeScript Types ─────────────────────────────

export type DriverType =
  | "Individual Driver (Owner-Operator)"
  | "Fleet Operator / Company"
  | "Travel Taxi Specialist"
  | "Tempo Traveller / Bus Operator";

export type VehicleCategory =
  | "Sedan / Saloon"
  | "SUV / MUV"
  | "Tempo Traveller"
  | "Mini Bus"
  | "Luxury / Premium"
  | "Electric Vehicle";

export type CancellationPolicyKey =
  | "flexible"
  | "moderate"
  | "strict"
  | "custom";

export type DocStatus = "done" | "pending" | "optional" | "expired" | "expiring";

export type ExpiryBadge = "good" | "warn" | "expired";

// ── Step 1 — Driver Type & ID ──────────────────────────────────────────────
export type TDStep1Values = {
  driverType: DriverType;
  experience: string;
  languages: string[];
};

// ── Step 2 — Personal & Contact Details ───────────────────────────────────
export type TDStep2Values = {
  profilePhotoUri: string | null;
  legalName: string;
  displayNameFormat: string; // "First name + initial" | "Full name" | "Custom"
  bio: string;
  countryCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  emergencyContact: string;
  city: string;
  pinCode: string;
  preferredPickupArea: string;
  gender: string;
};

// ── Step 3 — Vehicle Details & Photos ─────────────────────────────────────
export type TDStep3Values = {
  vehicleCategory: VehicleCategory;
  registrationNumber: string;
  make: string;
  model: string;
  year: string;
  colour: string;
  fuelType: string;
  seatingCapacity: string;
  chassisNumber: string;
  engineNumber: string;
  amenities: string[];
  vehiclePhotos: { uri: string; label: string; isCover?: boolean }[];
};

// ── Step 4 — Vehicle Documents ─────────────────────────────────────────────
export type VehicleDoc = {
  key: string;
  status: DocStatus;
  expiryDate?: string;
};

export type TDStep4Values = {
  vehicleDocs: Record<string, VehicleDoc>;
};

// ── Step 5 — Driver Documents ──────────────────────────────────────────────
export type TDStep5Values = {
  driverDocs: Record<string, DocStatus>;
};

// ── Step 6 — Service Area & Coverage ──────────────────────────────────────
export type TDStep6Values = {
  primaryCity: string;
  airportServing: string;
  coverageRadius: string; // "25 km" | "50 km" | "100 km" | "State-wide"
  tripTypes: string[];
  outstationDestinations: string[];
  allIndiaTouristPermit: boolean;
  pickupFromOtherCities: boolean;
  returnTrips: boolean;
};

// ── Step 7 — Fares & Pricing ───────────────────────────────────────────────
export type TDStep7Values = {
  baseFare: string;
  perKmRate: string;
  waitingCharge: string;
  nightSurcharge: string;
  outstationOneWayRate: string;
  outstationRoundRate: string;
  fullDayHireRate: string;
  driverAllowance: string;
  airportFares: Record<string, string>;
  fareInclusions: string[];
  advancePercent: string;
  paymentModes: string[];
  upiId: string;
  festivalSurcharge: boolean;
  acChargesSeparate: boolean;
  gstNumber: string;
};

// ── Step 8 — Availability & Schedule ──────────────────────────────────────
export type DayAvailability = {
  day: string;
  available: boolean;
  startTime: string;
  endTime: string;
};

export type TDStep8Values = {
  weeklyAvailability: DayAvailability[];
  advanceBookingOnly: boolean;
  instantBookings: boolean;
  manualApproval: boolean;
  available24Hours: boolean;
  minAdvanceHours: string;
  blockedDates: { label: string; range: string }[];
  maxConcurrentBookings: string;
};

// ── Step 9 — Policies & Safety ─────────────────────────────────────────────
export type TDStep9Values = {
  cancellationPolicy: CancellationPolicyKey;
  fullRefundOnDriverCancel: boolean;
  minCancelNoticeHours: string;
  shareLiveLocation: boolean;
  sosButton: boolean;
  dashcamRecording: boolean;
  femaleOnlyRides: boolean;
  noSmokingPolicy: boolean;
  petsAllowed: boolean;
  eatingDrinkingAllowed: boolean;
};

// ── Step 10 — Review & Submit ─────────────────────────────────────────────
export type TDStep10Values = {
  platformTermsAccepted: boolean;
  safetyComplianceAccepted: boolean;
  conductCodeAccepted: boolean;
  privacyPolicyAccepted: boolean;
  cancellationPolicyAccepted: boolean;
};

// ── Combined form type ─────────────────────────────────────────────────────
export type TaxiDriverFormValues = TDStep1Values &
  TDStep2Values &
  TDStep3Values &
  TDStep4Values &
  TDStep5Values &
  TDStep6Values &
  TDStep7Values &
  TDStep8Values &
  TDStep9Values &
  TDStep10Values;
