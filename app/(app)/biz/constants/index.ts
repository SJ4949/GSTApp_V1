import type { IconName } from "@/components/ui/Icon";
import type {
  CancellationPolicyKey,
  HostelCategory,
  OwnershipKey,
  PhotoTab,
  PropertyType,
} from "../types";

export const PROPERTY_TYPES: {
  emoji: string;
  /** Phosphor icon name — replaces the emoji in the UI */
  icon: IconName;
  label: PropertyType;
  desc: string;
}[] = [
  {
    emoji: "hotel",
    icon: "hotel",
    label: "Hotel",
    desc: "Full-service rooms, front desk & amenities",
  },
  {
    emoji: "homestay",
    icon: "homestay",
    label: "Homestay",
    desc: "Private home, room or shared space",
  },
  {
    emoji: "resort",
    icon: "resort",
    label: "Resort / Villa",
    desc: "Leisure property with private amenities",
  },
  {
    emoji: "boutique",
    icon: "boutique",
    label: "Boutique / B&B",
    desc: "Small, independently run property",
  },
  {
    emoji: "camp",
    icon: "camp",
    label: "Glamping / Camp",
    desc: "Tents, pods & offbeat stays",
  },
  {
    emoji: "🛏️",
    icon: "dorm",
    label: "Hostel",
    desc: "Dorms, shared rooms & social stays",
  },
];

export const HOSTEL_CATEGORIES: {
  emoji: string;
  /** Phosphor icon name — replaces the emoji in the UI */
  icon: IconName;
  label: HostelCategory;
  desc: string;
}[] = [
  {
    emoji: "🏕️",
    icon: "tent",
    label: "Budget Backpacker",
    desc: "Low-cost dorms, basic amenities, typically under ₹500/bed/night",
  },
  {
    emoji: "cityview",
    icon: "hotel",
    label: "Mid-range Hostel",
    desc: "Comfortable dorms & private rooms with better amenities",
  },
  {
    emoji: "sparkle",
    icon: "sparkle",
    label: "Boutique Hostel",
    desc: "Design-forward, unique interiors & curated experience",
  },
  {
    emoji: "events",
    icon: "party",
    label: "Party Hostel",
    desc: "Social events, bar onsite & vibrant nightlife crowd",
  },
  {
    emoji: "coworking",
    icon: "laptop",
    label: "Digital Nomad Hub",
    desc: "Fast WiFi, co-working space & long-stay friendly",
  },
  {
    emoji: "garden",
    icon: "eco",
    label: "Eco Hostel",
    desc: "Sustainable practices, eco-friendly materials & green stays",
  },
];

export const ALL_AMENITIES = [
  { emoji: "wifi", label: "Free WiFi" },
  { emoji: "parking", label: "Parking" },
  { emoji: "pool", label: "Pool" },
  { emoji: "restaurant", label: "Restaurant" },
  { emoji: "bar", label: "Bar / Lounge" },
  { emoji: "shower", label: "Spa" },
  { emoji: "transfer", label: "Airport Transfer" },
  { emoji: "kids", label: "Kids' Play Area" },
  { emoji: "games", label: "Games Room" },
  { emoji: "security", label: "24hr Security" },
  { emoji: "gym", label: "Gym" },
  { emoji: "garden", label: "Garden" },
  { emoji: "ac", label: "AC Rooms" },
  { emoji: "laundry", label: "Laundry" },
];

export const HOSTEL_AMENITIES = [
  { emoji: "security", label: "Lockers (padlock)" },
  { emoji: "lounge", label: "Common Lounge" },
  { emoji: "restaurant", label: "Shared Kitchen" },
  { emoji: "coworking", label: "Co-working Area" },
  { emoji: "luggage", label: "Luggage Storage" },
  { emoji: "file", label: "Reading Light/Bunk" },
  { emoji: "bolt", label: "Power Outlet/Bunk" },
  { emoji: "tv", label: "Privacy Curtains" },
  { emoji: "clock24", label: "24hr Reception" },
  { emoji: "map", label: "Tour Desk" },
  { emoji: "events", label: "Events Calendar" },
  { emoji: "bar", label: "Bar / Café" },
  { emoji: "fire", label: "BBQ / Outdoor Area" },
];

