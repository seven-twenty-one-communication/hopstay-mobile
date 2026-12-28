import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistedAppData } from '../types/models';

const STORAGE_KEY = '@hopstay/persisted_app_data_v1';
const CURRENT_VERSION = 1;

/**
 * Spring Boot backend endpoint hook (leave blank for offline AsyncStorage mode).
 * When EXPO_PUBLIC_API_BASE_URL is configured, repository sync calls can target
 * the Java 21 Spring Boot REST API directly.
 */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || '';

export const EMPTY_APP_DATA: PersistedAppData = {
  version: CURRENT_VERSION,
  profile: null,
  wishlistIds: [],
  bookings: [],
  vehicleEnquiries: [],
  hostListings: [],
  partnerFocus: 'UNSET',
  partnerVehicles: [],
  partnerGuides: [],
  reviews: [],
  messages: [],
  blockedDatesByStay: {},
};

function sanitizePersistedData(raw: Partial<PersistedAppData> | null | undefined): PersistedAppData {
  if (!raw || typeof raw !== 'object') return { ...EMPTY_APP_DATA };
  return {
    version: CURRENT_VERSION,
    profile: raw.profile && typeof raw.profile === 'object' ? raw.profile : null,
    wishlistIds: Array.isArray(raw.wishlistIds) ? raw.wishlistIds : [],
    bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
    vehicleEnquiries: Array.isArray(raw.vehicleEnquiries) ? raw.vehicleEnquiries : [],
    hostListings: Array.isArray(raw.hostListings) ? raw.hostListings : [],
    partnerFocus:
      raw.partnerFocus === 'STAYS' ||
      raw.partnerFocus === 'RIDES' ||
      raw.partnerFocus === 'BOTH' ||
      raw.partnerFocus === 'UNSET'
        ? raw.partnerFocus
        : 'UNSET',
    partnerVehicles: Array.isArray(raw.partnerVehicles) ? raw.partnerVehicles : [],
    partnerGuides: Array.isArray(raw.partnerGuides) ? raw.partnerGuides : [],
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    blockedDatesByStay:
      raw.blockedDatesByStay && typeof raw.blockedDatesByStay === 'object'
        ? raw.blockedDatesByStay
        : {},
  };
}

export const hopstayRepository = {
  async load(): Promise<PersistedAppData> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (!json) return { ...EMPTY_APP_DATA };
      const parsed = JSON.parse(json) as Partial<PersistedAppData>;
      return sanitizePersistedData(parsed);
    } catch {
      return { ...EMPTY_APP_DATA };
    }
  },

  async save(data: PersistedAppData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage failure must never crash the UI
    }
  },

  async resetAll(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore removal error
    }
  },
};
