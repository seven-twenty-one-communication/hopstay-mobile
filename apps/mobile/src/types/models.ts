import { ImageSourcePropType } from 'react-native';

export type ImageRef = ImageSourcePropType | string;

export type StayCategory =
  | 'ALL'
  | 'BEACHFRONT'
  | 'HERITAGE'
  | 'HILL_RETREAT'
  | 'WITH_SCOOTY'
  | 'WORKATION'
  | 'ESTATES'
  | 'FAMILY';

export type ExploreMode = 'STAYS' | 'SCOOTIES' | 'CARS';
export type VehicleType = 'SCOOTER' | 'BIKE' | 'CAR';
export type GuideType = 'SPOT' | 'DINING' | 'EXPERIENCE';
export type PartnerFocus = 'UNSET' | 'STAYS' | 'RIDES' | 'BOTH';
export type ListingStatus = 'PENDING_REVIEW' | 'LIVE' | 'PAUSED';
export type BookingStatus =
  | 'CONFIRMED'
  | 'AWAITING_PAYMENT'
  | 'COMPLETED'
  | 'CANCELLED';
export type EnquiryStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export type TravellerTab = 'EXPLORE' | 'ASK_ME' | 'WISHLIST' | 'TRIPS' | 'MESSAGES' | 'PROFILE';
export type PartnerTab = 'STAYS' | 'RIDES' | 'EXPLORE' | 'BOOKINGS' | 'MESSAGES';
export type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING';
export type KycDocType = 'AADHAAR' | 'PASSPORT' | 'VOTER_ID';
export type DlClass = 'MCWG' | 'LMV' | 'BOTH';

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
  id: string;
  phone: string;
  displayName: string;
  email?: string;
  isGuest: boolean;
  verifiedAt: string;
  avatarUrl?: string;
  bio?: string;
  homeCity?: string;
  emergencyContact?: string;
  joinedAt?: string;
  notificationPrefs?: UserNotificationPrefs;
  privacyPrefs?: UserPrivacyPrefs;
  kycStatus: 'NONE' | 'PENDING' | 'VERIFIED_MASKED';
  kycDocType?: KycDocType;
  kycMaskedRef?: string;
  dlVerified?: boolean;
  dlMaskedRef?: string;
  dlClass?: DlClass;
}

export interface BookingRecord {
  id: string;
  bookingRef: string;
  stayId: string;
  stayTitle: string;
  cityName: string;
  imageRef: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  baseAmountPaise: number;
  cleaningFeePaise: number;
  serviceFeePaise: number;
  gstPaise: number;
  gstSlabPercent?: 12 | 18;
  totalAmountPaise: number;
  promoCode?: string | null;
  discountPaise?: number;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  refundAmountPaise?: number;
  reviewId?: string;
  status: BookingStatus;
  createdAt: string;
  kycVerified?: boolean;
  kycMaskedRef?: string;
}

export interface VehicleEnquiryRecord {
  id: string;
  bookingRef: string;
  vehicleId: string;
  vehicleTitle: string;
  vehicleType: VehicleType;
  cityName: string;
  registrationPlate: string;
  commercialPlate: boolean;
  pickupHubLabel: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  dailyRatePaise: number;
  totalAmountPaise: number;
  securityDepositPaise: number;
  promoCode?: string | null;
  discountPaise?: number;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  refundAmountPaise?: number;
  dlMaskedRef?: string;
  reviewId?: string;
  imageUrl: string;
  linkedStayId?: string | null;
  linkedStayTitle?: string;
  handoverOtp: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface ReviewRecord {
  id: string;
  targetType: 'STAY' | 'RIDE';
  targetId: string;
  bookingId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  subjectTitle: string;
  sender: 'TRAVELLER' | 'PARTNER';
  text: string;
  createdAt: string;
}

export interface HostListingRecord {
  id: string;
  title: string;
  propertyType: string;
  cityName: string;
  nightlyPricePaise: number;
  bedrooms: number;
  maxGuests: number;
  amenities: string[];
  photoUris: string[];
  status: ListingStatus;
  category?: StayCategory;
  description?: string;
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
  version: number;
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

export interface DestinationCatalog {
  id: string;
  cityName: string;
  stateName: string;
  tagline: string;
  bestSeason: string;
  startingNightlyPaise: number;
  imageKey: string;
  heroImage: ImageSourcePropType;
}

export interface StayCatalogItem {
  id: string;
  title: string;
  propertyType: string;
  cityName: string;
  locality: string;
  rating: number;
  reviewCount: number;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  nightlyPricePaise: number;
  cleaningFeePaise: number;
  categories: StayCategory[];
  amenities: string[];
  houseRules: string[];
  cancellationPolicy: string;
  verified: boolean;
  hasHostRide: boolean;
  description: string;
  photos: ImageRef[];
  coverKey?: string;
  isPartnerLive?: boolean;
  hostName: string;
}

export interface VehicleCatalogItem {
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
  fuelPolicy: string;
  rating: number;
  linkedStayId: string | null;
  linkedStayTitle?: string;
  vendorName: string;
  photos: ImageRef[];
  coverKey?: string;
  isPartnerLive?: boolean;
}

export interface GuideCatalogItem {
  id: string;
  title: string;
  guideType: GuideType;
  cityName: string;
  categoryLabel: string;
  description: string;
  priceRupees: number;
  timingLabel: string;
  photo: ImageRef;
  coverKey?: string;
  linkedStayId: string | null;
  isPartnerLive?: boolean;
}

export interface AskMeCard {
  kind: 'STAY' | 'RIDE' | 'ATTRACTION';
  id: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  image: ImageRef;
  cityName: string;
}

export interface AskMeMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  cards?: AskMeCard[];
  followUps?: string[];
  timestamp: string;
}

export interface SearchFilterState {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export type AppRoute =
  | { name: 'TABS' }
  | { name: 'DESTINATION'; cityName: string }
  | { name: 'STAY_DETAIL'; stayId: string }
  | { name: 'RIDE_BOOKING'; stayId?: string; preselectedVehicleId?: string; initialFilter?: 'ALL' | 'TWO_WHEELER' | 'CAR' }
  | { name: 'CHECKOUT'; stayId: string }
  | { name: 'MESSAGES' };