export const ECO_CERTIFICATIONS = [
  { emoji: "ecoLabel", label: "Green Key" },
  { emoji: "ecoLabel", label: "EarthCheck" },
  { emoji: "garden", label: "Travelife" },
  { emoji: "certificate", label: "ISO 14001" },
  { emoji: "recycle", label: "Self-declared" },
];

export const ACCESSIBILITY_FEATURES = [
  { emoji: "accessible", label: "Accessible entrance" },
  { emoji: "shower", label: "Accessible bathroom" },
  { emoji: "lift", label: "Lift / Elevator" },
  { emoji: "tv", label: "Visual fire alarm" },
  { emoji: "hearing", label: "Hearing loop" },
];

export const LANGUAGES_SPOKEN = [
  { emoji: "🇬🇧", label: "English" },
  { emoji: "🇮🇳", label: "Hindi" },
  { emoji: "🇮🇳", label: "Tamil" },
  { emoji: "🇮🇳", label: "Bengali" },
  { emoji: "🇩🇪", label: "German" },
  { emoji: "🇫🇷", label: "French" },
  { emoji: "🇯🇵", label: "Japanese" },
  { emoji: "🇪🇸", label: "Spanish" },
  { emoji: "🇦🇪", label: "Arabic" },
];

export const RESPONSE_TIMES = [
  { label: "Within 1 hour", icon: "bolt", badge: "🌟 Top rated" },
  { label: "Within 4 hours", icon: "clock", badge: "" },
  { label: "Within 24 hours", icon: "calendar", badge: "" },
  { label: "Within 2 days", icon: "calendar", badge: "" },
];

export const PAYOUT_SCHEDULES = [
  {
    key: "after_checkout" as const,
    icon: "done",
    label: "After guest check-out",
    note: "Standard",
  },
  {
    key: "weekly" as const,
    icon: "calendar",
    label: "Weekly batch",
    note: "Standard / Premium",
  },
  {
    key: "monthly" as const,
    icon: "calendar",
    label: "Monthly batch",
    note: "Premium only",
  },
];

export const ROOM_CATEGORIES = [
  "Standard Room",
  "Deluxe Room",
  "Suite",
  "Superior Room",
  "Premium Room",
  "Executive Room",
  "Family Room",
  "Studio",
];

export const HOSTEL_BED_TYPES = [
  "🛏 Bunk 2-tier",
  "🪜 Bunk 3-tier",
  "⬇️ Lower bunk",
  "⬆️ Upper bunk",
  "🛏️ Floor bed",
  "🛸 Capsule",
];

