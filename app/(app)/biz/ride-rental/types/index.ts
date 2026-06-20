// ── Ride Rental Onboarding — Shared Type Definitions ─────────────────────

export type OwnerType = "individual" | "company" | "hotel" | "travel_agent";
export type FleetSize = "1" | "2-5" | "6-15" | "16-50" | "50+";
export type VehicleCategory = "car" | "suv" | "scooter" | "motorcycle" | "cycle" | "van";
export type FuelPolicy = "full_to_full" | "prepaid" | "owner_handles";
export type CancellationPolicy = "flexible" | "moderate" | "strict" | "custom";
export type DocStatus = "uploaded" | "pending" | "expiring" | "expired";

export interface FleetVehicle {
  id: string;
  category: VehicleCategory;
  make: string;
  model: string;
  year: string;
  colour: string;
  regNumber: string;
  fuelType: string;
  transmission: string;
  seats: number;
  engineCC: string;
  vin: string;
  odometer: string;
  conditionGrade: "excellent" | "good" | "fair";
  features: string[];
  inclusions: string[];
  listingDescription: string;
  photos: string[];
  status: "live" | "draft" | "pending";
}

export interface RideRentalFormValues {
  // Step 1
  ownerType: OwnerType;
  fleetSize: FleetSize;
  vehicleTypes: string[];
  yearsExperience: string;
  ownerId: string;

  // Step 2
  profilePhoto: string;
  legalName: string;
  brandName: string;
  tagline: string;
  about: string;
  mobile: string;
  whatsapp: string;
  email: string;
  helpline: string;
  address: string;
  city: string;
  pin: string;
  gpsLat: string;
  gpsLng: string;
  website: string;
  instagram: string;
  facebook: string;
  opensAt: string;
  closesAt: string;
  openAllWeek: boolean;
  airportPickup: boolean;
  hotelDelivery: boolean;

  // Step 3
  state: string;
  districts: string[];
  doorstepDelivery: boolean;
  deliveryCharge: string;
  airportPickupArea: boolean;
  railwayPickup: boolean;
  allowInterstate: boolean;
  gpsZoneEnforcement: boolean;
  zoneExitPenalty: string;
  pickupHubs: string[];

  // Step 4
  fleet: FleetVehicle[];
  selectedCategory: VehicleCategory;

  // Step 5 (for current vehicle being added/edited)
  vehicleDetails: Partial<FleetVehicle>;

  // Step 6 (vehicle docs — per vehicle)
  vehicleDocs: Record<string, { name: string; status: DocStatus; expiry?: string }[]>;

  // Step 7 (owner docs)
  ownerDocs: { name: string; status: DocStatus }[];

  // Step 8 (pricing — per vehicle or global)
  hourlyRate: string;
  halfDayRate: string;
  fullDayRate: string;
  weeklyRate: string;
  includedKmPerDay: string;
  extraKmCharge: string;
  unlimitedKmRate: string;
  zoneExitFee: string;
  fuelPolicy: FuelPolicy;
  securityDeposit: string;
  depositMethods: string[];
  minAge: string;
  licenceRequired: string;
  internationalLicence: boolean;
  minExperience: string;
  noSmoking: boolean;
  petsAllowed: boolean;
  nightDriving: boolean;
  offRoad: boolean;
  advancePercent: string;
  paymentMethods: string[];
  upiId: string;
  gstNumber: string;

  // Step 9
  blockedDates: string[];
  minDuration: string;
  maxDuration: string;
  minAdvanceNotice: string;
  maxAdvanceWindow: string;
  manualApproval: boolean;
  instantBooking: boolean;
  sameDayBooking: boolean;

  // Step 10
  cancellationPolicy: CancellationPolicy;
  earlyReturnRefund: boolean;
  earlyReturnMinDays: string;
  lateReturnFeePerHour: string;
  autoExtend: boolean;
  ownerCancelFullRefund: boolean;

  // Step 11
  agreedTerms: boolean;
  agreedSafety: boolean;
  agreedPrivacy: boolean;
  agreedCancellation: boolean;
  agreedLiability: boolean;
}
