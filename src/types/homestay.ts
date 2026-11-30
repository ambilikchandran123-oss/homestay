export type RoomCategoryId = "non-ac" | "ac";

export type AvailabilityStatus =
  | "Available for Enquiry"
  | "Limited Availability"
  | "Unavailable";

export type SeasonalRuleType =
  | "peak"
  | "weekend"
  | "festival"
  | "holiday"
  | "special-date";

export interface SeasonalRateRule {
  id: string;
  label: string;
  type: SeasonalRuleType;
  enabled: boolean;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  daysOfWeek?: number[]; // 0 = Sun ... 6 = Sat
  adjustmentMode: "fixed-rate" | "extra-per-night";
  nonAcAmount: number;
  acAmount: number;
}

export interface SpecialChargeRule {
  id: string;
  label: string;
  condition: "extra-guest" | "special-requirement" | "custom";
  enabled: boolean;
  thresholdGuests?: number;
  chargeType: "per-night" | "flat";
  amount: number;
  note?: string;
}

export interface RoomCategory {
  id: RoomCategoryId;
  name: string;
  badge: "Non-AC" | "AC";
  enabled: boolean;
  availabilityStatus: AvailabilityStatus;
  startingPrice: number;
  unitLabel: string;
  shortDescription: string;
  features: string[];
  ctaLabel: string;
  primaryImageId: string;
  imageIds: string[];
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  subtitle: string;
  caption: string;
  alt: string;
  src: string;
  width: number;
  height: number;
  category: "room" | "property" | "nature";
  roomTag?: string;
  recommendedCategory?: RoomCategoryId;
  visible: boolean;
}

export interface BusinessInfo {
  name: string;
  displayName: string;
  locationLabel: string;
  locationDescription: string;
  primaryPhone: string;
  alternatePhone: string;
  whatsappNumber: string;
  email: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  currencySymbol: string;
}

export interface PropertyInventory {
  totalRooms: number;
  outhouses: number;
  summaryText: string;
}

export interface HomestayConfig {
  version: number;
  updatedAt: string;
  business: BusinessInfo;
  propertyInventory: PropertyInventory;
  disclaimers: {
    pricingDisclaimer: string;
    confirmationNote: string;
  };
  roomCategories: RoomCategory[];
  seasonalRates: SeasonalRateRule[];
  specialCharges: SpecialChargeRule[];
  media: GalleryMediaItem[];
}

export interface BookingEnquiryInput {
  roomCategoryId: RoomCategoryId;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  phone: string;
  email?: string;
  message?: string;
}
