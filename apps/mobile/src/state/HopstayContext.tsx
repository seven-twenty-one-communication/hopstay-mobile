import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppRoute,
  AskMeCard,
  AskMeMessage,
  BookingRecord,
  BookingStatus,
  ChatMessage,
  DlClass,
  EnquiryStatus,
  ExploreMode,
  GuideCatalogItem,
  HostListingRecord,
  ImageRef,
  KycDocType,
  ListingStatus,
  PartnerFocus,
  PartnerGuideRecord,
  PartnerTab,
  PartnerVehicleRecord,
  PaymentMethod,
  PersistedAppData,
  ReviewRecord,
  SearchFilterState,
  StayCatalogItem,
  StayCategory,
  TravellerTab,
  UserProfile,
  VehicleCatalogItem,
  VehicleEnquiryRecord,
} from '../types/models';
import { CURATED_GUIDES, CURATED_STAYS, CURATED_VEHICLES } from '../data/catalog';
import { EMPTY_APP_DATA, hopstayRepository } from '../data/repository';
import {
  addDaysIso,
  calculateRidePricing,
  calculateStayPricing,
  calculateStayRefundPaise,
  datesOverlap,
  diffDaysIso,
  enumerateNights,
  formatPaiseInr,
  formatRupeesInr,
  generateBookingRef,
  generateHandoverOtp,
  generateId,
  generatePaymentRef,
  todayIsoDate,
} from '../data/money';
import { BUNDLED_IMAGES, BundledImageKey } from '../data/assets';

function cityCoverKey(city: string): BundledImageKey {
  const key = city.toLowerCase();
  if (key.includes('manali')) return 'manali';
  if (key.includes('jaipur')) return 'jaipur';
  if (key.includes('udaipur')) return 'udaipur';
  if (key.includes('coorg')) return 'coorg';
  return 'goa';
}

interface LightboxState {
  visible: boolean;
  photos: ImageRef[];
  initialIndex: number;
  title?: string;
}

interface HopstayContextValue {
  hydrated: boolean;
  data: PersistedAppData;
  profile: UserProfile | null;
  authPromptVisible: boolean;
  openAuthPrompt: (onAuthenticated?: () => void) => void;
  closeAuthPrompt: () => void;

  // Navigation & mode
  isPartnerMode: boolean;
  enterPartnerMode: (initialFocus?: PartnerFocus, initialTab?: PartnerTab) => void;
  exitPartnerMode: () => void;
  activeTab: TravellerTab;
  setActiveTab: (tab: TravellerTab) => void;
  partnerTab: PartnerTab;
  setPartnerTab: (tab: PartnerTab) => void;
  routeStack: AppRoute[];
  currentRoute: AppRoute;
  pushRoute: (route: AppRoute) => void;
  goBack: () => boolean;

  // Filters
  exploreMode: ExploreMode;
  setExploreMode: (mode: ExploreMode) => void;
  selectedCategory: StayCategory;
  setSelectedCategory: (cat: StayCategory) => void;
  searchFilter: SearchFilterState;
  setSearchFilter: (next: SearchFilterState) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;

  // Merged live catalogs
  allStays: StayCatalogItem[];
  allVehicles: VehicleCatalogItem[];
  allGuides: GuideCatalogItem[];

  // Auth actions
  signInWithPhone: (phone10: string, displayName?: string) => void;
  continueAsGuest: () => void;
  updateDisplayName: (name: string) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'email' | 'avatarUrl' | 'bio' | 'homeCity' | 'emergencyContact' | 'notificationPrefs' | 'privacyPrefs'>>) => void;
  verifyMaskedKyc: (last4: string, docType?: KycDocType, maskedRef?: string) => void;
  verifyDrivingLicence: (dlMaskedRef: string, dlClass: DlClass) => void;
  signOut: () => void;
  deleteAccountAndReset: () => Promise<void>;

  // Wishlist
  toggleWishlist: (stayId: string) => void;
  recordViewedStay: (stayId: string) => void;
  isWishlisted: (stayId: string) => boolean;

  // Bookings
  isStayDateConflict: (stayId: string, checkIn: string, checkOut: string) => { conflict: boolean; reason: string };
  createStayBooking: (params: {
    stay: StayCatalogItem;
    checkIn: string;
    checkOut: string;
    guests: number;
    kycVerified: boolean;
    promoCode?: string | null;
    discountPaise?: number;
    paymentMethod?: PaymentMethod;
  }) => BookingRecord | null;
  cancelStayBooking: (bookingId: string) => void;
  updateStayBookingStatus: (bookingId: string, status: BookingStatus) => void;

  // Vehicle Enquiries / Ride bookings
  createVehicleBooking: (params: {
    vehicle: VehicleCatalogItem;
    pickupDate: string;
    days: number;
    promoCode?: string | null;
    discountPaise?: number;
    paymentMethod?: PaymentMethod;
  }) => VehicleEnquiryRecord | null;
  cancelVehicleBooking: (enquiryId: string) => void;
  updateVehicleBookingStatus: (enquiryId: string, status: EnquiryStatus) => void;

  // Reviews & Messaging
  submitReview: (params: {
    targetType: 'STAY' | 'RIDE';
    targetId: string;
    bookingId: string;
    rating: number;
    comment: string;
  }) => ReviewRecord | null;
  sendChatMessage: (params: {
    threadId: string;
    subjectTitle: string;
    sender: 'TRAVELLER' | 'PARTNER';
    text: string;
  }) => void;

  // Partner CRUD
  toggleBlockedDate: (stayId: string, isoDate: string) => void;
  setPartnerFocus: (focus: PartnerFocus) => void;
  saveHostListing: (listing: Omit<HostListingRecord, 'id' | 'createdAt'> & { id?: string }) => HostListingRecord;
  toggleHostListingStatus: (id: string) => void;
  deleteHostListing: (id: string) => void;

  savePartnerVehicle: (vehicle: Omit<PartnerVehicleRecord, 'id' | 'createdAt'> & { id?: string }) => PartnerVehicleRecord;
  togglePartnerVehicleStatus: (id: string) => void;
  deletePartnerVehicle: (id: string) => void;

  savePartnerGuide: (guide: Omit<PartnerGuideRecord, 'id' | 'createdAt'> & { id?: string }) => PartnerGuideRecord;
  togglePartnerGuideStatus: (id: string) => void;
  deletePartnerGuide: (id: string) => void;

  // Ask Me grounded concierge
  askMessages: AskMeMessage[];
  sendAskQuery: (query: string) => AskMeMessage;
  resetAskChat: () => void;

  // UI overlays
  lightbox: LightboxState;
  openLightbox: (photos: ImageRef[], initialIndex?: number, title?: string) => void;
  closeLightbox: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const HopstayContext = createContext<HopstayContextValue | null>(null);

