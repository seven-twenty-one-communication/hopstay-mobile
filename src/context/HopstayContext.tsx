import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AppRoute,
  AskMeCard,
  AskMeMessage,
  BookingRecord,
  ChatMessage,
  DestinationItem,
  DlClass,
  GuideItem,
  HostListingRecord,
  KycDocType,
  PartnerFocus,
  PartnerGuideRecord,
  PartnerTab,
  PartnerVehicleRecord,
  PaymentMethod,
  PersistedAppData,
  ReviewRecord,
  RideBookingStatus,
  SearchFilters,
  StayBookingStatus,
  StayItem,
  TravellerTab,
  UserProfile,
  VehicleEnquiryRecord,
  VehicleItem,
} from "../models/types";
import {
  CURATED_DESTINATIONS,
  CURATED_GUIDES,
  CURATED_STAYS,
  CURATED_VEHICLES,
} from "../data/catalog";
import { HOPSTAY_MEDIA } from "../data/assets";
import { createEmptyPersistedData, hopstayRepository } from "../data/repository";
import {
  addDays,
  calculateRidePricing,
  calculateStayPricing,
  calculateStayRefundPaise,
  datesOverlap,
  enumerateNights,
  formatPaiseInr,
  generateBookingRef,
  generateHandoverOtp,
  generatePaymentRef,
  todayInIndia,
} from "../utils/money";

interface ToastMessage {
  id: number;
  text: string;
  tone: "default" | "success" | "error";
}

interface HopstayContextValue {
  data: PersistedAppData;
  isSignedIn: boolean;
  hasEnteredApp: boolean;
  showAuthModal: boolean;
  partnerMode: boolean;
  partnerTab: PartnerTab;
  travellerTab: TravellerTab;
  routeStack: AppRoute[];
  currentRoute: AppRoute;
  searchFilters: SearchFilters;
  toast: ToastMessage | null;
  lightboxState: { photos: string[]; index: number; title: string } | null;

  /* Merged Catalog (Curated + Partner LIVE) */
  allDestinations: DestinationItem[];
  allStays: StayItem[];
  allVehicles: VehicleItem[];
  allGuides: GuideItem[];

  /* Auth & Session */
  signInWithPhone: (phoneDigits: string) => void;
  continueAsGuest: () => void;
  openAuth: () => void;
  closeAuth: () => void;
  signOut: () => void;
  deleteAccountAndReset: () => void;
  updateDisplayName: (name: string) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "displayName" | "email" | "avatarUrl" | "bio" | "homeCity" | "emergencyContact" | "notificationPrefs" | "privacyPrefs">>) => void;
  requestPartnerRole: (role: "HOST" | "VEHICLE_PROVIDER") => void;
  verifyDigiLockerKyc: (docType: KycDocType, maskedRef: string) => void;
  verifyDrivingLicence: (dlMaskedRef: string, dlClass: DlClass) => void;

  /* Navigation & UI */
  selectTravellerTab: (tab: TravellerTab) => void;
  navigate: (route: AppRoute) => void;
  goBack: () => void;
  enterPartnerMode: (initialTab?: PartnerTab) => void;
  exitPartnerMode: () => void;
  setPartnerTab: (tab: PartnerTab) => void;
  setPartnerFocus: (focus: PartnerFocus) => void;
  setSearchFilters: (next: Partial<SearchFilters>) => void;
  openLightbox: (photos: string[], index: number, title: string) => void;
  closeLightbox: () => void;
  showToast: (text: string, tone?: ToastMessage["tone"]) => void;

  /* Traveller Mutations */
  toggleWishlist: (stayId: string) => boolean;
  recordViewedStay: (stayId: string) => void;
  isStayDateConflict: (stayId: string, checkIn: string, checkOut: string) => { conflict: boolean; reason: string };
  createStayBooking: (payload: {
    stay: StayItem;
    checkInDate: string;
    checkOutDate: string;
    guestsCount: number;
    digilockerVerified: boolean;
    promoCode?: string | null;
    discountPaise?: number;
    paymentMethod?: PaymentMethod;
  }) => BookingRecord | null;
  cancelStayBooking: (bookingId: string) => void;
  createRideBooking: (payload: {
    vehicle: VehicleItem;
    pickupDate: string;
    daysCount: number;
    note?: string;
    promoCode?: string | null;
    discountPaise?: number;
    paymentMethod?: PaymentMethod;
  }) => VehicleEnquiryRecord | null;
  cancelRideBooking: (enquiryId: string) => void;

  /* Reviews & Messaging */
  submitReview: (payload: {
    targetType: "STAY" | "RIDE";
    targetId: string;
    bookingId: string;
    rating: number;
    comment: string;
  }) => ReviewRecord | null;
  sendChatMessage: (payload: {
    threadId: string;
    subjectTitle: string;
    sender: "TRAVELLER" | "PARTNER";
    text: string;
  }) => void;

  /* Partner Mutations */
  toggleBlockedDate: (stayId: string, isoDate: string) => void;
  saveHostListing: (record: Omit<HostListingRecord, "id" | "createdAt"> & { id?: string }) => HostListingRecord;
  toggleHostListingStatus: (id: string) => void;
  deleteHostListing: (id: string) => void;

  savePartnerVehicle: (record: Omit<PartnerVehicleRecord, "id" | "createdAt"> & { id?: string }) => PartnerVehicleRecord;
  togglePartnerVehicleStatus: (id: string) => void;
  deletePartnerVehicle: (id: string) => void;

  savePartnerGuide: (record: Omit<PartnerGuideRecord, "id" | "createdAt"> & { id?: string }) => PartnerGuideRecord;
  togglePartnerGuideStatus: (id: string) => void;
  deletePartnerGuide: (id: string) => void;

  updateStayBookingStatus: (bookingId: string, status: StayBookingStatus) => void;
  updateRideBookingStatus: (enquiryId: string, status: RideBookingStatus) => void;

  /* Grounded Ask Me Concierge */
  askMessages: AskMeMessage[];
  sendAskMe: (query: string) => AskMeMessage;
  resetAskMe: () => void;
}

