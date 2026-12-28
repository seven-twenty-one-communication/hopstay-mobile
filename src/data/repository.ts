import { PersistedAppData } from "../models/types";

const STORAGE_KEY = "hopstay_persisted_app_data_v1";

export function createEmptyPersistedData(): PersistedAppData {
  return {
    profile: null,
    wishlistIds: [],
    bookings: [],
    vehicleEnquiries: [],
    hostListings: [],
    partnerFocus: "UNSET",
    partnerVehicles: [],
    partnerGuides: [],
    reviews: [],
    messages: [],
    blockedDatesByStay: {},
  };
}

/**
 * Local JSON persistence repository matching the backwards-compatible
 * PersistedAppData schema (ignoreUnknownKeys semantics via explicit defaults).
 * Ready to swap behind a Java 21 Spring Boot REST API adapter when VITE_API_BASE_URL is set.
 */
export const hopstayRepository = {
  load(): PersistedAppData {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyPersistedData();
      const parsed = JSON.parse(raw) as Partial<PersistedAppData>;
      return {
        profile: parsed.profile ?? null,
        wishlistIds: Array.isArray(parsed.wishlistIds) ? parsed.wishlistIds : [],
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        vehicleEnquiries: Array.isArray(parsed.vehicleEnquiries) ? parsed.vehicleEnquiries : [],
        hostListings: Array.isArray(parsed.hostListings) ? parsed.hostListings : [],
        partnerFocus:
          parsed.partnerFocus === "STAYS" ||
          parsed.partnerFocus === "RIDES" ||
          parsed.partnerFocus === "BOTH"
            ? parsed.partnerFocus
            : "UNSET",
        partnerVehicles: Array.isArray(parsed.partnerVehicles) ? parsed.partnerVehicles : [],
        partnerGuides: Array.isArray(parsed.partnerGuides) ? parsed.partnerGuides : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        blockedDatesByStay:
          parsed.blockedDatesByStay && typeof parsed.blockedDatesByStay === "object"
            ? parsed.blockedDatesByStay
            : {},
      };
    } catch {
      return createEmptyPersistedData();
    }
  },

  save(data: PersistedAppData): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage quota fallback: keep state in memory without crashing UI.
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  },
};
