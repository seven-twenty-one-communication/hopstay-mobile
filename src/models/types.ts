export type StayCategory =
  | "ALL"
  | "BEACHFRONT"
  | "HERITAGE"
  | "HILL_RETREAT"
  | "WITH_SCOOTY"
  | "WORKATION"
  | "ESTATE"
  | "FAMILY";

export type PartnerFocus = "UNSET" | "STAYS" | "RIDES" | "BOTH";
export type PartnerTab = "STAYS" | "RIDES" | "EXPLORE" | "BOOKINGS" | "MESSAGES";
export type TravellerTab = "explore" | "askme" | "wishlist" | "trips" | "messages" | "profile";

export type ListingStatus = "LIVE" | "PENDING_REVIEW" | "PAUSED";
export type StayBookingStatus = "CONFIRMED" | "AWAITING_PAYMENT" | "COMPLETED" | "CANCELLED";
export type RideBookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type VehicleType = "SCOOTER" | "BIKE" | "CAR";
export type GuideType = "SPOT" | "DINING" | "EXPERIENCE";
export type PaymentMethod = "UPI" | "CARD" | "NETBANKING";
export type KycDocType = "AADHAAR" | "PASSPORT" | "VOTER_ID";
export type DlClass = "MCWG" | "LMV" | "BOTH";

export interface RoleRequest {
  id: string;
  role: "HOST" | "VEHICLE_PROVIDER";
  status: string;
  createdAt: string;
}

export interface UserNotificationPrefs {
  bookingUpdates: boolean;
  messages: boolean;
  promotions: boolean;
}

export interface UserPrivacyPrefs {
  showPublicReviews: boolean;
  shareTripCityOnly: boolean;
  marketingEmails: boolean;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  phone: string;
  email: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  roles: string[];
  roleRequests: RoleRequest[];
  avatarUrl?: string;
  bio?: string;
  homeCity?: string;
  emergencyContact?: string;
  joinedAt?: string;
  notificationPrefs?: UserNotificationPrefs;
  privacyPrefs?: UserPrivacyPrefs;
  kycStatus?: "NONE" | "VERIFIED_MASKED";
  kycDocType?: KycDocType;
  kycMaskedRef?: string;
  dlVerified?: boolean;
  dlMaskedRef?: string;
  dlClass?: DlClass;
}

export interface BookingRecord {
  id: string;
  bookingRef: string;
  propertyId: string;
  propertyTitle: string;
  locationLabel: string;
  imageUrl: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guestsCount: number;
  baseAmountPaise: number;
  cleaningFeePaise: number;
  serviceFeePaise: number;
  discountPaise?: number;
  promoCode?: string | null;
  gstPaise: number;
  gstRatePercent: 12 | 18;
  totalAmountPaise: number;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  refundAmountPaise?: number;
  reviewId?: string | null;
  digilockerStatus: "SKIPPED" | "VERIFIED_MASKED";
  digilockerMaskedRef: string | null;
  status: StayBookingStatus;
  createdAt: string;
}

export interface VehicleEnquiryRecord {
  id: string;
  bookingRef: string;
  listingId: string;
  vehicleTitle: string;
  vehicleType: VehicleType;
  registrationPlate: string;
  commercialPlate: boolean;
  pickupHubLabel: string;
  pickupDate: string;
  returnDate: string;
  daysCount: number;
  dailyRatePaise: number;
  discountPaise?: number;
  promoCode?: string | null;
  totalAmountPaise: number;
  securityDepositPaise: number;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  refundAmountPaise?: number;
  reviewId?: string | null;
  digilockerStatus?: "SKIPPED" | "VERIFIED_MASKED";
  digilockerMaskedRef?: string | null;
  dlVerified?: boolean;
  dlMaskedRef?: string | null;
  handoverOtp: string;
  imageUrl: string;
  linkedStayId: string | null;
  linkedStayTitle: string | null;
  note: string;
  status: RideBookingStatus;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  targetType: "STAY" | "RIDE";
  targetId: string;
  bookingId: string;
  rating: number;
  comment: string;
  authorName: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  subjectTitle: string;
  sender: "TRAVELLER" | "PARTNER";
  text: string;
  createdAt: string;
}

