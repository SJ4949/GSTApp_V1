// ── Travel Agent Onboarding — Constants ──────────────────────────────────

export const AGENT_TYPES = [
  {
    label: "Individual Consultant",
    emoji: "agency",
    desc: "Solo advisor — freelance or self-employed",
  },
  {
    label: "Registered Travel Agency",
    emoji: "company",
    desc: "IATA / TAAI / TAFI registered office",
  },
  {
    label: "Tour Operator",
    emoji: "map",
    desc: "Group tours, packages, custom itineraries",
  },
  {
    label: "Online Travel Company",
    emoji: "globe",
    desc: "Digital-first, app or website-based",
  },
  {
    label: "DMC / Destination Partner",
    emoji: "handshake",
    desc: "Destination management company",
  },
];

export const EXPERIENCE_OPTIONS = [
  "Under 1 year",
  "1 – 3 years",
  "3 – 5 years",
  "5 – 10 years",
  "10+ years",
];

export const ACCREDITATIONS = [
  "IATA",
  "TAAI",
  "TAFI",
  "ASTA",
  "PATA",
  "ADTOI",
  "Ministry of Tourism",
  "IATO",
  "HAI",
  "SKAL",
];

export const SERVICES = [
  "✈️ Flights",
  "🏨 Hotels",
  "🗺️ Tour Packages",
  "🪪 Visa Assistance",
  "🚗 Transfers & Cabs",
  "🛡️ Travel Insurance",
  "🚢 Cruises",
  "🏔️ Adventure Tours",
  "💑 Honeymoon",
  "👨‍👩‍👧 Family Holidays",
  "💼 Corporate Travel",
  "🎒 Backpacker Tours",
  "🧓 Senior Travel",
  "🌙 Pilgrimage / Umrah",
  "🎓 Student Groups",
  "🏗️ MICE Events",
];

export const REGION_GROUPS = [
  {
    flag: "🇮🇳",
    name: "India",
    subGroups: [
      {
        label: "North India",
        places: [
          "Delhi NCR",
          "Rajasthan",
          "Himachal Pradesh",
          "Uttarakhand",
          "Jammu & Kashmir",
          "Ladakh",
          "Punjab",
          "Uttar Pradesh",
        ],
      },
      {
        label: "South India",
        places: ["Kerala", "Tamil Nadu", "Karnataka", "Andhra Pradesh", "Telangana"],
      },
      {
        label: "West India",
        places: ["Goa", "Maharashtra", "Gujarat"],
      },
      {
        label: "East & North-East India",
        places: ["West Bengal", "Sikkim", "Meghalaya", "Arunachal Pradesh", "Assam"],
      },
    ],
  },
  {
    flag: "🌏",
    name: "South East Asia",
    subGroups: [
      {
        label: "Countries",
        places: ["Bali", "Thailand", "Singapore", "Vietnam", "Malaysia", "Philippines", "Cambodia"],
      },
    ],
  },
  {
    flag: "🇦🇪",
    name: "Middle East",
    subGroups: [
      {
        label: "Countries",
        places: ["Dubai", "Abu Dhabi", "Qatar", "Saudi Arabia", "Jordan", "Oman"],
      },
    ],
  },
  {
    flag: "🇪🇺",
    name: "Europe",
    subGroups: [
      {
        label: "Countries",
        places: ["France", "Italy", "Switzerland", "UK", "Spain", "Greece", "Germany", "Netherlands"],
      },
    ],
  },
  {
    flag: "🌎",
    name: "Americas",
    subGroups: [
      {
        label: "Countries",
        places: ["USA", "Canada", "Mexico", "Brazil", "Argentina", "Peru"],
      },
    ],
  },
  {
    flag: "🌍",
    name: "Africa",
    subGroups: [
      {
        label: "Countries",
        places: ["Kenya", "Tanzania", "South Africa", "Egypt", "Morocco", "Ethiopia"],
      },
    ],
  },
  {
    flag: "🇦🇺",
    name: "Australia & Pacific",
    subGroups: [
      {
        label: "Countries",
        places: ["Australia", "New Zealand", "Fiji", "Maldives", "Sri Lanka"],
      },
    ],
  },
];

export const LANGUAGES = [
  "🇮🇳 Hindi",
  "🇬🇧 English",
  "🇮🇳 Tamil",
  "🇮🇳 Telugu",
  "🇮🇳 Marathi",
  "🇮🇳 Bengali",
  "🇮🇳 Kannada",
  "🇮🇳 Malayalam",
  "🇮🇳 Gujarati",
  "🇸🇦 Arabic",
  "🇫🇷 French",
  "🇩🇪 German",
  "🇪🇸 Spanish",
  "🇮🇩 Bahasa Indonesia",
  "🇯🇵 Japanese",
  "🇨🇳 Mandarin",
  "🇷🇺 Russian",
  "🇮🇹 Italian",
  "🇧🇷 Portuguese",
  "🇰🇷 Korean",
  "🇹🇷 Turkish",
  "🇵🇱 Polish",
];