export const DORM_AGE_RESTRICTIONS = [
  "No restriction",
  "18+ only",
  "18–35 only",
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const DESIGNATIONS = [
  "General Manager",
  "Owner",
  "Front Desk Manager",
  "Operations Manager",
  "Revenue Manager",
  "Sales Manager",
];

export const COUNTRY_CODES = [
  { flag: "🇮🇳", code: "+91", country: "India" },
  { flag: "🇺🇸", code: "+1", country: "USA" },
  { flag: "🇬🇧", code: "+44", country: "UK" },
  { flag: "🇦🇪", code: "+971", country: "UAE" },
  { flag: "🇸🇬", code: "+65", country: "Singapore" },
];

export const PHOTO_TABS: { key: PhotoTab; emoji: string }[] = [
  { key: "Exterior", emoji: "certificate" },
  { key: "Interior", emoji: "lounge" },
  { key: "Rooms", emoji: "🛏️" },
  { key: "Other", emoji: "camera" },
];

export const PHOTO_HOSTEL_TABS: { key: PhotoTab; emoji: string }[] = [
  { key: "Exterior", emoji: "certificate" },
  { key: "Dorm", emoji: "🛏️" },
  { key: "Lounge", emoji: "lounge" },
  { key: "Kitchen", emoji: "restaurant" },
  { key: "Bathrooms", emoji: "shower" },
  { key: "Lockers", emoji: "security" },
];

export const TAB_LABELS: Record<PhotoTab, string[]> = {
  Exterior: ["Exterior", "Facade", "Entrance", "Garden", "Pool Area"],
  Interior: ["Lobby", "Dining", "Lounge", "Corridor", "Reception"],
  Rooms: ["Deluxe Room", "Suite", "Standard Room", "Bathroom", "Balcony"],
  Other: ["Amenity", "View", "Activity", "Event Space", "Other"],
  Dorm: ["Dorm", "Bunk", "Beds", "Dorm View"],
  Lounge: ["Common Lounge", "Social Area", "Seating"],
  Kitchen: ["Shared Kitchen", "Cooking Area"],
  Bathrooms: ["Bathroom", "Shower", "Restroom"],
  Lockers: ["Lockers", "Storage"],
};

export const BED_TYPES = [
  "King Bed",
  "Queen Bed",
  "Twin Beds",
  "Double Bed",
  "Single Bed",
  "Bunk Bed",
  "Sofa Bed",
];

export const NO_OF_BEDS = ["1", "2", "3", "4", "5+"];

export const MAX_OCCUPANCY = [
  "1 Adult",
  "2 Adults",
  "2 Adults + 1 Child",
  "3 Adults",
  "4 Adults",
  "4 Adults + 2 Children",
];

export const EXTRA_BED_OPTIONS = [
  "No",
  "Yes (+₹500)",
  "Yes (+₹800)",
  "Yes (+₹1000)",
  "Yes (+₹1500)",
];

export const ROOM_VIEWS = [
  { emoji: "water", label: "Sea View" },
  { emoji: "garden", label: "Garden View" },
  { emoji: "cityview", label: "City View" },
  { emoji: "pool", label: "Pool View" },
  { emoji: "🏔️", label: "Mountain View" },
  { emoji: "🚫", label: "No View" },
];

export const SIZE_UNITS = ["sqm", "sqft"];

export const ROOM_AMENITIES = [
  { emoji: "ac", label: "AC" },
  { emoji: "tv", label: "Smart TV" },
  { emoji: "🫖", label: "Kettle" },
  { emoji: "bathtub", label: "Bathtub" },
  { emoji: "shower", label: "Rain Shower" },
  { emoji: "firstaid", label: "Toiletries" },
  { emoji: "wifi", label: "WiFi" },
  { emoji: "balcony", label: "Balcony" },
  { emoji: "security", label: "Safe" },
  { emoji: "bar", label: "Minibar" },
  { emoji: "jacket", label: "Wardrobe" },
  { emoji: "agency", label: "Work Desk" },
  { emoji: "coffee", label: "Coffee Maker" },
  { emoji: "housekeeping", label: "Daily Housekeeping" },
];

export const TOTAL_ROOMS_OPTIONS = [
  "1 room",
  "2 rooms",
  "3 rooms",
  "4 rooms",
  "5 rooms",
  "6 rooms",
  "7 rooms",
  "8 rooms",
  "10 rooms",
  "12 rooms",
  "15 rooms",
  "20 rooms",
  "25 rooms",
  "30 rooms",
  "50+ rooms",
];

export const MIN_STAY_OPTIONS = [
  "1 night",
  "2 nights",
  "3 nights",
  "5 nights",
  "7 nights",
  "14 nights",
];

export const MAX_STAY_OPTIONS = [
  "7 nights",
  "14 nights",
  "21 nights",
  "30 nights",
  "60 nights",
  "90 nights",
  "No limit",
];

export const CHECKIN_TIMES = [
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
];

export const CHECKOUT_TIMES = ["10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM"];

export const CANCELLATION_POLICIES: {
  key: CancellationPolicyKey;
  label: string;
  badge: string;
  badgeColor: string;
  badgeTextColor: string;
  desc: string;
}[] = [
  {
    key: "flexible",
    label: "Flexible",
    badge: "Most bookings",
    badgeColor: "#ecfdf5",
    badgeTextColor: "#059669",
    desc: "Full refund if cancelled 24hrs before check-in. No refund for no-show.",
  },
  {
    key: "moderate",
    label: "Moderate",
    badge: "Balanced",
    badgeColor: "#fef3c7",
    badgeTextColor: "#d97706",
    desc: "Full refund if cancelled 5 days before. 50% refund within 5 days.",
  },
  {
    key: "strict",
    label: "Strict",
    badge: "Low refunds",
    badgeColor: "#fff1f2",
    badgeTextColor: "#e11d48",
    desc: "50% refund if cancelled 7+ days before. No refund within 7 days.",
  },
  {
    key: "nonrefundable",
    label: "Non-refundable",
    badge: "No refund",
    badgeColor: "#fef2f2",
    badgeTextColor: "#dc2626",
    desc: "Lowest price shown. Zero refund on cancellation.",
  },
  {
    key: "custom",
    label: "Custom policy",
    badge: "Define own",
    badgeColor: "#eff6ff",
    badgeTextColor: "#2563eb",
    desc: "Set your own refund window, percentage & conditions.",
  },
];

export const NO_SHOW_OPTIONS = [
  "No charge",
  "1 night charge",
  "50% of booking",
  "Full booking charge",
];

export const BOOKING_RULES = [
  {
    key: "couples",
    emoji: "couple",
    label: "Couples welcome",
    desc: "Unmarried couples may check in",
    default: true,
  },
  {
    key: "pets",
    emoji: "pets",
    label: "Pets allowed",
    desc: "Guests may bring pets",
    default: false,
  },
  {
    key: "minors",
    emoji: "child",
    label: "Below 18 years allowed",
    desc: "Minors can stay if accompanied by adult",
    default: true,
  },
  {
    key: "local",
    emoji: "balcony",
    label: "Local guests (same city)",
    desc: "Accept guests from the same city/district",
    default: false,
  },
  {
    key: "smoking",
    emoji: "smoking",
    label: "Smoking allowed",
    desc: "In designated areas only",
    default: false,
  },
  {
    key: "international",
    emoji: "ecoLabel",
    label: "International guests",
    desc: "Tourists with foreign passports welcome",
    default: true,
  },
];

export const MIN_AGE_OPTIONS = [
  "No minimum",
  "16 years",
  "18 years",
  "21 years",
  "25 years",
];

export const ID_PROOFS = [
  { emoji: "accessible", label: "Passport" },
  { emoji: "idcard", label: "Aadhaar Card" },
  { emoji: "parking", label: "Driving Licence" },
  { emoji: "receipt", label: "Voter ID" },
  { emoji: "🏢", label: "PAN Card" },
  { emoji: "ecoLabel", label: "OCI Card" },
];

export const OWNERSHIP_OPTIONS = [
  { key: "owner" as OwnershipKey, label: "Individual Owner" },
  { key: "manager" as OwnershipKey, label: "Company / Chain" },
  { key: "corporate" as OwnershipKey, label: "Partnership" },
];

export const LEGAL_DOCUMENTS = [
  {
    key: "govt_id",
    emoji: "idcard",
    label: "Government ID proof",
    desc: "Aadhaar / Passport / Driving Licence",
    required: true,
  },
  {
    key: "tourism_license",
    emoji: "hotel",
    label: "Hotel / Tourism License",
    desc: "State tourism authority certificate",
    required: true,
  },
  {
    key: "ownership_proof",
    emoji: "file",
    label: "Property ownership proof",
    desc: "Sale deed / lease agreement",
    required: true,
  },
];

export const PAYMENT_METHODS = [
  { key: "bank", emoji: "bank", label: "Bank Transfer (NEFT/IMPS)" },
  { key: "upi", emoji: "mobile", label: "UPI" },
];

export const HOSTEL_CURFEW_OPTIONS = [
  "No curfew",
  "11:00 PM",
  "12:00 AM",
  "1:00 AM",
];
export const HOSTEL_ACCESS_OPTIONS = [
  "Keypad code",
  "Key card",
  "Security guard",
  "24hr reception",
];
export const HOSTEL_QUIET_HOURS = [
  "10 PM – 7 AM",
  "11 PM – 7 AM",
  "12 AM – 7 AM",
  "No quiet hours",
];
export const HOSTEL_KITCHEN_HOURS = [
  "6 AM – 12 AM",
  "7 AM – 11 PM",
  "24 hours",
  "Closed",
];
export const HOSTEL_VISITOR_POLICY = [
  "Not allowed",
  "Common areas only",
  "Allowed (with registration)",
];
export const HOSTEL_LOCKER_POLICY = [
  "Free (own padlock)",
  "Free (padlock provided)",
  "Paid (₹50/day)",
];
export const HOSTEL_LUGGAGE_STORAGE = [
  "Free post-checkout",
  "Paid (₹100/day)",
  "Not available",
];
export const HOSTEL_CHECKIN_FLEX = [
  "No flexibility",
  "Early check-in (for fee)",
  "Early check-in (free)",
  "24hr check-in",
];
export const HOSTEL_SMOKING_POLICY = [
  "🚭 No smoking indoors",
  "🚬 Designated area",
  "🚫 No smoking at all",
];
export const HOSTEL_ALCOHOL_POLICY = [
  "🍺 Permitted (BYO)",
  "🚫 Not permitted",
  "🍸 Bar on-site only",
];