const HopstayContext = createContext<HopstayContextValue | null>(null);

export function HopstayProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedAppData>(() => hopstayRepository.load());
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(() => Boolean(hopstayRepository.load().profile));
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [partnerMode, setPartnerMode] = useState(false);
  const [partnerTab, setPartnerTab] = useState<PartnerTab>("STAYS");
  const [travellerTab, setTravellerTab] = useState<TravellerTab>("explore");
  const [routeStack, setRouteStack] = useState<AppRoute[]>([{ screen: "Root" }]);
  const [searchFilters, setSearchFiltersState] = useState<SearchFilters>({
    query: "",
    checkIn: "",
    checkOut: "",
    guests: 2,
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    photos: string[];
    index: number;
    title: string;
  } | null>(null);
  const [askMessages, setAskMessages] = useState<AskMeMessage[]>([]);

  const isSignedIn = Boolean(data.profile);
  const currentRoute = routeStack[routeStack.length - 1] ?? { screen: "Root" };

  useEffect(() => {
    hopstayRepository.save(data);
  }, [data]);

  const showToast = useCallback((text: string, tone: ToastMessage["tone"] = "default") => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  /* Merged Catalog: Curated + Partner LIVE listings */
  const allStays = useMemo<StayItem[]>(() => {
    const livePartnerVehiclesByStay = new Set<string>();
    data.partnerVehicles
      .filter((v) => v.status === "LIVE" && v.linkedStayId)
      .forEach((v) => livePartnerVehiclesByStay.add(v.linkedStayId!));
    CURATED_VEHICLES.filter((v) => v.linkedStayId).forEach((v) =>
      livePartnerVehiclesByStay.add(v.linkedStayId!),
    );

    const partnerLiveStays: StayItem[] = data.hostListings
      .filter((l) => l.status === "LIVE")
      .map((l) => ({
        id: l.id,
        slug: l.id,
        title: l.title,
        propertyType: l.propertyType,
        cityName: l.cityName,
        stateName: l.stateName || "India",
        locationLabel: `${l.cityName}${l.stateName ? `, ${l.stateName}` : ""}`,
        description:
          l.description ||
          "Partner-hosted stay published directly through Hopstay Partner Mode.",
        basePricePaise: l.nightlyPricePaise,
        cleaningFeePaise: l.cleaningFeePaise || 50000,
        bedrooms: l.bedrooms,
        bathrooms: l.bathrooms || Math.max(1, l.bedrooms),
        maxGuests: l.maxGuests,
        ratingAvg: 0,
        reviewCount: 0,
        trustBadge: "Partner live",
        categories: l.categories.length ? l.categories : ["ALL"],
        amenities: l.amenities.length ? l.amenities : ["Fast fiber Wi-Fi", "Power backup"],
        houseRules: [
          "Check-in from 2:00 PM · Check-out by 11:00 AM",
          "Government photo ID verified at check-in",
        ],
        cancellationPolicy: "Free cancellation up to 5 days before check-in.",
        photos: l.photoUris.length ? l.photoUris : [HOPSTAY_MEDIA.goaVilla],
        hasHostRide: livePartnerVehiclesByStay.has(l.id),
        isPartnerLive: true,
      }));

    const mergeReviews = (stay: StayItem): StayItem => {
      const userRevs = data.reviews.filter((r) => r.targetType === "STAY" && r.targetId === stay.id);
      if (userRevs.length === 0) return stay;
      const baseTotal = stay.ratingAvg * stay.reviewCount;
      const newTotal = userRevs.reduce((acc, r) => acc + r.rating, 0);
      const count = stay.reviewCount + userRevs.length;
      return {
        ...stay,
        reviewCount: count,
        ratingAvg: Number(((baseTotal + newTotal) / count).toFixed(2)),
      };
    };

    return [
      ...partnerLiveStays.map(mergeReviews),
      ...CURATED_STAYS.map((s) =>
        mergeReviews({
          ...s,
          hasHostRide: s.hasHostRide || livePartnerVehiclesByStay.has(s.id),
        }),
      ),
    ];
  }, [data.hostListings, data.partnerVehicles, data.reviews]);

  const stayTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    allStays.forEach((s) => map.set(s.id, s.title));
    data.hostListings.forEach((l) => map.set(l.id, l.title));
    return map;
  }, [allStays, data.hostListings]);

  const allVehicles = useMemo<VehicleItem[]>(() => {
    const partnerLiveVehicles: VehicleItem[] = data.partnerVehicles
      .filter((v) => v.status === "LIVE")
      .map((v) => ({
        id: v.id,
        title: v.title,
        vehicleType: v.vehicleType,
        cityName: v.cityName,
        registrationPlate: v.registrationPlate,
        commercialPlate: v.commercialPlate,
        pickupHubLabel: v.pickupHubLabel,
        dailyRatePaise: v.dailyRatePaise,
        securityDepositPaise: v.securityDepositPaise,
        helmetsIncluded: v.helmetsIncluded,
        photos: v.photoUris.length
          ? v.photoUris
          : [v.vehicleType === "CAR" ? HOPSTAY_MEDIA.jaipurHaveli : HOPSTAY_MEDIA.coastalScooter],
        linkedStayId: v.linkedStayId,
        linkedStayTitle: v.linkedStayId ? stayTitleMap.get(v.linkedStayId) ?? null : null,
        isPartnerLive: true,
      }));

    return [...partnerLiveVehicles, ...CURATED_VEHICLES];
  }, [data.partnerVehicles, stayTitleMap]);

  const allGuides = useMemo<GuideItem[]>(() => {
    const partnerLiveGuides: GuideItem[] = data.partnerGuides
      .filter((g) => g.status === "LIVE")
      .map((g) => ({
        id: g.id,
        title: g.title,
        guideType: g.guideType,
        cityName: g.cityName,
        categoryLabel: g.categoryLabel || g.guideType,
        description: g.description,
        pricePaise: Math.max(0, Math.trunc(g.priceRupees) * 100),
        photoUrl: g.photoUris[0] ?? HOPSTAY_MEDIA.coorgEstate,
        linkedStayId: g.linkedStayId,
        isPartnerLive: true,
      }));

    return [...partnerLiveGuides, ...CURATED_GUIDES];
  }, [data.partnerGuides]);

  const allDestinations = useMemo<DestinationItem[]>(() => {
    return CURATED_DESTINATIONS.map((dest) => {
      const cityStays = allStays.filter(
        (s) => s.cityName.toLowerCase() === dest.cityName.toLowerCase(),
      );
      const minPrice = cityStays.length
        ? Math.min(...cityStays.map((s) => s.basePricePaise))
        : dest.startingPricePaise;
      return { ...dest, startingPricePaise: minPrice };
    });
  }, [allStays]);

  /* Auth Actions */
  const signInWithPhone = useCallback(
    (phoneDigits: string) => {
      const normalized = `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`;
      setData((prev) => {
        if (prev.profile && prev.profile.phone === normalized) {
          return prev;
        }
        const profile: UserProfile = {
          userId: prev.profile?.userId ?? `usr_${Date.now()}`,
          displayName: prev.profile?.displayName || "Aarav Mehta",
          phone: normalized,
          email: prev.profile?.email || "",
          phoneVerified: true,
          emailVerified: false,
          roles: ["GUEST", "HOST", "VEHICLE_PROVIDER"],
          roleRequests: prev.profile?.roleRequests ?? [],
        };
        return { ...prev, profile };
      });
      setHasEnteredApp(true);
      setShowAuthModal(false);
      showToast("Signed in with verified +91 number", "success");
    },
    [showToast],
  );

  const continueAsGuest = useCallback(() => {
    setHasEnteredApp(true);
    setShowAuthModal(false);
  }, []);

  const openAuth = useCallback(() => setShowAuthModal(true), []);
  const closeAuth = useCallback(() => setShowAuthModal(false), []);

  const signOut = useCallback(() => {
    setData((prev) => ({ ...prev, profile: null }));
    setPartnerMode(false);
    setTravellerTab("explore");
    setRouteStack([{ screen: "Root" }]);
    setHasEnteredApp(false);
    setShowAuthModal(false);
    showToast("Signed out of Hopstay");
  }, [showToast]);

  const deleteAccountAndReset = useCallback(() => {
    hopstayRepository.clear();
    setData(createEmptyPersistedData());
    setPartnerMode(false);
    setTravellerTab("explore");
    setRouteStack([{ screen: "Root" }]);
    setAskMessages([]);
    setHasEnteredApp(false);
    setShowAuthModal(false);
    showToast("Account deleted and local data reset", "default");
  }, [showToast]);

  const updateDisplayName = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (trimmed.length < 2) {
        showToast("Display name must be at least 2 characters", "error");
        return;
      }
      setData((prev) =>
        prev.profile ? { ...prev, profile: { ...prev.profile, displayName: trimmed } } : prev,
      );
      showToast("Profile name updated", "success");
    },
    [showToast],
  );

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<
          UserProfile,
          | "displayName"
          | "email"
          | "avatarUrl"
          | "bio"
          | "homeCity"
          | "emergencyContact"
          | "notificationPrefs"
          | "privacyPrefs"
        >
      >,
    ) => {
      setData((prev) => {
        if (!prev.profile) return prev;
        return {
          ...prev,
          profile: {
            ...prev.profile,
            ...patch,
          },
        };
      });
      showToast("Profile updated", "success");
    },
    [showToast],
  );

  const requestPartnerRole = useCallback(
    (role: "HOST" | "VEHICLE_PROVIDER") => {
      setData((prev) => {
        if (!prev.profile) return prev;
        const alreadyHas = prev.profile.roles.includes(role);
        if (alreadyHas) return prev;
        return {
          ...prev,
          profile: {
            ...prev.profile,
            roles: [...prev.profile.roles, role],
            roleRequests: [
              ...prev.profile.roleRequests,
              {
                id: `rr_${Date.now()}`,
                role,
                status: "APPROVED",
                createdAt: new Date().toISOString(),
              },
            ],
          },
        };
      });
      showToast(
        role === "HOST"
          ? "Stay host access ready in Partner mode"
          : "Vehicle partner access ready in Partner mode",
        "success",
      );
    },
    [showToast],
  );

  /* Navigation */
  const selectTravellerTab = useCallback((tab: TravellerTab) => {
    setPartnerMode(false);
    setTravellerTab(tab);
    setRouteStack([{ screen: "Root" }]);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    setPartnerMode(false);
    setRouteStack((prev) => [...prev, route]);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const goBack = useCallback(() => {
    setRouteStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const enterPartnerMode = useCallback(
    (initialTab?: PartnerTab) => {
      if (!data.profile) {
        setShowAuthModal(true);
        showToast("Sign in first to open Partner mode");
        return;
      }
      if (initialTab) {
        setPartnerTab(initialTab);
      } else if (data.partnerFocus === "RIDES") {
        setPartnerTab("RIDES");
      } else {
        setPartnerTab("STAYS");
      }
      setPartnerMode(true);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    },
    [data.profile, data.partnerFocus, showToast],
  );

  const exitPartnerMode = useCallback(() => {
    setPartnerMode(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const setPartnerFocus = useCallback(
    (focus: PartnerFocus) => {
      setData((prev) => ({ ...prev, partnerFocus: focus }));
      if (focus === "RIDES") setPartnerTab("RIDES");
      else if (focus === "STAYS" || focus === "BOTH") setPartnerTab("STAYS");
    },
    [],
  );

  const setSearchFilters = useCallback((next: Partial<SearchFilters>) => {
    setSearchFiltersState((prev) => ({ ...prev, ...next }));
  }, []);

  const openLightbox = useCallback((photos: string[], index: number, title: string) => {
    setLightboxState({ photos, index, title });
  }, []);

  const closeLightbox = useCallback(() => setLightboxState(null), []);

  /* Traveller Mutations */
  const toggleWishlist = useCallback(
    (stayId: string): boolean => {
      if (!data.profile) {
        setShowAuthModal(true);
        showToast("Sign in to save stays to your wishlist");
        return false;
      }
      let added = false;
      setData((prev) => {
        const exists = prev.wishlistIds.includes(stayId);
        added = !exists;
        return {
          ...prev,
          wishlistIds: exists
            ? prev.wishlistIds.filter((id) => id !== stayId)
            : [...prev.wishlistIds, stayId],
        };
      });
      showToast(added ? "Saved to wishlist" : "Removed from wishlist", added ? "success" : "default");
      return added;
    },
    [data.profile, showToast],
  );

  const recordViewedStay = useCallback((stayId: string) => {
    setData((prev) => {
      const current = prev.recentlyViewedIds ?? [];
      if (current[0] === stayId) return prev;
      const next = [stayId, ...current.filter((id) => id !== stayId)].slice(0, 8);
      return { ...prev, recentlyViewedIds: next };
    });
  }, []);

  const verifyDigiLockerKyc = useCallback(
    (docType: KycDocType, maskedRef: string) => {
      setData((prev) =>
        prev.profile
          ? {
              ...prev,
              profile: {
                ...prev.profile,
                kycStatus: "VERIFIED_MASKED",
                kycDocType: docType,
                kycMaskedRef: maskedRef,
              },
            }
          : prev,
      );
      showToast("DigiLocker KYC verified (masked ID stored)", "success");
    },
    [showToast],
  );

  const verifyDrivingLicence = useCallback(
    (dlMaskedRef: string, dlClass: DlClass) => {
      setData((prev) =>
        prev.profile
          ? {
              ...prev,
              profile: {
                ...prev.profile,
                dlVerified: true,
                dlMaskedRef,
                dlClass,
              },
            }
          : prev,
      );
      showToast("Driving Licence verified via DigiLocker", "success");
    },
    [showToast],
  );

  const isStayDateConflict = useCallback(
    (stayId: string, checkIn: string, checkOut: string) => {
      const blocked = data.blockedDatesByStay[stayId] ?? [];
      const nightsList = enumerateNights(checkIn, checkOut);
      const blockedHit = nightsList.find((d) => blocked.includes(d));
      if (blockedHit) {
        return { conflict: true, reason: `Host blocked ${blockedHit}. Please choose different dates.` };
      }
      const existingHit = data.bookings.find(
        (b) =>
          b.propertyId === stayId &&
          (b.status === "CONFIRMED" || b.status === "AWAITING_PAYMENT") &&
          datesOverlap(checkIn, checkOut, b.checkInDate, b.checkOutDate),
      );
      if (existingHit) {
        return {
          conflict: true,
          reason: `Already booked (${existingHit.checkInDate} → ${existingHit.checkOutDate}). Choose different dates.`,
        };
      }
      return { conflict: false, reason: "" };
    },
    [data.blockedDatesByStay, data.bookings],
  );

  const toggleBlockedDate = useCallback(
    (stayId: string, isoDate: string) => {
      setData((prev) => {
        const current = prev.blockedDatesByStay[stayId] ?? [];
        const exists = current.includes(isoDate);
        return {
          ...prev,
          blockedDatesByStay: {
            ...prev.blockedDatesByStay,
            [stayId]: exists ? current.filter((d) => d !== isoDate) : [...current, isoDate].sort(),
          },
        };
      });
    },
    [],
  );

  const createStayBooking = useCallback(
    ({
      stay,
      checkInDate,
      checkOutDate,
      guestsCount,
      digilockerVerified,
      promoCode = null,
      discountPaise = 0,
      paymentMethod = "UPI",
    }: {
      stay: StayItem;
      checkInDate: string;
      checkOutDate: string;
      guestsCount: number;
      digilockerVerified: boolean;
      promoCode?: string | null;
      discountPaise?: number;
      paymentMethod?: PaymentMethod;
    }): BookingRecord | null => {
      if (!data.profile) {
        setShowAuthModal(true);
        showToast("Sign in to confirm your reservation");
        return null;
      }
      const conflictCheck = isStayDateConflict(stay.id, checkInDate, checkOutDate);
      if (conflictCheck.conflict) {
        showToast(conflictCheck.reason, "error");
        return null;
      }
      const msDiff = Date.parse(`${checkOutDate}T00:00:00Z`) - Date.parse(`${checkInDate}T00:00:00Z`);
      const nights = Math.max(1, Math.trunc(msDiff / 86400000));
      const price = calculateStayPricing(stay.basePricePaise, stay.cleaningFeePaise, nights);
      const safeDiscount = Math.min(price.totalAmountPaise, Math.max(0, Math.trunc(discountPaise)));
      const record: BookingRecord = {
        id: `bk_${Date.now()}`,
        bookingRef: generateBookingRef("HOP"),
        propertyId: stay.id,
        propertyTitle: stay.title,
        locationLabel: stay.locationLabel,
        imageUrl: stay.photos[0] ?? HOPSTAY_MEDIA.goaVilla,
        checkInDate,
        checkOutDate,
        nights: price.nights,
        guestsCount,
        baseAmountPaise: price.baseAmountPaise,
        cleaningFeePaise: price.cleaningFeePaise,
        serviceFeePaise: price.serviceFeePaise,
        discountPaise: safeDiscount,
        promoCode,
        gstPaise: price.gstPaise,
        gstRatePercent: price.gstRatePercent,
        totalAmountPaise: Math.max(0, price.totalAmountPaise - safeDiscount),
        paymentMethod,
        paymentRef: generatePaymentRef(),
        digilockerStatus: digilockerVerified ? "VERIFIED_MASKED" : "SKIPPED",
        digilockerMaskedRef: data.profile.kycMaskedRef ?? (digilockerVerified ? "DL-XXXX-4821" : null),
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, bookings: [record, ...prev.bookings] }));
      showToast(`Confirmed ${record.bookingRef}`, "success");
      return record;
    },
    [data.profile, isStayDateConflict, showToast],
  );

  const cancelStayBooking = useCallback(
    (bookingId: string) => {
      let refundLabel = "Stay booking cancelled";
      setData((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          const r = calculateStayRefundPaise(b.totalAmountPaise, b.checkInDate);
          refundLabel = `Cancelled · ${formatPaiseInr(r.refundPaise)} refund (${r.percent}%)`;
          return { ...b, status: "CANCELLED", refundAmountPaise: r.refundPaise };
        }),
      }));
      showToast(refundLabel);
    },
    [showToast],
  );

  const createRideBooking = useCallback(
    ({
      vehicle,
      pickupDate,
      daysCount,
      note = "",
      promoCode = null,
      discountPaise = 0,
      paymentMethod = "UPI",
    }: {
      vehicle: VehicleItem;
      pickupDate: string;
      daysCount: number;
      note?: string;
      promoCode?: string | null;
      discountPaise?: number;
      paymentMethod?: PaymentMethod;
    }): VehicleEnquiryRecord | null => {
      if (!data.profile) {
        setShowAuthModal(true);
        showToast("Sign in to request this ride");
        return null;
      }
      const pricing = calculateRidePricing(
        vehicle.dailyRatePaise,
        vehicle.securityDepositPaise,
        daysCount,
      );
      const safeDiscount = Math.min(pricing.rentalAmountPaise, Math.max(0, Math.trunc(discountPaise)));
      const record: VehicleEnquiryRecord = {
        id: `rid_${Date.now()}`,
        bookingRef: generateBookingRef("RID"),
        listingId: vehicle.id,
        vehicleTitle: vehicle.title,
        vehicleType: vehicle.vehicleType,
        registrationPlate: vehicle.registrationPlate,
        commercialPlate: vehicle.commercialPlate,
        pickupHubLabel: vehicle.pickupHubLabel,
        pickupDate,
        returnDate: addDays(pickupDate, pricing.daysCount),
        daysCount: pricing.daysCount,
        dailyRatePaise: vehicle.dailyRatePaise,
        discountPaise: safeDiscount,
        promoCode,
        totalAmountPaise: Math.max(0, pricing.rentalAmountPaise - safeDiscount),
        securityDepositPaise: pricing.securityDepositPaise,
        paymentMethod,
        paymentRef: generatePaymentRef(),
        digilockerStatus: data.profile.kycStatus === "VERIFIED_MASKED" ? "VERIFIED_MASKED" : "SKIPPED",
        digilockerMaskedRef: data.profile.kycMaskedRef ?? null,
        dlVerified: Boolean(data.profile.dlVerified),
        dlMaskedRef: data.profile.dlMaskedRef ?? null,
        handoverOtp: generateHandoverOtp(),
        imageUrl: vehicle.photos[0] ?? HOPSTAY_MEDIA.coastalScooter,
        linkedStayId: vehicle.linkedStayId,
        linkedStayTitle: vehicle.linkedStayTitle,
        note,
        status: "CONFIRMED",
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, vehicleEnquiries: [record, ...prev.vehicleEnquiries] }));
      showToast(`Ride booked · ${record.bookingRef}`, "success");
      return record;
    },
    [data.profile, showToast],
  );

  const cancelRideBooking = useCallback(
    (enquiryId: string) => {
      let msg = "Ride booking cancelled";
      setData((prev) => ({
        ...prev,
        vehicleEnquiries: prev.vehicleEnquiries.map((e) => {
          if (e.id !== enquiryId) return e;
          const refund = e.totalAmountPaise + e.securityDepositPaise;
          msg = `Cancelled · ${formatPaiseInr(refund)} refunded + deposit released`;
          return { ...e, status: "CANCELLED", refundAmountPaise: refund };
        }),
      }));
      showToast(msg);
    },
    [showToast],
  );

  const submitReview = useCallback(
    ({
      targetType,
      targetId,
      bookingId,
      rating,
      comment,
    }: {
      targetType: "STAY" | "RIDE";
      targetId: string;
      bookingId: string;
      rating: number;
      comment: string;
    }): ReviewRecord | null => {
      const review: ReviewRecord = {
        id: `rev_${Date.now()}`,
        targetType,
        targetId,
        bookingId,
        rating: Math.min(5, Math.max(1, Math.round(rating))),
        comment: comment.trim(),
        authorName: data.profile?.displayName || "Hopstay Guest",
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        reviews: [review, ...prev.reviews],
        bookings:
          targetType === "STAY"
            ? prev.bookings.map((b) => (b.id === bookingId ? { ...b, reviewId: review.id } : b))
            : prev.bookings,
        vehicleEnquiries:
          targetType === "RIDE"
            ? prev.vehicleEnquiries.map((e) => (e.id === bookingId ? { ...e, reviewId: review.id } : e))
            : prev.vehicleEnquiries,
      }));
      showToast("Thanks for your review!", "success");
      return review;
    },
    [data.profile?.displayName, showToast],
  );

  const sendChatMessage = useCallback(
    ({
      threadId,
      subjectTitle,
      sender,
      text,
    }: {
      threadId: string;
      subjectTitle: string;
      sender: "TRAVELLER" | "PARTNER";
      text: string;
    }) => {
      const clean = text.trim();
      if (!clean) return;
      const msg: ChatMessage = {
        id: `cm_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        threadId,
        subjectTitle,
        sender,
        text: clean,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    },
    [],
  );

  /* Partner Mutations */
  const saveHostListing = useCallback(
    (record: Omit<HostListingRecord, "id" | "createdAt"> & { id?: string }): HostListingRecord => {
      const saved: HostListingRecord = {
        ...record,
        id: record.id ?? `hstay_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const exists = prev.hostListings.some((l) => l.id === saved.id);
        return {
          ...prev,
          hostListings: exists
            ? prev.hostListings.map((l) => (l.id === saved.id ? saved : l))
            : [saved, ...prev.hostListings],
        };
      });
      showToast(record.id ? "Stay updated" : saved.status === "LIVE" ? "Stay published live" : "Stay saved", "success");
      return saved;
    },
    [showToast],
  );

  const toggleHostListingStatus = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        hostListings: prev.hostListings.map((l) =>
          l.id === id ? { ...l, status: l.status === "LIVE" ? "PAUSED" : "LIVE" } : l,
        ),
      }));
      showToast("Stay status updated");
    },
    [showToast],
  );

  /**
   * Deleting a stay automatically unlinks any attached vehicles and guides
   * (`linkedStayId = null`) so linked rides gracefully convert to standalone city-wide listings.
   */
  const deleteHostListing = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        hostListings: prev.hostListings.filter((l) => l.id !== id),
        partnerVehicles: prev.partnerVehicles.map((v) =>
          v.linkedStayId === id ? { ...v, linkedStayId: null } : v,
        ),
        partnerGuides: prev.partnerGuides.map((g) =>
          g.linkedStayId === id ? { ...g, linkedStayId: null } : g,
        ),
      }));
      showToast("Stay deleted · linked rides moved to standalone");
    },
    [showToast],
  );

  const savePartnerVehicle = useCallback(
    (record: Omit<PartnerVehicleRecord, "id" | "createdAt"> & { id?: string }): PartnerVehicleRecord => {
      const saved: PartnerVehicleRecord = {
        ...record,
        id: record.id ?? `pveh_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const exists = prev.partnerVehicles.some((v) => v.id === saved.id);
        return {
          ...prev,
          partnerVehicles: exists
            ? prev.partnerVehicles.map((v) => (v.id === saved.id ? saved : v))
            : [saved, ...prev.partnerVehicles],
        };
      });
      showToast(record.id ? "Ride updated" : saved.status === "LIVE" ? "Ride published live" : "Ride saved", "success");
      return saved;
    },
    [showToast],
  );

  const togglePartnerVehicleStatus = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        partnerVehicles: prev.partnerVehicles.map((v) =>
          v.id === id ? { ...v, status: v.status === "LIVE" ? "PAUSED" : "LIVE" } : v,
        ),
      }));
      showToast("Ride status updated");
    },
    [showToast],
  );

  const deletePartnerVehicle = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        partnerVehicles: prev.partnerVehicles.filter((v) => v.id !== id),
      }));
      showToast("Ride listing deleted");
    },
    [showToast],
  );

  const savePartnerGuide = useCallback(
    (record: Omit<PartnerGuideRecord, "id" | "createdAt"> & { id?: string }): PartnerGuideRecord => {
      const saved: PartnerGuideRecord = {
        ...record,
        id: record.id ?? `pgd_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => {
        const exists = prev.partnerGuides.some((g) => g.id === saved.id);
        return {
          ...prev,
          partnerGuides: exists
            ? prev.partnerGuides.map((g) => (g.id === saved.id ? saved : g))
            : [saved, ...prev.partnerGuides],
        };
      });
      showToast(record.id ? "Guide updated" : "Explore guide published", "success");
      return saved;
    },
    [showToast],
  );

  const togglePartnerGuideStatus = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        partnerGuides: prev.partnerGuides.map((g) =>
          g.id === id ? { ...g, status: g.status === "LIVE" ? "PAUSED" : "LIVE" } : g,
        ),
      }));
      showToast("Guide status updated");
    },
    [showToast],
  );

  const deletePartnerGuide = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        partnerGuides: prev.partnerGuides.filter((g) => g.id !== id),
      }));
      showToast("Explore guide deleted");
    },
    [showToast],
  );

  const updateStayBookingStatus = useCallback(
    (bookingId: string, status: StayBookingStatus) => {
      setData((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      }));
      showToast(`Stay booking marked ${status.toLowerCase()}`, status === "CANCELLED" ? "default" : "success");
    },
    [showToast],
  );

  const updateRideBookingStatus = useCallback(
    (enquiryId: string, status: RideBookingStatus) => {
      setData((prev) => ({
        ...prev,
        vehicleEnquiries: prev.vehicleEnquiries.map((e) =>
          e.id === enquiryId ? { ...e, status } : e,
        ),
      }));
      showToast(`Ride booking marked ${status.toLowerCase()}`, status === "CANCELLED" ? "default" : "success");
    },
    [showToast],
  );

  /* Grounded Ask Me Concierge — zero hallucinated listings */
  const sendAskMe = useCallback(
    (rawQuery: string): AskMeMessage => {
      const q = rawQuery.trim();
      const lower = q.toLowerCase();
      const userMsg: AskMeMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        text: q,
      };

      const matchedCity = allDestinations.find(
        (d) =>
          lower.includes(d.cityName.toLowerCase()) ||
          lower.includes(d.name.toLowerCase()) ||
          lower.includes(d.stateName.toLowerCase()),
      );

      const cityFilter = matchedCity?.cityName.toLowerCase() ?? "";
      const wantsRide = /scoot|bike|car|ride|drive|rental|activa|vespa|enfield/.test(lower);
      const wantsFood = /food|dining|eat|cafe|thali|coffee|breakfast/.test(lower);
      const wantsHeritage = /heritage|haveli|fort|palace|jaipur|udaipur/.test(lower);

      const matchedStays = allStays.filter((s) => {
        if (cityFilter && s.cityName.toLowerCase() !== cityFilter) return false;
        if (wantsHeritage && !cityFilter) return s.categories.includes("HERITAGE");
        return true;
      });

      const matchedVehicles = allVehicles.filter((v) => {
        if (cityFilter && v.cityName.toLowerCase() !== cityFilter) return false;
        if (lower.includes("car")) return v.vehicleType === "CAR";
        if (lower.includes("scoot") || lower.includes("bike")) return v.vehicleType !== "CAR";
        return true;
      });

      const matchedGuides = allGuides.filter((g) => {
        if (cityFilter && g.cityName.toLowerCase() !== cityFilter) return false;
        if (wantsFood) return g.guideType === "DINING";
        return true;
      });

      const cards: AskMeCard[] = [];

      if (wantsRide) {
        matchedVehicles.slice(0, 2).forEach((v) => {
          cards.push({
            id: `c_${v.id}`,
            cardType: "RIDE",
            title: v.title,
            subtitle: v.linkedStayTitle
              ? `Host's ride · ${v.linkedStayTitle}`
              : `Yellow-plate · ${v.registrationPlate}`,
            pricePaise: v.dailyRatePaise,
            imageUrl: v.photos[0] ?? HOPSTAY_MEDIA.coastalScooter,
            targetId: v.id,
            cityName: v.cityName,
          });
        });
        matchedStays.slice(0, 1).forEach((s) => {
          cards.push({
            id: `c_${s.id}`,
            cardType: "STAY",
            title: s.title,
            subtitle: `${s.locationLabel} · ${s.bedrooms} BR`,
            pricePaise: s.basePricePaise,
            imageUrl: s.photos[0] ?? HOPSTAY_MEDIA.goaVilla,
            targetId: s.id,
            cityName: s.cityName,
          });
        });
      } else {
        matchedStays.slice(0, 2).forEach((s) => {
          cards.push({
            id: `c_${s.id}`,
            cardType: "STAY",
            title: s.title,
            subtitle: `${s.locationLabel} · ${s.bedrooms} BR · ${s.maxGuests} guests`,
            pricePaise: s.basePricePaise,
            imageUrl: s.photos[0] ?? HOPSTAY_MEDIA.goaVilla,
            targetId: s.id,
            cityName: s.cityName,
          });
        });
        if (matchedVehicles[0]) {
          const v = matchedVehicles[0];
          cards.push({
            id: `c_${v.id}`,
            cardType: "RIDE",
            title: v.title,
            subtitle: v.linkedStayTitle
              ? `Host's ride · ${v.linkedStayTitle}`
              : `Yellow-plate · ${v.registrationPlate}`,
            pricePaise: v.dailyRatePaise,
            imageUrl: v.photos[0] ?? HOPSTAY_MEDIA.coastalScooter,
            targetId: v.id,
            cityName: v.cityName,
          });
        }
        if (matchedGuides[0]) {
          const g = matchedGuides[0];
          cards.push({
            id: `c_${g.id}`,
            cardType: "ATTRACTION",
            title: g.title,
            subtitle: `${g.cityName} · ${g.categoryLabel}`,
            pricePaise: g.pricePaise > 0 ? g.pricePaise : null,
            imageUrl: g.photoUrl,
            targetId: g.cityName.toLowerCase(),
            cityName: g.cityName,
          });
        }
      }

      const cityLabel = matchedCity ? matchedCity.name : "Hopstay India";
      const replyLines: string[] = [];

      if (cards.length === 0) {
        replyLines.push(
          "I only recommend stays, yellow-plate rentals, and Explore guides currently live in the Hopstay catalog. Try asking about Goa, Manali, Jaipur, Udaipur, or Coorg.",
        );
      } else if (matchedCity) {
        const minStay = matchedStays[0];
        replyLines.push(
          `Here are verified ${cityLabel} picks from the live Hopstay catalog (${matchedStays.length} stay${matchedStays.length === 1 ? "" : "s"}, ${matchedVehicles.length} ride${matchedVehicles.length === 1 ? "" : "s"}, ${matchedGuides.length} local guide${matchedGuides.length === 1 ? "" : "s"}).${minStay ? ` Starting around ${formatPaiseInr(minStay.basePricePaise)} / night.` : ""} Best season: ${matchedCity.bestSeason}.`,
        );
      } else if (wantsRide) {
        replyLines.push(
          "Every ride below is a verified Hopstay listing — either parked at the host's stay or operated by a licensed commercial yellow-plate vendor.",
        );
      } else {
        replyLines.push(
          "Here are grounded picks from Hopstay's live catalog combining curated stays, linked rides, and local Explore spots. Tap any card to open full details.",
        );
      }

      const assistantMsg: AskMeMessage = {
        id: `a_${Date.now() + 1}`,
        role: "assistant",
        text: replyLines.join(" "),
        cards,
        followUps: matchedCity
          ? [
              `Show yellow-plate rides in ${matchedCity.cityName}`,
              `Local food & walks in ${matchedCity.cityName}`,
            ]
          : ["Weekend villa in Goa with scooty", "Heritage stay in Jaipur", "Mountain cabin in Manali"],
      };

      setAskMessages((prev) => [...prev, userMsg, assistantMsg]);
      return assistantMsg;
    },
    [allDestinations, allGuides, allStays, allVehicles],
  );

  const resetAskMe = useCallback(() => setAskMessages([]), []);

  const value: HopstayContextValue = {
    data,
    isSignedIn,
    hasEnteredApp,
    showAuthModal,
    partnerMode,
    partnerTab,
    travellerTab,
    routeStack,
    currentRoute,
    searchFilters,
    toast,
    lightboxState,
    allDestinations,
    allStays,
    allVehicles,
    allGuides,
    signInWithPhone,
    continueAsGuest,
    openAuth,
    closeAuth,
    signOut,
    deleteAccountAndReset,
    updateDisplayName,
    updateProfile,
    requestPartnerRole,
    verifyDigiLockerKyc,
    verifyDrivingLicence,
    selectTravellerTab,
    navigate,
    goBack,
    enterPartnerMode,
    exitPartnerMode,
    setPartnerTab,
    setPartnerFocus,
    setSearchFilters,
    openLightbox,
    closeLightbox,
    showToast,
    toggleWishlist,
    recordViewedStay,
    isStayDateConflict,
    createStayBooking,
    cancelStayBooking,
    createRideBooking,
    cancelRideBooking,
    submitReview,
    sendChatMessage,
    toggleBlockedDate,
    saveHostListing,
    toggleHostListingStatus,
    deleteHostListing,
    savePartnerVehicle,
    togglePartnerVehicleStatus,
    deletePartnerVehicle,
    savePartnerGuide,
    togglePartnerGuideStatus,
    deletePartnerGuide,
    updateStayBookingStatus,
    updateRideBookingStatus,
    askMessages,
    sendAskMe,
    resetAskMe,
  };

  return <HopstayContext.Provider value={value}>{children}</HopstayContext.Provider>;
}

export function useHopstay() {
  const ctx = useContext(HopstayContext);
  if (!ctx) throw new Error("useHopstay must be used inside HopstayProvider");
  return ctx;
}

export const defaultCheckInOut = () => {
  const today = todayInIndia();
  return { checkIn: addDays(today, 2), checkOut: addDays(today, 4) };
};
