/**
 * All monetary arithmetic in Hopstay MUST use integer paise (1 INR = 100 paise).
 * Zero floating-point currency storage or calculations.
 */

export function formatPaiseInr(paise: number): string {
  const safe = Math.trunc(Number.isFinite(paise) ? paise : 0);
  const rupees = Math.trunc(safe / 100);
  const remainder = Math.abs(safe % 100);
  const rupeeStr = rupees.toLocaleString("en-IN");
  if (remainder === 0) return `₹${rupeeStr}`;
  return `₹${rupeeStr}.${String(remainder).padStart(2, "0")}`;
}

export function rupeesInputToPaise(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  return parseInt(digits, 10) * 100;
}

export function paiseToRupeesString(paise: number): string {
  return String(Math.trunc(paise / 100));
}

export interface StayPriceBreakdown {
  nights: number;
  baseAmountPaise: number;
  cleaningFeePaise: number;
  serviceFeePaise: number;
  gstRatePercent: 12 | 18;
  gstPaise: number;
  totalAmountPaise: number;
}

/**
 * Server-style stay pricing breakdown in integer paise:
 * - baseAmountPaise = basePricePaise * nights
 * - serviceFeePaise = 5% of (baseAmountPaise + cleaningFeePaise)
 * - gstRatePercent = 12% for nightly tariff <= ₹7,500 (750000 paise), 18% above ₹7,500
 *   (Section 9(5) Indian hospitality GST slab spec)
 */
export function calculateStayPricing(
  basePricePaise: number,
  cleaningFeePaise: number,
  nights: number,
): StayPriceBreakdown {
  const safeNights = Math.max(1, Math.trunc(nights));
  const safeBase = Math.trunc(basePricePaise);
  const safeCleaning = Math.trunc(cleaningFeePaise);
  const baseAmountPaise = safeBase * safeNights;
  const subtotal = baseAmountPaise + safeCleaning;
  const serviceFeePaise = Math.trunc((subtotal * 5) / 100);
  const gstRatePercent: 12 | 18 = safeBase > 750000 ? 18 : 12;
  const gstPaise = Math.trunc((subtotal * gstRatePercent) / 100);
  const totalAmountPaise = subtotal + serviceFeePaise + gstPaise;

  return {
    nights: safeNights,
    baseAmountPaise,
    cleaningFeePaise: safeCleaning,
    serviceFeePaise,
    gstRatePercent,
    gstPaise,
    totalAmountPaise,
  };
}

export function calculateRidePricing(
  dailyRatePaise: number,
  securityDepositPaise: number,
  daysCount: number,
): {
  daysCount: number;
  rentalAmountPaise: number;
  securityDepositPaise: number;
  payableNowPaise: number;
} {
  const safeDays = Math.min(30, Math.max(1, Math.trunc(daysCount)));
  const rentalAmountPaise = Math.trunc(dailyRatePaise) * safeDays;
  const safeDeposit = Math.trunc(securityDepositPaise);
  return {
    daysCount: safeDays,
    rentalAmountPaise,
    securityDepositPaise: safeDeposit,
    payableNowPaise: rentalAmountPaise + safeDeposit,
  };
}

export function todayInIndia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function addDays(isoDate: string, days: number): string {
  const base = Date.parse(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(base)) return isoDate;
  return new Date(base + days * 86400000).toISOString().slice(0, 10);
}

export function daysBetween(startIso: string, endIso: string): number {
  const s = Date.parse(`${startIso}T00:00:00Z`);
  const e = Date.parse(`${endIso}T00:00:00Z`);
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 0;
  return Math.trunc((e - s) / 86400000);
}

export function formatShortDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export function formatPassDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function generateBookingRef(prefix: "HOP" | "RID"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function generateHandoverOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function generatePaymentRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PAY-${code}`;
}

export interface PromoResult {
  valid: boolean;
  code: string | null;
  discountPaise: number;
  message: string;
}

export function evaluateStayPromo(
  rawCode: string,
  baseAmountPaise: number,
  nights: number,
): PromoResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, code: null, discountPaise: 0, message: "" };
  if (code === "HOPFIRST") {
    if (baseAmountPaise < 400000) {
      return { valid: false, code: null, discountPaise: 0, message: "HOPFIRST needs ₹4,000+ stay subtotal." };
    }
    return { valid: true, code, discountPaise: 50000, message: "₹500 off first stay applied." };
  }
  if (code === "STAYWEEK") {
    if (nights < 3) {
      return { valid: false, code: null, discountPaise: 0, message: "STAYWEEK applies on 3+ night stays." };
    }
    const discountPaise = Math.trunc((baseAmountPaise * 8) / 100);
    return { valid: true, code, discountPaise, message: "8% weekly stay discount applied." };
  }
  return { valid: false, code: null, discountPaise: 0, message: "Invalid code. Try HOPFIRST or STAYWEEK." };
}

export function evaluateRidePromo(rawCode: string, rentalAmountPaise: number): PromoResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, code: null, discountPaise: 0, message: "" };
  if (code === "RIDE10") {
    const discountPaise = Math.min(30000, Math.trunc((rentalAmountPaise * 10) / 100));
    return { valid: true, code, discountPaise, message: "10% ride discount (up to ₹300) applied." };
  }
  return { valid: false, code: null, discountPaise: 0, message: "Invalid code. Try RIDE10." };
}

export function datesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && startB < endA;
}

export function enumerateNights(checkIn: string, checkOut: string): string[] {
  const out: string[] = [];
  const total = daysBetween(checkIn, checkOut);
  for (let i = 0; i < total; i += 1) {
    out.push(addDays(checkIn, i));
  }
  return out;
}

export function calculateStayRefundPaise(totalAmountPaise: number, checkInDate: string): {
  percent: 100 | 50;
  refundPaise: number;
  label: string;
} {
  const daysAway = daysBetween(todayInIndia(), checkInDate);
  if (daysAway >= 2) {
    return { percent: 100, refundPaise: totalAmountPaise, label: "100% free cancellation refund" };
  }
  return {
    percent: 50,
    refundPaise: Math.trunc(totalAmountPaise / 2),
    label: "50% refund (within 48 hrs of check-in)",
  };
}

