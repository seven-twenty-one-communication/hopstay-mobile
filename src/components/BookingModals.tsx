import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  IdCard,
  Landmark,
  Loader2,
  Lock,
  Printer,
  Send,
  ShieldCheck,
  Smartphone,
  Star,
  X,
} from "lucide-react";
import {
  BookingRecord,
  ChatMessage,
  DlClass,
  KycDocType,
  PaymentMethod,
  VehicleEnquiryRecord,
} from "../models/types";
import { formatPaiseInr, formatPassDate } from "../utils/money";

/* ==================== DIGILOCKER KYC + DRIVING LICENCE SHEET ==================== */
export function DigiLockerKycSheet({
  requireDrivingLicence = false,
  requiredVehicleClass = "BOTH",
  initialKycVerified = false,
  initialDlVerified = false,
  onComplete,
  onClose,
}: {
  requireDrivingLicence?: boolean;
  requiredVehicleClass?: DlClass;
  initialKycVerified?: boolean;
  initialDlVerified?: boolean;
  onComplete: (result: {
    docType: KycDocType;
    kycMaskedRef: string;
    dlMaskedRef?: string;
    dlClass?: DlClass;
  }) => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<"DOC" | "OTP" | "DL">(
    initialKycVerified && requireDrivingLicence && !initialDlVerified ? "DL" : "DOC",
  );
  const [docType, setDocType] = useState<KycDocType>("AADHAAR");
  const [last4, setLast4] = useState("4821");
  const [otp, setOtp] = useState("");
  const [consent, setConsent] = useState(true);
  const [dlNumber, setDlNumber] = useState("MH01 20210048291");
  const [dlClass, setDlClass] = useState<DlClass>(requiredVehicleClass);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const maskedRef = `DL-${docType.slice(0, 3)}-XXXX-${(last4.replace(/\D/g, "").slice(-4) || "4821").padStart(4, "0")}`;

  const finishWithDl = () => {
    const clean = dlNumber.replace(/\s+/g, "").toUpperCase();
    if (clean.length < 8) {
      setError("Enter a valid Driving Licence number.");
      return;
    }
    setError(null);
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      onComplete({
        docType,
        kycMaskedRef: maskedRef,
        dlMaskedRef: `${clean.slice(0, 4)}-XXXX-${clean.slice(-4)}`,
        dlClass,
      });
    }, 650);
  };

  const verifyOtp = () => {
    if (!consent) {
      setError("Consent is required to fetch masked verification status.");
      return;
    }
    if (!/^\d{4}(\d{2})?$/.test(otp)) {
      setError("Enter a 4- or 6-digit OTP (e.g. 123456).");
      return;
    }
    setError(null);
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      if (requireDrivingLicence && !initialDlVerified) {
        setStep("DL");
      } else {
        onComplete({ docType, kycMaskedRef: maskedRef });
      }
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="DigiLocker verification"
    >
      <div
        className="animate-slide-up w-full max-w-[460px] rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E0BFB9] @min-[640px]:hidden" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#AEEECB] text-[#2C694E]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">
                {step === "DL" ? "Driving Licence Check" : "DigiLocker Verification"}
              </h2>
              <p className="text-[11px] font-medium text-[#58413C]">
                Required before booking · masked status only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close DigiLocker verification"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5 text-[#1B1C1A]" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {step === "DOC" ? (
            <>
              <p className="text-xs leading-relaxed text-[#58413C]">
                Hopstay uses DigiLocker to verify your identity without storing raw Aadhaar or document scans.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["AADHAAR", "Aadhaar"],
                    ["PASSPORT", "Passport"],
                    ["VOTER_ID", "Voter ID"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDocType(key)}
                    className={`min-h-[44px] rounded-[12px] border text-xs font-semibold transition-colors ${
                      docType === key
                        ? "border-[#2C694E] bg-[#AEEECB]/55 text-[#1B1C1A]"
                        : "border-[#E0BFB9] bg-[#FBF9F6] text-[#58413C]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#1B1C1A]">
                  Last 4 digits (demo reference)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={last4}
                  onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm outline-none focus:border-[#2C694E]"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("OTP");
                }}
                className="min-h-[48px] w-full rounded-full bg-[#2C694E] px-5 text-sm font-semibold text-white hover:opacity-95"
              >
                Continue to DigiLocker OTP
              </button>
            </>
          ) : null}

          {step === "OTP" ? (
            <>
              <div className="rounded-[12px] bg-[#F5F3F0] p-3 text-xs text-[#58413C]">
                Simulated DigiLocker OTP sent for <strong className="font-mono-tabular text-[#1B1C1A]">{maskedRef}</strong>. Enter <strong className="font-mono-tabular">123456</strong> to verify.
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                data-testid="digilocker-otp-input"
                className="h-12 w-full rounded-[12px] border border-[#2C694E] bg-[#FBF9F6] text-center font-mono-tabular text-xl font-bold tracking-[0.35em] text-[#1B1C1A] outline-none"
              />
              <label className="flex items-start gap-2 text-xs text-[#58413C]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-[#2C694E]"
                />
                <span>
                  I consent to share only my masked verification status with Hopstay and my host/rental partner.
                </span>
              </label>
              {error ? (
                <p className="rounded-[10px] bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
                  {error}
                </p>
              ) : null}
              <button
                type="button"
                disabled={verifying}
                onClick={verifyOtp}
                data-testid="digilocker-verify-btn"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2C694E] px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                <span>{verifying ? "Verifying with DigiLocker..." : "Verify identity"}</span>
              </button>
            </>
          ) : null}

          {step === "DL" ? (
            <>
              <div className="flex items-center gap-2 rounded-[12px] bg-[#AEEECB]/55 px-3 py-2 text-xs font-semibold text-[#316E52]">
                <IdCard className="h-4 w-4 shrink-0" />
                <span>Identity verified · Add valid Indian Driving Licence</span>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#1B1C1A]">Driving Licence number</span>
                <input
                  type="text"
                  value={dlNumber}
                  onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
                  placeholder="MH01 20210048291"
                  className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm outline-none focus:border-[#2C694E]"
                />
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["MCWG", "2-Wheeler"],
                    ["LMV", "4-Wheeler"],
                    ["BOTH", "Both"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDlClass(key)}
                    className={`min-h-[40px] rounded-[10px] border text-xs font-semibold ${
                      dlClass === key
                        ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                        : "border-[#E0BFB9] bg-[#FBF9F6] text-[#58413C]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {error ? (
                <p className="rounded-[10px] bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
                  {error}
                </p>
              ) : null}
              <button
                type="button"
                disabled={verifying}
                onClick={finishWithDl}
                data-testid="digilocker-dl-verify-btn"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2C694E] px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                <span>{verifying ? "Fetching DL status..." : "Verify Driving Licence"}</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ==================== RAZORPAY-STYLE PAYMENT SHEET ==================== */
export function PaymentSheet({
  title,
  subtitle,
  amountPaise,
  onPaid,
  onClose,
}: {
  title: string;
  subtitle: string;
  amountPaise: number;
  onPaid: (method: PaymentMethod) => void;
  onClose: () => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState("aarav@okhdfcbank");
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onPaid(method);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={processing ? undefined : onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Hopstay secure checkout payment"
    >
      <div
        className="animate-slide-up w-full max-w-[460px] rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E0BFB9] @min-[640px]:hidden" />
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2C694E]">
              <Lock className="h-3.5 w-3.5" />
              Simulated Secure Checkout
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#1B1C1A]">{title}</h2>
            <p className="text-xs text-[#58413C]">{subtitle}</p>
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            aria-label="Close payment"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {(
            [
              ["UPI", "UPI (GPay · PhonePe · Paytm)", Smartphone],
              ["CARD", "Credit / Debit Card (RuPay · Visa · MC)", CreditCard],
              ["NETBANKING", "Netbanking (HDFC · ICICI · SBI · Axis)", Landmark],
            ] as const
          ).map(([key, label, Icon]) => {
            const active = method === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMethod(key)}
                className={`flex min-h-[52px] w-full items-center gap-3 rounded-[14px] border px-4 text-left text-sm font-semibold transition-colors ${
                  active
                    ? "border-[#A6331B] bg-[#FDDBD4]/35 text-[#1B1C1A]"
                    : "border-[#E0BFB9] bg-[#FBF9F6] text-[#58413C]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{label}</span>
                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    active ? "border-[#A6331B] bg-[#A6331B]" : "border-[#C4ABA5]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {method === "UPI" ? (
          <label className="mt-3 block space-y-1">
            <span className="text-xs font-semibold text-[#1B1C1A]">UPI ID</span>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm outline-none focus:border-[#A6331B]"
            />
          </label>
        ) : null}

        <button
          type="button"
          disabled={processing}
          onClick={handlePay}
          data-testid="payment-sheet-pay-btn"
          className="mt-5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31] disabled:opacity-65"
        >
          {processing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Processing payment...</span>
            </>
          ) : (
            <span>Pay {formatPaiseInr(amountPaise)} now</span>
          )}
        </button>
        <p className="mt-2.5 text-center text-[11px] text-[#58413C]">
          No real money is charged. Swap with Razorpay SDK once live APIs are connected.
        </p>
      </div>
    </div>
  );
}

/* ==================== GST TAX INVOICE MODAL ==================== */
export function TaxInvoiceModal({
  stayBooking,
  rideBooking,
  onClose,
}: {
  stayBooking?: BookingRecord;
  rideBooking?: VehicleEnquiryRecord;
  onClose: () => void;
}) {
  const isStay = Boolean(stayBooking);
  const ref = stayBooking?.bookingRef ?? rideBooking?.bookingRef ?? "HOP";
  const createdAt = stayBooking?.createdAt ?? rideBooking?.createdAt ?? new Date().toISOString();
  const paymentRef = stayBooking?.paymentRef ?? rideBooking?.paymentRef ?? "PAY-DEMO";
  const paymentMethod = stayBooking?.paymentMethod ?? rideBooking?.paymentMethod ?? "UPI";

  const gstTotal = stayBooking ? stayBooking.gstPaise : 0;
  const cgst = Math.trunc(gstTotal / 2);
  const sgst = gstTotal - cgst;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tax invoice"
    >
      <div
        className="animate-slide-up max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#EAE2DE] pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#A6331B]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Tax Invoice</h2>
              <p className="font-mono-tabular text-[11px] text-[#58413C]">
                {ref} · {formatPassDate(createdAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs">
          <div className="flex justify-between gap-2 rounded-[12px] bg-[#F5F3F0] p-3">
            <div>
              <p className="font-bold text-[#1B1C1A]">Hopstay Hospitality Pvt. Ltd.</p>
              <p className="text-[#58413C]">SAC: {isStay ? "996311 (Short-term Stay)" : "996601 (Vehicle Rental)"}</p>
              <p className="font-mono-tabular text-[#58413C]">GSTIN: 27AABCH1234F1Z5 (Demo)</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-[#2C694E]">PAID ({paymentMethod})</p>
              <p className="font-mono-tabular text-[#58413C]">{paymentRef}</p>
            </div>
          </div>

          {stayBooking ? (
            <div className="space-y-2 border-b border-[#EAE2DE] pb-3">
              <p className="font-display text-sm font-bold text-[#1B1C1A]">
                {stayBooking.propertyTitle}
              </p>
              <p className="text-[#58413C]">
                {stayBooking.nights} night(s) · {stayBooking.guestsCount} guest(s) ·{" "}
                {formatPassDate(stayBooking.checkInDate)} → {formatPassDate(stayBooking.checkOutDate)}
              </p>
              <InvRow label="Accommodation base" val={formatPaiseInr(stayBooking.baseAmountPaise)} />
              <InvRow label="Cleaning fee" val={formatPaiseInr(stayBooking.cleaningFeePaise)} />
              <InvRow label="Service fee (5%)" val={formatPaiseInr(stayBooking.serviceFeePaise)} />
              {stayBooking.discountPaise ? (
                <InvRow
                  label={`Promo (${stayBooking.promoCode})`}
                  val={`-${formatPaiseInr(stayBooking.discountPaise)}`}
                />
              ) : null}
              <InvRow label={`CGST (${stayBooking.gstRatePercent / 2}%)`} val={formatPaiseInr(cgst)} />
              <InvRow label={`SGST (${stayBooking.gstRatePercent / 2}%)`} val={formatPaiseInr(sgst)} />
              <div className="flex justify-between pt-2 font-display text-sm font-bold text-[#1B1C1A]">
                <span>Total Paid</span>
                <span className="font-mono-tabular">{formatPaiseInr(stayBooking.totalAmountPaise)}</span>
              </div>
            </div>
          ) : rideBooking ? (
            <div className="space-y-2 border-b border-[#EAE2DE] pb-3">
              <p className="font-display text-sm font-bold text-[#1B1C1A]">
                {rideBooking.vehicleTitle} ({rideBooking.registrationPlate})
              </p>
              <p className="text-[#58413C]">
                {rideBooking.daysCount} day(s) · {formatPassDate(rideBooking.pickupDate)} →{" "}
                {formatPassDate(rideBooking.returnDate)}
              </p>
              <InvRow
                label="Rental charge"
                val={formatPaiseInr(rideBooking.dailyRatePaise * rideBooking.daysCount)}
              />
              {rideBooking.discountPaise ? (
                <InvRow
                  label={`Promo (${rideBooking.promoCode})`}
                  val={`-${formatPaiseInr(rideBooking.discountPaise)}`}
                />
              ) : null}
              <InvRow
                label="Refundable security deposit"
                val={formatPaiseInr(rideBooking.securityDepositPaise)}
              />
              <div className="flex justify-between pt-2 font-display text-sm font-bold text-[#1B1C1A]">
                <span>Total Charged</span>
                <span className="font-mono-tabular">
                  {formatPaiseInr(rideBooking.totalAmountPaise + rideBooking.securityDepositPaise)}
                </span>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => window.print()}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1B1C1A] px-5 text-sm font-semibold text-white"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function InvRow({ label, val }: { label: string; val: string }) {
  return (
    <div className="flex justify-between text-[#58413C]">
      <span>{label}</span>
      <span className="font-mono-tabular font-semibold text-[#1B1C1A]">{val}</span>
    </div>
  );
}

/* ==================== RATE & REVIEW MODAL ==================== */
export function ReviewModal({
  title,
  onSubmit,
  onClose,
}: {
  title: string;
  onSubmit: (rating: number, comment: string) => void;
  onClose: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Rate your experience"
    >
      <div
        className="animate-slide-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Rate & review</h2>
            <p className="text-xs text-[#58413C]">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} stars`}
              className="p-1.5"
            >
              <Star
                className={`h-8 w-8 ${n <= rating ? "fill-[#FDE047] text-[#1B1C1A]" : "text-[#E0BFB9]"}`}
              />
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was the cleanliness, host handover, and ride condition?"
          className="mt-4 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] p-3 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
        />

        <button
          type="button"
          onClick={() => onSubmit(rating, comment)}
          className="mt-4 min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
        >
          Submit review
        </button>
      </div>
    </div>
  );
}

/* ==================== IN-APP HOST <-> GUEST CHAT MODAL ==================== */
export function ChatModal({
  subjectTitle,
  viewerRole,
  messages,
  onSend,
  onClose,
}: {
  subjectTitle: string;
  viewerRole: "TRAVELLER" | "PARTNER";
  messages: ChatMessage[];
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const quickReplies =
    viewerRole === "TRAVELLER"
      ? ["What's the check-in process?", "Is the scooty available at arrival?", "Any parking on site?"]
      : ["Check-in gate code is 4412.", "Your ride is fueled and ready at the bay.", "Happy to help anytime!"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="In-app messages"
    >
      <div
        className="animate-slide-up flex max-h-[82vh] w-full max-w-[460px] flex-col rounded-t-[24px] bg-white @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EAE2DE] px-4 py-3">
          <div className="min-w-0">
            <h2 className="truncate font-display text-base font-bold text-[#1B1C1A]">
              {subjectTitle}
            </h2>
            <p className="text-[11px] text-[#58413C]">
              {viewerRole === "TRAVELLER" ? "Direct message with host / partner" : "Reply to guest"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#FBF9F6] p-4">
          {messages.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#58413C]">
              No messages yet. Send a quick question below.
            </p>
          ) : (
            messages.map((m) => {
              const mine = m.sender === viewerRole;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[82%] rounded-[16px] px-3.5 py-2 text-xs leading-relaxed ${
                      mine
                        ? "rounded-br-[4px] bg-[#1B1C1A] text-white"
                        : "rounded-bl-[4px] border border-[#EAE2DE] bg-white text-[#1B1C1A]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-[#EAE2DE] bg-white p-3">
          <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
            {quickReplies.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onSend(q)}
                className="shrink-0 rounded-full bg-[#F5F3F0] px-3 py-1.5 text-[11px] font-medium text-[#1B1C1A] hover:bg-[#E0BFB9]/50"
              >
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              className="min-h-[42px] flex-1 rounded-full border border-[#E0BFB9] bg-[#FBF9F6] px-4 text-sm outline-none focus:border-[#A6331B]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A6331B] text-white"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
