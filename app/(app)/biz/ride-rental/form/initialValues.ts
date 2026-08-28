import { makeListingId } from "../../constants/listingId";
import type { RideRentalFormValues } from "../types";

export const initialRideRentalValues: RideRentalFormValues = {
  // Step 1
  ownerType: "individual",
  fleetSize: "1",
  vehicleTypes: [],
  yearsExperience: "",
  ownerId: makeListingId("RNT"),

  // Step 2
  profilePhoto: "",
  legalName: "",
  brandName: "",
  tagline: "",
  about: "",
  mobile: "",
  whatsapp: "",
  email: "",
  helpline: "",
  address: "",
  city: "",
  pin: "",
  gpsLat: "",
  gpsLng: "",
  website: "",
  instagram: "",
  facebook: "",
  opensAt: "7:00 AM",
  closesAt: "9:00 PM",
  openAllWeek: true,
  airportPickup: true,
  hotelDelivery: false,

  // Step 3
  state: "",
  districts: [],
  doorstepDelivery: true,
  deliveryCharge: "",
  airportPickupArea: true,
  railwayPickup: false,
  allowInterstate: false,
  gpsZoneEnforcement: true,
  zoneExitPenalty: "",
  pickupHubs: [],

  // Step 4
  fleet: [],
  selectedCategory: "car",

  // Step 5
  vehicleDetails: {},

  // Step 6
  vehicleDocs: {},

  // Step 7
  ownerDocs: [
    { name: "Government Photo ID", status: "pending" },
    { name: "Selfie with Government ID", status: "pending" },
    { name: "Address Proof", status: "pending" },
    { name: "PAN Card", status: "pending" },
    { name: "Cancelled Cheque / Bank Proof", status: "pending" },
    { name: "Business Registration Certificate", status: "pending" },
    { name: "GST Certificate", status: "pending" },
    { name: "Tourism / Rental Operator Licence", status: "pending" },
  ],

  // Step 8
  hourlyRate: "",
  halfDayRate: "",
  fullDayRate: "",
  weeklyRate: "",
  includedKmPerDay: "150",
  extraKmCharge: "3",
  unlimitedKmRate: "",
  zoneExitFee: "",
  fuelPolicy: "full_to_full",
  securityDeposit: "",
  depositMethods: ["card", "cash"],
  minAge: "18",
  licenceRequired: "Valid DL",
  internationalLicence: true,
  minExperience: "6 months",
  noSmoking: true,
  petsAllowed: false,
  nightDriving: true,
  offRoad: false,
  advancePercent: "25",
  paymentMethods: ["upi", "cash", "bank"],
  upiId: "",
  gstNumber: "",

  // Step 9
  blockedDates: [],
  minDuration: "4 hours",
  maxDuration: "30 days",
  minAdvanceNotice: "2 hours",
  maxAdvanceWindow: "90 days",
  manualApproval: true,
  instantBooking: false,
  sameDayBooking: true,

  // Step 10
  cancellationPolicy: "flexible",
  earlyReturnRefund: true,
  earlyReturnMinDays: "1 day",
  lateReturnFeePerHour: "80",
  autoExtend: true,
  ownerCancelFullRefund: true,

  // Step 11
  agreedTerms: false,
  agreedSafety: false,
  agreedPrivacy: false,
  agreedCancellation: false,
  agreedLiability: false,
};