function makeInitialAskMessage(): AskMeMessage {
  return {
    id: 'msg_welcome',
    role: 'assistant',
    text: 'Ask me about stays, yellow-plate scooties, host-linked rides, or local food & spots across Goa, Manali, Jaipur, Udaipur, and Coorg. Every card below comes directly from live Hopstay listings.',
    followUps: ['Stay in Goa with a scooty', 'Yellow-plate rides under ₹500/day', 'Heritage haveli in Jaipur', 'Things to do in Udaipur'],
    timestamp: new Date().toISOString(),
  };
}

export function HopstayProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [data, setData] = useState<PersistedAppData>(EMPTY_APP_DATA);
  const [authPromptVisible, setAuthPromptVisible] = useState(false);
  const pendingAuthCallback = useRef<(() => void) | null>(null);

  const [isPartnerMode, setIsPartnerMode] = useState(false);
  const [activeTab, setActiveTab] = useState<TravellerTab>('EXPLORE');
  const [partnerTab, setPartnerTab] = useState<PartnerTab>('STAYS');
  const [routeStack, setRouteStack] = useState<AppRoute[]>([{ name: 'TABS' }]);

  const [exploreMode, setExploreMode] = useState<ExploreMode>('STAYS');
  const [selectedCategory, setSelectedCategory] = useState<StayCategory>('ALL');
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState<SearchFilterState>(() => {
    const start = addDaysIso(todayIsoDate(), 3);
    return {
      city: '',
      checkIn: start,
      checkOut: addDaysIso(start, 2),
      guests: 2,
    };
  });

  const [askMessages, setAskMessages] = useState<AskMeMessage[]>([makeInitialAskMessage()]);
  const [lightbox, setLightbox] = useState<LightboxState>({ visible: false, photos: [], initialIndex: 0 });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  useEffect(() => {
    let mounted = true;
    hopstayRepository.load().then((loaded) => {
      if (!mounted) return;
      setData(loaded);
      setHydrated(true);
    });
    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const persist = useCallback((updater: (prev: PersistedAppData) => PersistedAppData) => {
    setData((prev) => {
      const next = updater(prev);
      void hopstayRepository.save(next);
      return next;
    });
  }, []);

  // Merge live partner stays with curated catalog
  const allStays = useMemo<StayCatalogItem[]>(() => {
    const livePartnerVehiclesByStay = new Set<string>();
    data.partnerVehicles.forEach((v) => {
      if (v.status === 'LIVE' && v.linkedStayId) livePartnerVehiclesByStay.add(v.linkedStayId);
    });
    CURATED_VEHICLES.forEach((v) => {
      if (v.linkedStayId) livePartnerVehiclesByStay.add(v.linkedStayId);
    });

    const partnerLive: StayCatalogItem[] = data.hostListings
      .filter((l) => l.status === 'LIVE')
      .map((l) => {
        const key = cityCoverKey(l.cityName);
        const photos: ImageRef[] = l.photoUris.length > 0 ? l.photoUris : [BUNDLED_IMAGES[key]];
        const hasRide = livePartnerVehiclesByStay.has(l.id);
        const cats: StayCategory[] = ['ALL'];
        if (l.category && l.category !== 'ALL') cats.push(l.category);
        if (hasRide && !cats.includes('WITH_SCOOTY')) cats.push('WITH_SCOOTY');
        return {
          id: l.id,
          title: l.title,
          propertyType: l.propertyType,
          cityName: l.cityName,
          locality: l.cityName,
          rating: 5.0,
          reviewCount: 1,
          bedrooms: l.bedrooms,
          bathrooms: Math.max(1, l.bedrooms),
          maxGuests: l.maxGuests,
          nightlyPricePaise: Math.trunc(l.nightlyPricePaise),
          cleaningFeePaise: 50000,
          categories: cats,
          amenities: l.amenities.length > 0 ? l.amenities : ['High-speed Wi-Fi', 'AC'],
          houseRules: ['Check-in 2:00 PM · Check-out 11:00 AM', 'Carry valid government ID at arrival'],
          cancellationPolicy: 'Free cancellation up to 48 hours before check-in.',
          verified: true,
          hasHostRide: hasRide,
          description: l.description || `Partner-hosted ${l.propertyType.toLowerCase()} in ${l.cityName}.`,
          photos,
          coverKey: key,
          isPartnerLive: true,
          hostName: data.profile?.displayName || 'Hopstay Partner',
        };
      });

    const curatedWithLiveFlag = CURATED_STAYS.map((s) => ({
      ...s,
      hasHostRide: s.hasHostRide || livePartnerVehiclesByStay.has(s.id),
    }));

    const mergeRatings = (s: StayCatalogItem): StayCatalogItem => {
      const revs = data.reviews.filter((r) => r.targetType === 'STAY' && r.targetId === s.id);
      if (revs.length === 0) return s;
      const baseTotal = s.rating * s.reviewCount;
      const addTotal = revs.reduce((acc, r) => acc + r.rating, 0);
      const nextCount = s.reviewCount + revs.length;
      const nextAvg = Math.round(((baseTotal + addTotal) / nextCount) * 10) / 10;
      return { ...s, rating: nextAvg, reviewCount: nextCount };
    };

    return [...partnerLive, ...curatedWithLiveFlag].map(mergeRatings);
  }, [data.hostListings, data.partnerVehicles, data.profile?.displayName, data.reviews]);

  const stayTitleById = useMemo(() => {
    const map = new Map<string, string>();
    allStays.forEach((s) => map.set(s.id, s.title));
    data.hostListings.forEach((l) => map.set(l.id, l.title));
    return map;
  }, [allStays, data.hostListings]);

  const allVehicles = useMemo<VehicleCatalogItem[]>(() => {
    const partnerLive: VehicleCatalogItem[] = data.partnerVehicles
      .filter((v) => v.status === 'LIVE')
      .map((v) => {
        const key = cityCoverKey(v.cityName);
        const photos: ImageRef[] = v.photoUris.length > 0 ? v.photoUris : [BUNDLED_IMAGES.scooter];
        const linkedStayTitle = v.linkedStayId ? stayTitleById.get(v.linkedStayId) : undefined;
        return {
          id: v.id,
          title: v.title,
          vehicleType: v.vehicleType,
          cityName: v.cityName,
          registrationPlate: v.registrationPlate.toUpperCase(),
          commercialPlate: v.commercialPlate,
          pickupHubLabel: v.pickupHubLabel,
          dailyRatePaise: Math.trunc(v.dailyRatePaise),
          securityDepositPaise: Math.trunc(v.securityDepositPaise),
          helmetsIncluded: v.helmetsIncluded,
          fuelPolicy: 'Return same level',
          rating: 5.0,
          linkedStayId: v.linkedStayId,
          linkedStayTitle,
          vendorName: linkedStayTitle ? `${data.profile?.displayName || 'Host'} (Host)` : data.profile?.displayName || 'Local Partner',
          photos,
          coverKey: key,
          isPartnerLive: true,
        };
      });

    return [...partnerLive, ...CURATED_VEHICLES];
  }, [data.partnerVehicles, data.profile?.displayName, stayTitleById]);

  const allGuides = useMemo<GuideCatalogItem[]>(() => {
    const partnerLive: GuideCatalogItem[] = data.partnerGuides
      .filter((g) => g.status === 'LIVE')
      .map((g) => {
        const key = cityCoverKey(g.cityName);
        return {
          id: g.id,
          title: g.title,
          guideType: g.guideType,
          cityName: g.cityName,
          categoryLabel: g.categoryLabel,
          description: g.description,
          priceRupees: Math.max(0, Math.round(g.priceRupees)),
          timingLabel: 'Partner curated',
          photo: g.photoUris[0] || BUNDLED_IMAGES[key],
          coverKey: key,
          linkedStayId: g.linkedStayId,
          isPartnerLive: true,
        };
      });

    return [...partnerLive, ...CURATED_GUIDES];
  }, [data.partnerGuides]);

  // Auth helpers
  const openAuthPrompt = useCallback((onAuthenticated?: () => void) => {
    pendingAuthCallback.current = onAuthenticated || null;
    setAuthPromptVisible(true);
  }, []);

  const closeAuthPrompt = useCallback(() => {
    pendingAuthCallback.current = null;
    setAuthPromptVisible(false);
  }, []);

  const signInWithPhone = useCallback(
    (phone10: string, displayName?: string) => {
      const cleaned = phone10.replace(/\D/g, '').slice(-10);
      const nextProfile: UserProfile = {
        id: generateId('usr'),
        phone: `+91 ${cleaned}`,
        displayName: displayName?.trim() || 'Hopstay Traveller',
        isGuest: false,
        verifiedAt: new Date().toISOString(),
        kycStatus: 'NONE',
      };
      persist((prev) => ({ ...prev, profile: nextProfile }));
      setAuthPromptVisible(false);
      showToast(`Signed in as ${nextProfile.phone}`);
      const cb = pendingAuthCallback.current;
      pendingAuthCallback.current = null;
      if (cb) setTimeout(cb, 50);
    },
    [persist, showToast]
  );

  const continueAsGuest = useCallback(() => {
    const guestProfile: UserProfile = {
      id: 'guest_local',
      phone: 'Guest',
      displayName: 'Guest Explorer',
      isGuest: true,
      verifiedAt: new Date().toISOString(),
      kycStatus: 'NONE',
    };
    persist((prev) => ({ ...prev, profile: guestProfile }));
    setAuthPromptVisible(false);
  }, [persist]);

  const updateDisplayName = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      persist((prev) => ({
        ...prev,
        profile: prev.profile ? { ...prev.profile, displayName: trimmed } : null,
      }));
      showToast('Profile name updated');
    },
    [persist, showToast]
  );

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<
          UserProfile,
          | 'displayName'
          | 'email'
          | 'avatarUrl'
          | 'bio'
          | 'homeCity'
          | 'emergencyContact'
          | 'notificationPrefs'
          | 'privacyPrefs'
        >
      >
    ) => {
      persist((prev) => ({
        ...prev,
        profile: prev.profile ? { ...prev.profile, ...patch } : null,
      }));
      showToast('Profile updated');
    },
    [persist, showToast]
  );

  const verifyMaskedKyc = useCallback(
    (last4: string, docType: KycDocType = 'AADHAAR', maskedRef?: string) => {
      const clean4 = last4.replace(/\D/g, '').slice(-4) || '0000';
      const ref = maskedRef || `DL-${docType.slice(0, 3)}-XXXX-${clean4}`;
      persist((prev) => ({
        ...prev,
        profile: prev.profile
          ? {
              ...prev.profile,
              kycStatus: 'VERIFIED_MASKED',
              kycDocType: docType,
              kycMaskedRef: ref,
            }
          : null,
      }));
      showToast('DigiLocker KYC verified (masked)');
    },
    [persist, showToast]
  );

  const verifyDrivingLicence = useCallback(
    (dlMaskedRef: string, dlClass: DlClass) => {
      persist((prev) => ({
        ...prev,
        profile: prev.profile
          ? {
              ...prev.profile,
              dlVerified: true,
              dlMaskedRef,
              dlClass,
            }
          : null,
      }));
      showToast(`Driving Licence verified (${dlClass})`);
    },
    [persist, showToast]
  );

  const signOut = useCallback(() => {
    persist((prev) => ({ ...prev, profile: null }));
    setIsPartnerMode(false);
    setRouteStack([{ name: 'TABS' }]);
    setActiveTab('EXPLORE');
    showToast('Signed out');
  }, [persist, showToast]);

  const deleteAccountAndReset = useCallback(async () => {
    await hopstayRepository.resetAll();
    setData({ ...EMPTY_APP_DATA });
    setIsPartnerMode(false);
    setRouteStack([{ name: 'TABS' }]);
    setActiveTab('EXPLORE');
    setAskMessages([makeInitialAskMessage()]);
    showToast('Account and local data cleared');
  }, [showToast]);

  // Navigation
  const pushRoute = useCallback((route: AppRoute) => {
    setRouteStack((prev) => [...prev, route]);
  }, []);

  const goBack = useCallback(() => {
    if (lightbox.visible) {
      setLightbox((prev) => ({ ...prev, visible: false }));
      return true;
    }
    if (searchModalOpen) {
      setSearchModalOpen(false);
      return true;
    }
    if (authPromptVisible) {
      closeAuthPrompt();
      return true;
    }
    if (isPartnerMode) {
      setIsPartnerMode(false);
      return true;
    }
    if (routeStack.length > 1) {
      setRouteStack((prev) => prev.slice(0, -1));
      return true;
    }
    return false;
  }, [authPromptVisible, closeAuthPrompt, isPartnerMode, lightbox.visible, routeStack.length, searchModalOpen]);

  const enterPartnerMode = useCallback(
    (initialFocus?: PartnerFocus, initialTab?: PartnerTab) => {
      if (initialFocus) {
        persist((prev) => ({ ...prev, partnerFocus: initialFocus }));
      }
      if (initialTab) setPartnerTab(initialTab);
      else if (initialFocus === 'RIDES') setPartnerTab('RIDES');
      else if (initialFocus === 'STAYS') setPartnerTab('STAYS');
      setIsPartnerMode(true);
    },
    [persist]
  );

  const exitPartnerMode = useCallback(() => {
    setIsPartnerMode(false);
  }, []);

  // Wishlist
  const toggleWishlist = useCallback(
    (stayId: string) => {
      if (!data.profile || data.profile.isGuest) {
        openAuthPrompt(() => toggleWishlist(stayId));
        return;
      }
      persist((prev) => {
        const exists = prev.wishlistIds.includes(stayId);
        const nextIds = exists
          ? prev.wishlistIds.filter((id) => id !== stayId)
          : [stayId, ...prev.wishlistIds];
        showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
        return { ...prev, wishlistIds: nextIds };
      });
    },
    [data.profile, openAuthPrompt, persist, showToast]
  );

  const isWishlisted = useCallback(
    (stayId: string) => data.wishlistIds.includes(stayId),
    [data.wishlistIds]
  );

  const recordViewedStay = useCallback(
    (stayId: string) => {
      persist((prev) => {
        const current = prev.recentlyViewedIds ?? [];
        if (current[0] === stayId) return prev;
        const next = [stayId, ...current.filter((id) => id !== stayId)].slice(0, 8);
        return { ...prev, recentlyViewedIds: next };
      });
    },
    [persist]
  );

  const isStayDateConflict = useCallback(
    (stayId: string, checkIn: string, checkOut: string): { conflict: boolean; reason: string } => {
      const blocked = data.blockedDatesByStay[stayId] ?? [];
      const nights = enumerateNights(checkIn, checkOut);
      const blockedHit = nights.find((d) => blocked.includes(d));
      if (blockedHit) {
        return { conflict: true, reason: `Host blocked ${blockedHit}. Please pick other dates.` };
      }
      const overlap = data.bookings.find(
        (b) =>
          b.stayId === stayId &&
          b.status !== 'CANCELLED' &&
          datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
      );
      if (overlap) {
        return {
          conflict: true,
          reason: `Dates overlap with existing booking ${overlap.bookingRef}.`,
        };
      }
      return { conflict: false, reason: '' };
    },
    [data.blockedDatesByStay, data.bookings]
  );

  // Stay Bookings
  const createStayBooking = useCallback(
    ({
      stay,
      checkIn,
      checkOut,
      guests,
      kycVerified,
      promoCode = null,
      discountPaise = 0,
      paymentMethod = 'UPI',
    }: {
      stay: StayCatalogItem;
      checkIn: string;
      checkOut: string;
      guests: number;
      kycVerified: boolean;
      promoCode?: string | null;
      discountPaise?: number;
      paymentMethod?: PaymentMethod;
    }): BookingRecord | null => {
      if (!data.profile || data.profile.isGuest) {
        openAuthPrompt();
        return null;
      }
      const conflictCheck = isStayDateConflict(stay.id, checkIn, checkOut);
      if (conflictCheck.conflict) {
        showToast(conflictCheck.reason);
        return null;
      }
      const nights = diffDaysIso(checkIn, checkOut);
      const breakdown = calculateStayPricing(stay.nightlyPricePaise, stay.cleaningFeePaise, nights);
      const safeDiscount = Math.max(0, Math.min(breakdown.totalAmountPaise, Math.trunc(discountPaise)));
      const finalTotal = Math.max(0, breakdown.totalAmountPaise - safeDiscount);
      const firstPhoto = stay.photos[0];
      const imageRef = typeof firstPhoto === 'string' ? firstPhoto : stay.coverKey || 'goa';
      const record: BookingRecord = {
        id: generateId('bkg'),
        bookingRef: generateBookingRef('HOP'),
        stayId: stay.id,
        stayTitle: stay.title,
        cityName: stay.cityName,
        imageRef,
        checkIn,
        checkOut,
        nights,
        guests,
        baseAmountPaise: breakdown.baseAmountPaise,
        cleaningFeePaise: breakdown.cleaningFeePaise,
        serviceFeePaise: breakdown.serviceFeePaise,
        gstPaise: breakdown.gstPaise,
        gstSlabPercent: breakdown.gstSlabPercent,
        totalAmountPaise: finalTotal,
        promoCode,
        discountPaise: safeDiscount,
        paymentMethod,
        paymentRef: generatePaymentRef(),
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
        kycVerified,
        kycMaskedRef: data.profile.kycMaskedRef,
      };
      persist((prev) => ({ ...prev, bookings: [record, ...prev.bookings] }));
      showToast(`Stay booked · ${record.bookingRef}`);
      return record;
    },
    [data.profile, isStayDateConflict, openAuthPrompt, persist, showToast]
  );

  const cancelStayBooking = useCallback(
    (bookingId: string) => {
      const target = data.bookings.find((b) => b.id === bookingId);
      const refund = target ? calculateStayRefundPaise(target.totalAmountPaise, target.checkIn) : null;
      persist((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'CANCELLED', refundAmountPaise: refund?.refundPaise ?? b.totalAmountPaise }
            : b
        ),
      }));
      showToast(
        refund ? `Cancelled · Refund ${formatPaiseInr(refund.refundPaise)}` : 'Stay booking cancelled'
      );
    },
    [data.bookings, persist, showToast]
  );

  const updateStayBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      persist((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      }));
      showToast(`Booking marked ${status.toLowerCase()}`);
    },
    [persist, showToast]
  );

  // Vehicle Enquiries / Ride Bookings
  const createVehicleBooking = useCallback(
    ({
      vehicle,
      pickupDate,
      days,
      promoCode = null,
      discountPaise = 0,
      paymentMethod = 'UPI',
    }: {
      vehicle: VehicleCatalogItem;
      pickupDate: string;
      days: number;
      promoCode?: string | null;
      discountPaise?: number;
      paymentMethod?: PaymentMethod;
    }): VehicleEnquiryRecord | null => {
      if (!data.profile || data.profile.isGuest) {
        openAuthPrompt();
        return null;
      }
      const pricing = calculateRidePricing(vehicle.dailyRatePaise, vehicle.securityDepositPaise, days);
      const safeDiscount = Math.max(0, Math.min(pricing.totalAmountPaise, Math.trunc(discountPaise)));
      const finalRental = Math.max(0, pricing.totalAmountPaise - safeDiscount);
      const firstPhoto = vehicle.photos[0];
      const imageUrl = typeof firstPhoto === 'string' ? firstPhoto : vehicle.coverKey || 'scooter';
      const record: VehicleEnquiryRecord = {
        id: generateId('rid'),
        bookingRef: generateBookingRef('RID'),
        vehicleId: vehicle.id,
        vehicleTitle: vehicle.title,
        vehicleType: vehicle.vehicleType,
        cityName: vehicle.cityName,
        registrationPlate: vehicle.registrationPlate,
        commercialPlate: vehicle.commercialPlate,
        pickupHubLabel: vehicle.pickupHubLabel,
        pickupDate,
        returnDate: addDaysIso(pickupDate, pricing.days),
        days: pricing.days,
        dailyRatePaise: vehicle.dailyRatePaise,
        totalAmountPaise: finalRental,
        securityDepositPaise: pricing.securityDepositPaise,
        promoCode,
        discountPaise: safeDiscount,
        paymentMethod,
        paymentRef: generatePaymentRef(),
        dlMaskedRef: data.profile.dlMaskedRef,
        imageUrl,
        linkedStayId: vehicle.linkedStayId,
        linkedStayTitle: vehicle.linkedStayTitle,
        handoverOtp: generateHandoverOtp(),
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
      };
      persist((prev) => ({
        ...prev,
        vehicleEnquiries: [record, ...prev.vehicleEnquiries],
      }));
      showToast(`Ride confirmed · ${record.bookingRef}`);
      return record;
    },
    [data.profile, openAuthPrompt, persist, showToast]
  );

  const cancelVehicleBooking = useCallback(
    (enquiryId: string) => {
      const target = data.vehicleEnquiries.find((v) => v.id === enquiryId);
      const refundPaise = target ? target.totalAmountPaise + target.securityDepositPaise : 0;
      persist((prev) => ({
        ...prev,
        vehicleEnquiries: prev.vehicleEnquiries.map((v) =>
          v.id === enquiryId ? { ...v, status: 'CANCELLED', refundAmountPaise: refundPaise } : v
        ),
      }));
      showToast(`Ride cancelled · Refund ${formatPaiseInr(refundPaise)}`);
    },
    [data.vehicleEnquiries, persist, showToast]
  );

  const updateVehicleBookingStatus = useCallback(
    (enquiryId: string, status: EnquiryStatus) => {
      persist((prev) => ({
        ...prev,
        vehicleEnquiries: prev.vehicleEnquiries.map((v) =>
          v.id === enquiryId ? { ...v, status } : v
        ),
      }));
      showToast(`Ride marked ${status.toLowerCase()}`);
    },
    [persist, showToast]
  );

  // Reviews & Messaging
  const submitReview = useCallback(
    ({
      targetType,
      targetId,
      bookingId,
      rating,
      comment,
    }: {
      targetType: 'STAY' | 'RIDE';
      targetId: string;
      bookingId: string;
      rating: number;
      comment: string;
    }): ReviewRecord | null => {
      const rev: ReviewRecord = {
        id: generateId('rev'),
        targetType,
        targetId,
        bookingId,
        reviewerName: data.profile?.displayName || 'Hopstay Guest',
        rating: Math.max(1, Math.min(5, Math.round(rating))),
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      persist((prev) => ({
        ...prev,
        reviews: [rev, ...prev.reviews],
        bookings:
          targetType === 'STAY'
            ? prev.bookings.map((b) => (b.id === bookingId ? { ...b, reviewId: rev.id } : b))
            : prev.bookings,
        vehicleEnquiries:
          targetType === 'RIDE'
            ? prev.vehicleEnquiries.map((v) => (v.id === bookingId ? { ...v, reviewId: rev.id } : v))
            : prev.vehicleEnquiries,
      }));
      showToast('Thanks for your review!');
      return rev;
    },
    [data.profile?.displayName, persist, showToast]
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
      sender: 'TRAVELLER' | 'PARTNER';
      text: string;
    }) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const msg: ChatMessage = {
        id: generateId('chat'),
        threadId,
        subjectTitle,
        sender,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      persist((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    },
    [persist]
  );

  const toggleBlockedDate = useCallback(
    (stayId: string, isoDate: string) => {
      persist((prev) => {
        const current = prev.blockedDatesByStay[stayId] ?? [];
        const exists = current.includes(isoDate);
        const nextList = exists ? current.filter((d) => d !== isoDate) : [...current, isoDate].sort();
        return {
          ...prev,
          blockedDatesByStay: { ...prev.blockedDatesByStay, [stayId]: nextList },
        };
      });
    },
    [persist]
  );

  // Partner CRUD
  const setPartnerFocus = useCallback(
    (focus: PartnerFocus) => {
      persist((prev) => ({ ...prev, partnerFocus: focus }));
      if (focus === 'RIDES') setPartnerTab('RIDES');
      if (focus === 'STAYS') setPartnerTab('STAYS');
    },
    [persist]
  );

  const nextStatus = (s: ListingStatus): ListingStatus => (s === 'LIVE' ? 'PAUSED' : 'LIVE');

  const saveHostListing = useCallback(
    (input: Omit<HostListingRecord, 'id' | 'createdAt'> & { id?: string }): HostListingRecord => {
      const record: HostListingRecord = {
        ...input,
        id: input.id || generateId('hst'),
        createdAt: new Date().toISOString(),
        nightlyPricePaise: Math.trunc(input.nightlyPricePaise),
      };
      persist((prev) => {
        const exists = prev.hostListings.some((l) => l.id === record.id);
        return {
          ...prev,
          hostListings: exists
            ? prev.hostListings.map((l) => (l.id === record.id ? record : l))
            : [record, ...prev.hostListings],
        };
      });
      showToast(input.id ? 'Stay updated' : 'Stay published live');
      return record;
    },
    [persist, showToast]
  );

  const toggleHostListingStatus = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        hostListings: prev.hostListings.map((l) =>
          l.id === id ? { ...l, status: nextStatus(l.status) } : l
        ),
      }));
    },
    [persist]
  );

  // Deleting a stay automatically unlinks attached vehicles & guides (linkedStayId = null)
  const deleteHostListing = useCallback(
    (id: string) => {
      let unlinkedCount = 0;
      persist((prev) => {
        const nextVehicles = prev.partnerVehicles.map((v) => {
          if (v.linkedStayId === id) {
            unlinkedCount += 1;
            return { ...v, linkedStayId: null };
          }
          return v;
        });
        const nextGuides = prev.partnerGuides.map((g) =>
          g.linkedStayId === id ? { ...g, linkedStayId: null } : g
        );
        return {
          ...prev,
          hostListings: prev.hostListings.filter((l) => l.id !== id),
          partnerVehicles: nextVehicles,
          partnerGuides: nextGuides,
          wishlistIds: prev.wishlistIds.filter((wid) => wid !== id),
        };
      });
      showToast(
        unlinkedCount > 0
          ? `Stay deleted · ${unlinkedCount} ride(s) unlinked to city-wide`
          : 'Stay deleted'
      );
    },
    [persist, showToast]
  );

  const savePartnerVehicle = useCallback(
    (input: Omit<PartnerVehicleRecord, 'id' | 'createdAt'> & { id?: string }): PartnerVehicleRecord => {
      const record: PartnerVehicleRecord = {
        ...input,
        id: input.id || generateId('pv'),
        createdAt: new Date().toISOString(),
        registrationPlate: input.registrationPlate.toUpperCase(),
        dailyRatePaise: Math.trunc(input.dailyRatePaise),
        securityDepositPaise: Math.trunc(input.securityDepositPaise),
      };
      persist((prev) => {
        const exists = prev.partnerVehicles.some((v) => v.id === record.id);
        return {
          ...prev,
          partnerVehicles: exists
            ? prev.partnerVehicles.map((v) => (v.id === record.id ? record : v))
            : [record, ...prev.partnerVehicles],
        };
      });
      showToast(input.id ? 'Vehicle updated' : 'Vehicle saved');
      return record;
    },
    [persist, showToast]
  );

  const togglePartnerVehicleStatus = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        partnerVehicles: prev.partnerVehicles.map((v) =>
          v.id === id ? { ...v, status: nextStatus(v.status) } : v
        ),
      }));
    },
    [persist]
  );

  const deletePartnerVehicle = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        partnerVehicles: prev.partnerVehicles.filter((v) => v.id !== id),
      }));
      showToast('Vehicle deleted');
    },
    [persist, showToast]
  );

  const savePartnerGuide = useCallback(
    (input: Omit<PartnerGuideRecord, 'id' | 'createdAt'> & { id?: string }): PartnerGuideRecord => {
      const record: PartnerGuideRecord = {
        ...input,
        id: input.id || generateId('pg'),
        createdAt: new Date().toISOString(),
      };
      persist((prev) => {
        const exists = prev.partnerGuides.some((g) => g.id === record.id);
        return {
          ...prev,
          partnerGuides: exists
            ? prev.partnerGuides.map((g) => (g.id === record.id ? record : g))
            : [record, ...prev.partnerGuides],
        };
      });
      showToast(input.id ? 'Guide updated' : 'Guide published');
      return record;
    },
    [persist, showToast]
  );

  const togglePartnerGuideStatus = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        partnerGuides: prev.partnerGuides.map((g) =>
          g.id === id ? { ...g, status: nextStatus(g.status) } : g
        ),
      }));
    },
    [persist]
  );

  const deletePartnerGuide = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        partnerGuides: prev.partnerGuides.filter((g) => g.id !== id),
      }));
      showToast('Guide deleted');
    },
    [persist, showToast]
  );

  // Grounded Ask Me engine (strictly live catalog + partner-live entries, zero hallucinations)
  const sendAskQuery = useCallback(
    (rawQuery: string): AskMeMessage => {
      const query = rawQuery.trim();
      const q = query.toLowerCase();

      const userMsg: AskMeMessage = {
        id: generateId('msg'),
        role: 'user',
        text: query,
        timestamp: new Date().toISOString(),
      };

      const cityMatch = ['goa', 'manali', 'jaipur', 'udaipur', 'coorg'].find((c) => q.includes(c));
      const wantsRide = /scoot|bike|ride|car|thar|activa|enfield|vehicle|drive|500/.test(q);
      const wantsGuide = /food|eat|dining|thali|spot|visit|do|experience|walk|fort|ghat|coffee/.test(q);
      const wantsStay = /stay|villa|cabin|haveli|suite|estate|bungalow|night|room|hotel/.test(q) || (!wantsRide && !wantsGuide);
      const under500 = q.includes('500') || q.includes('budget') || q.includes('cheap');

      const cards: AskMeCard[] = [];

      if (wantsStay) {
        const matchedStays = allStays
          .filter((s) => {
            if (cityMatch && s.cityName.toLowerCase() !== cityMatch) return false;
            if (q.includes('scooty') && !s.hasHostRide && !s.categories.includes('WITH_SCOOTY')) return false;
            if (q.includes('heritage') && !s.categories.includes('HERITAGE')) return false;
            if (q.includes('beach') && !s.categories.includes('BEACHFRONT')) return false;
            if (q.includes('hill') && !s.categories.includes('HILL_RETREAT')) return false;
            return true;
          })
          .slice(0, 2);

        matchedStays.forEach((s) => {
          cards.push({
            kind: 'STAY',
            id: s.id,
            title: s.title,
            subtitle: `${s.cityName} · ${s.bedrooms} BR · ${s.hasHostRide ? 'Ride at stay' : s.propertyType}`,
            priceLabel: `${formatPaiseInr(s.nightlyPricePaise)}/night`,
            image: s.photos[0],
            cityName: s.cityName,
          });
        });
      }

      if (wantsRide || q.includes('scooty') || q.includes('with a scooty')) {
        const matchedVehicles = allVehicles
          .filter((v) => {
            if (cityMatch && v.cityName.toLowerCase() !== cityMatch) return false;
            if (under500 && v.dailyRatePaise > 50000) return false;
            if (q.includes('car') && v.vehicleType !== 'CAR') return false;
            if (q.includes('scoot') && v.vehicleType !== 'SCOOTER') return false;
            return true;
          })
          .slice(0, 2);

        matchedVehicles.forEach((v) => {
          cards.push({
            kind: 'RIDE',
            id: v.id,
            title: v.title,
            subtitle: `${v.cityName} · ${v.linkedStayId ? "Host's ride" : `Yellow-plate ${v.registrationPlate}`}`,
            priceLabel: `${formatPaiseInr(v.dailyRatePaise)}/day`,
            image: v.photos[0],
            cityName: v.cityName,
          });
        });
      }

      if (wantsGuide) {
        const matchedGuides = allGuides
          .filter((g) => (cityMatch ? g.cityName.toLowerCase() === cityMatch : true))
          .slice(0, 2);

        matchedGuides.forEach((g) => {
          cards.push({
            kind: 'ATTRACTION',
            id: g.id,
            title: g.title,
            subtitle: `${g.cityName} · ${g.categoryLabel}`,
            priceLabel: formatRupeesInr(g.priceRupees),
            image: g.photo,
            cityName: g.cityName,
          });
        });
      }

      const cityLabel = cityMatch ? cityMatch[0].toUpperCase() + cityMatch.slice(1) : 'India';
      const replyText =
        cards.length > 0
          ? `Here are ${cards.length} verified live matches${cityMatch ? ` in ${cityLabel}` : ''} from Hopstay's catalog. Tap any card to open full details.`
          : `I couldn't find an exact live listing for "${query}". Try searching Goa, Manali, Jaipur, Udaipur, or Coorg — I never invent listings.`;

      const assistantMsg: AskMeMessage = {
        id: generateId('msg'),
        role: 'assistant',
        text: replyText,
        cards,
        followUps: cityMatch
          ? [`Yellow-plate rides in ${cityLabel}`, `Local dining in ${cityLabel}`, 'Show all destinations']
          : ['Stay in Goa with a scooty', 'Mountain cabin in Manali', 'Coorg coffee estate'],
        timestamp: new Date().toISOString(),
      };

      setAskMessages((prev) => [...prev, userMsg, assistantMsg]);
      return assistantMsg;
    },
    [allGuides, allStays, allVehicles]
  );

  const resetAskChat = useCallback(() => {
    setAskMessages([makeInitialAskMessage()]);
  }, []);

  const openLightbox = useCallback((photos: ImageRef[], initialIndex = 0, title?: string) => {
    setLightbox({ visible: true, photos, initialIndex, title });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox((prev) => ({ ...prev, visible: false }));
  }, []);

  const currentRoute = routeStack[routeStack.length - 1] ?? { name: 'TABS' };

  const value: HopstayContextValue = {
    hydrated,
    data,
    profile: data.profile,
    authPromptVisible,
    openAuthPrompt,
    closeAuthPrompt,
    isPartnerMode,
    enterPartnerMode,
    exitPartnerMode,
    activeTab,
    setActiveTab,
    partnerTab,
    setPartnerTab,
    routeStack,
    currentRoute,
    pushRoute,
    goBack,
    exploreMode,
    setExploreMode,
    selectedCategory,
    setSelectedCategory,
    searchFilter,
    setSearchFilter,
    searchModalOpen,
    setSearchModalOpen,
    allStays,
    allVehicles,
    allGuides,
    signInWithPhone,
    continueAsGuest,
    updateDisplayName,
    updateProfile,
    verifyMaskedKyc,
    verifyDrivingLicence,
    signOut,
    deleteAccountAndReset,
    toggleWishlist,
    recordViewedStay,
    isWishlisted,
    isStayDateConflict,
    createStayBooking,
    cancelStayBooking,
    updateStayBookingStatus,
    createVehicleBooking,
    cancelVehicleBooking,
    updateVehicleBookingStatus,
    submitReview,
    sendChatMessage,
    toggleBlockedDate,
    setPartnerFocus,
    saveHostListing,
    toggleHostListingStatus,
    deleteHostListing,
    savePartnerVehicle,
    togglePartnerVehicleStatus,
    deletePartnerVehicle,
    savePartnerGuide,
    togglePartnerGuideStatus,
    deletePartnerGuide,
    askMessages,
    sendAskQuery,
    resetAskChat,
    lightbox,
    openLightbox,
    closeLightbox,
    toastMessage,
    showToast,
  };

  return <HopstayContext.Provider value={value}>{children}</HopstayContext.Provider>;
}

export function useHopstay(): HopstayContextValue {
  const ctx = useContext(HopstayContext);
  if (!ctx) throw new Error('useHopstay must be used inside HopstayProvider');
  return ctx;
}