export interface HostListingRecord {
  id: string;
  title: string;
  propertyType: string;
  cityName: string;
  stateName: string;
  description: string;
  nightlyPricePaise: number;
  cleaningFeePaise: number;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  amenities: string[];
  categories: StayCategory[];
  photoUris: string[];
  status: ListingStatus;
  createdAt: string;
}

export interface PartnerVehicleRecord {
  id: string;
  title: string;
  vehicleType: VehicleType;
  cityName: string;
  registrationPlate: string;
  commercialPlate: boolean;
  pickupHubLabel: string;
  dailyRatePaise: number;
  securityDepositPaise: number;
  helmetsIncluded: number;
  photoUris: string[];
  linkedStayId: string | null;
  status: ListingStatus;
  createdAt: string;
}

export interface PartnerGuideRecord {
  id: string;
  title: string;
  guideType: GuideType;
  cityName: string;
  description: string;
  categoryLabel: string;
  priceRupees: number;
  photoUris: string[];
  linkedStayId: string | null;
  status: ListingStatus;
  createdAt: string;
}

export interface PersistedAppData {
  profile: UserProfile | null;
  wishlistIds: string[];
  bookings: BookingRecord[];
  vehicleEnquiries: VehicleEnquiryRecord[];
  hostListings: HostListingRecord[];
  partnerFocus: PartnerFocus;
  partnerVehicles: PartnerVehicleRecord[];
  partnerGuides: PartnerGuideRecord[];
  reviews: ReviewRecord[];
  messages: ChatMessage[];
  blockedDatesByStay: Record<string, string[]>;
  recentlyViewedIds?: string[];
}

/* Unified Traveller Catalog Models (merge curated + partner LIVE) */
export interface DestinationItem {
  id: string;
  slug: string;
  name: string;
  cityName: string;
  stateName: string;
  tagline: string;
  bestSeason: string;
  startingPricePaise: number;
  imageUrl: string;
}

export interface StayItem {
  id: string;
  slug: string;
  title: string;
  propertyType: string;
  cityName: string;
  stateName: string;
  locationLabel: string;
  description: string;
  basePricePaise: number;
  cleaningFeePaise: number;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  ratingAvg: number;
  reviewCount: number;
  trustBadge: string;
  categories: StayCategory[];
  amenities: string[];
  houseRules: string[];
  cancellationPolicy: string;
  photos: string[];
  hasHostRide: boolean;
  isPartnerLive: boolean;
}

export interface VehicleItem {
  id: string;
  title: string;
  vehicleType: VehicleType;
  cityName: string;
  registrationPlate: string;
  commercialPlate: boolean;
  pickupHubLabel: string;
  dailyRatePaise: number;
  securityDepositPaise: number;
  helmetsIncluded: number;
  photos: string[];
  linkedStayId: string | null;
  linkedStayTitle: string | null;
  isPartnerLive: boolean;
}

export interface GuideItem {
  id: string;
  title: string;
  guideType: GuideType;
  cityName: string;
  categoryLabel: string;
  description: string;
  pricePaise: number;
  photoUrl: string;
  linkedStayId: string | null;
  isPartnerLive: boolean;
}

export interface AskMeCard {
  id: string;
  cardType: "STAY" | "RIDE" | "ATTRACTION";
  title: string;
  subtitle: string;
  pricePaise: number | null;
  imageUrl: string;
  targetId: string;
  cityName: string;
}

export interface AskMeMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  cards?: AskMeCard[];
  followUps?: string[];
}

export type AppRoute =
  | { screen: "Root" }
  | { screen: "Destination"; slug: string }
  | { screen: "StayDetail"; stayId: string; checkIn?: string; checkOut?: string; guests?: number }
  | { screen: "RideBooking"; vehicleId?: string; initialType?: "TWO_WHEELER" | "CAR"; pickupDate?: string; returnDate?: string }
  | { screen: "Checkout"; stayId: string; checkIn?: string; checkOut?: string; guests?: number }
  | { screen: "Messages" };

export interface SearchFilters {
  query: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}
