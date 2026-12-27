/**
 * Zero-float integer paise math & Indian locale formatting.
 * All currency values inside Hopstay are strictly integer paise.
 */

export function rupeesToPaise(rupees: number): number {
  return Math.max(0, Math.round(rupees) * 100);
}

export function paiseToRupeesRounded(paise: number): number {
  return Math.round(Math.trunc(paise) / 100);
}

export function formatPaiseInr(paise: number, showDecimals = false): string {
  const safePaise = Math.trunc(paise);
  const absPaise = Math.abs(safePaise);
  const rupees = Math.floor(absPaise / 100);
  const remPaise = absPaise % 100;
  const sign = safePaise < 0 ? '-' : '';
  const formattedRupees = formatIndianInteger(rupees);
  if (showDecimals) {
    return `${sign}₹${formattedRupees}.${String(remPaise).padStart(2, '0')}`;
  }
  return `${sign}₹${formattedRupees}`;
}

export function formatRupeesInr(rupees: number): string {
  const rounded = Math.round(rupees);
  if (rounded <= 0) return 'Free';
  return `₹${formatIndianInteger(rounded)}`;
}

function formatIndianInteger(value: number): string {
  const str = String(Math.abs(Math.trunc(value)));
  if (str.length <= 3) return str;
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${grouped},${last3}`;
}

export interface StayPriceBreakdown {
  nights: number;
  baseAmountPaise: number;
  cleaningFeePaise: number;
  serviceFeePaise: number;
  gstSlabPercent: 12 | 18;
  gstPaise: number;
  totalAmountPaise: number;
}

export function calculateStayPricing(
  nightlyPricePaise: number,
  cleaningFeePaise: number,
  nights: number
): StayPriceBreakdown {
  const safeNights = Math.max(1, Math.trunc(nights));
  const safeNightly = Math.trunc(nightlyPricePaise);
  const safeCleaning = Math.trunc(cleaningFeePaise);
  const baseAmountPaise = safeNightly * safeNights;
  const subtotal = baseAmountPaise + safeCleaning;
  // 5% platform service fee using integer math
  const serviceFeePaise = Math.round((subtotal * 5) / 100);
  // Indian GST slab: 12% for tariff <= ₹7,500/night (750000 paise), 18% above
  const gstSlabPercent: 12 | 18 = safeNightly > 750000 ? 18 : 12;
  const gstPaise = Math.round((subtotal * gstSlabPercent) / 100);
  const totalAmountPaise = subtotal + serviceFeePaise + gstPaise;
  return {
    nights: safeNights,
    baseAmountPaise,
    cleaningFeePaise: safeCleaning,
    serviceFeePaise,
    gstSlabPercent,
    gstPaise,
    totalAmountPaise,
  };
}

export function calculateRidePricing(
  dailyRatePaise: number,
  securityDepositPaise: number,
  days: number
): { days: number; rentalAmountPaise: number; securityDepositPaise: number; totalAmountPaise: number } {
  const safeDays = Math.min(30, Math.max(1, Math.trunc(days)));
  const rentalAmountPaise = Math.trunc(dailyRatePaise) * safeDays;
  const deposit = Math.trunc(securityDepositPaise);
  return {
    days: safeDays,
    rentalAmountPaise,
    securityDepositPaise: deposit,
    totalAmountPaise: rentalAmountPaise,
  };
}

export function todayIsoDate(): string {
  const now = new Date();
  return toIsoDate(now);
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return toIsoDate(dt);
}

export function diffDaysIso(startIso: string, endIso: string): number {
  const [y1, m1, d1] = startIso.split('-').map(Number);
  const [y2, m2, d2] = endIso.split('-').map(Number);
  const a = Date.UTC(y1 || 2026, (m1 || 1) - 1, d1 || 1);
  const b = Date.UTC(y2 || 2026, (m2 || 1) - 1, d2 || 1);
  return Math.max(1, Math.round((b - a) / 86400000));
}

function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(isoDate: string): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const [, m, d] = isoDate.split('-').map(Number);
  if (!m || !d) return isoDate;
  return `${d} ${months[m - 1] ?? ''}`;
}

export function generateBookingRef(prefix: 'HOP' | 'RID'): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 5; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}

export function generateHandoverOtp(): string {
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function isValidIndianPhone(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}