export const PACKAGE_TIERS = [
  {
    key: "Budget" as const,
    emoji: "bags",
    desc: "Economy hotels, shared transfers, no-frills",
    accentColor: "#3498DB",
  },
  {
    key: "Standard" as const,
    emoji: "reviews",
    desc: "3–4★ hotels, private transfers, most inclusions",
    accentColor: "#0D7377",
  },
  {
    key: "Luxury" as const,
    emoji: "premium",
    desc: "5★ resort, butler service, private guide",
    accentColor: "#E8A04A",
  },
  {
    key: "Family" as const,
    emoji: "👨‍👩‍👧",
    desc: "Family rooms, kids' activities, child rates",
    accentColor: "#1B7A55",
  },
  {
    key: "Honeymoon" as const,
    emoji: "couple",
    desc: "Romantic dinners, couple spa, sea-view villa",
    accentColor: "#E91E8C",
  },
  {
    key: "Group Tour" as const,
    emoji: "users",
    desc: "Fixed departures, group discounts, coach travel",
    accentColor: "#9B59B6",
  },
];

export const QUICK_INCLUSIONS = [
  "✈️ Return Flights",
  "🏨 Hotel (4★)",
  "🚗 Pvt Transfers",
  "🍳 Daily Breakfast",
  "🍽️ Lunch & Dinner",
  "🎟️ Entry Tickets",
  "🗺️ English Guide",
  "💆 Couple Spa",
  "🛡️ Insurance",
  "🍾 Welcome drink",
  "🧳 Porterage",
  "🚤 Boat trips",
];

export const GST_OPTIONS = ["Included in price", "Added at checkout", "Not applicable"];
export const ADVANCE_PERCENT_OPTIONS = ["25%", "50%", "100%", "Custom %"];

export const CANCELLATION_POLICIES = [
  {
    key: "flexible" as const,
    label: "Flexible",
    badge: "Most bookings",
    badgeColor: "green" as const,
    desc: "Full refund 7+ days before departure · 50% refund 2–6 days · No refund within 48 hrs",
  },
  {
    key: "moderate" as const,
    label: "Moderate",
    badge: "Balanced",
    badgeColor: "amber" as const,
    desc: "Full refund 15+ days · 50% refund 8–14 days · No refund within 7 days",
  },
  {
    key: "strict" as const,
    label: "Strict / Non-refundable",
    badge: null,
    badgeColor: null,
    desc: "Zero refund. Date changes allowed once with 30 days' notice.",
  },
  {
    key: "custom" as const,
    label: "Custom policy",
    badge: null,
    badgeColor: null,
    desc: "Define your own refund %, windows and conditions.",
  },
];

export const AGENT_DOCS = [
  {
    key: "govtId",
    label: "Government Photo ID",
    section: "Identity verification",
    icon: "idcard",
    mandatory: true,
    sub: "Aadhaar / Passport / Driving Licence",
  },
  {
    key: "selfieWithId",
    label: "Selfie with ID",
    section: "Identity verification",
    icon: "🤳",
    mandatory: true,
    sub: "Live selfie holding your ID — fraud prevention",
  },
  {
    key: "addressProof",
    label: "Address Proof",
    section: "Identity verification",
    icon: "balcony",
    mandatory: true,
    sub: "Utility bill / rent agreement / bank statement",
  },
  {
    key: "panCard",
    label: "PAN Card",
    section: "Financial verification",
    icon: "card",
    mandatory: true,
    sub: "Financial verification & tax compliance",
  },
  {
    key: "cancelledCheque",
    label: "Cancelled Cheque / Bank Proof",
    section: "Financial verification",
    icon: "bank",
    mandatory: true,
    sub: "Payout verification",
  },
  {
    key: "gstCertificate",
    label: "GST Certificate",
    section: "Business verification",
    icon: "gst",
    mandatory: false,
    sub: "If GST registered (mandatory for companies)",
  },
  {
    key: "businessRegistration",
    label: "Business Registration Certificate",
    section: "Business verification",
    icon: "🏢",
    mandatory: false,
    sub: "Required if registered as a company",
  },
  {
    key: "travelLicence",
    label: "Travel License / Accreditation",
    section: "Travel credentials",
    icon: "✈️",
    mandatory: false,
    sub: "IATA certificate, TAAI card, Ministry of Tourism",
  },
  {
    key: "awards",
    label: "Awards / Recognition",
    section: "Travel credentials",
    icon: "trophy",
    mandatory: false,
    sub: "Industry awards shown on your profile",
  },
];

export const LEGAL_AGREEMENTS = [
  {
    key: "platformTermsAccepted",
    label: "Platform Terms & Conditions",
    desc: "Listing guidelines & service agreement",
  },
  {
    key: "cancellationPolicyAccepted",
    label: "Cancellation policy agreement",
    desc: "I will honour the policy I have set",
  },
  {
    key: "privacyPolicyAccepted",
    label: "Data privacy policy (DPDP 2023)",
    desc: "Customer data handled per regulations",
  },
  {
    key: "liabilityDisclaimerAccepted",
    label: "Liability disclaimer",
    desc: "Platform not liable for direct transactions",
  },
];
