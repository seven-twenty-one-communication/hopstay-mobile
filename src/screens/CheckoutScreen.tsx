import React, { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { BookingRecord } from "../models/types";
import { useHopstay } from "../context/HopstayContext";
import { PhotoFrame } from "../components/Media";
import {
  addDays,
  calculateStayPricing,
  daysBetween,
  formatPassDate,
  formatPaiseInr,
  todayInIndia,
} from "../utils/money";

export function CheckoutScreen({
  stayId,
  checkIn: initialCheckIn,
  checkOut: initialCheckOut,
  guests: initialGuests,
}: {
  stayId: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}) {
  const { allStays, goBack, createStayBooking, selectTravellerTab } = useHopstay();
  const stay = allStays.find((s) => s.id === stayId);

  const today = todayInIndia();
  const [checkIn, setCheckIn] = useState(
    initialCheckIn && initialCheckIn >= today ? initialCheckIn : addDays(today, 2),
  );
  const [checkOut, setCheckOut] = useState(
    initialCheckOut && initialCheckOut > (initialCheckIn || today)
      ? initialCheckOut
      : addDays(today, 4),
  );
  const [guests, setGuests] = useState(initialGuests ?? 2);
  const [digilockerVerified, setDigilockerVerified] = useState(false);
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const nights = useMemo(() => Math.max(0, daysBetween(checkIn, checkOut)), [checkIn, checkOut]);
  const pricing = useMemo(
    () =>
      stay && nights > 0
        ? calculateStayPricing(stay.basePricePaise, stay.cleaningFeePaise, nights)
        : null,
    [nights, stay],
  );

  if (!stay) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FBF9F6] p-6 text-center">
        <p className="font-display text-lg font-bold text-[#1B1C1A]">Stay unavailable</p>
        <button
          type="button"
          onClick={goBack}
          className="mt-4 min-h-[48px] rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white"
        >
          Go back
        </button>
      </div>
    );
  }

  const handleConfirm = () => {
    if (checkIn < today) {
      setError("Check-in date cannot be in the past.");
      return;
    }
    if (nights < 1) {
      setError("Check-out must be at least 1 night after check-in.");
      return;
    }
    if (guests < 1 || guests > stay.maxGuests) {
      setError(`Guest count must be between 1 and ${stay.maxGuests}.`);
      return;
    }
    setError(null);
    const created = createStayBooking({
      stay,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guestsCount: guests,
      digilockerVerified,
    });
    if (created) setConfirmed(created);
  };

  return (
    <div className="min-h-screen bg-[#FBF9F6] pb-28">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[680px] items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <ArrowLeft className="h-5 w-5 text-[#1B1C1A]" />
          </button>
          <h1 className="font-display text-base font-bold text-[#1B1C1A]">Checkout</h1>
          <Lock className="h-4 w-4 text-[#58413C]" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-5 px-4 pt-4">
        {/* Stay summary card */}
        <div className="flex gap-3 rounded-[16px] border border-[#E0BFB9] bg-white p-3">
          <PhotoFrame
            src={stay.photos[0]}
            alt={stay.title}
            className="h-24 w-28 shrink-0 rounded-[12px]"
          />
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <p className="text-xs font-medium text-[#2C694E]">{stay.trustBadge}</p>
            <h2 className="truncate font-display text-base font-bold text-[#1B1C1A]">
              {stay.title}
            </h2>
            <p className="truncate text-xs text-[#58413C]">{stay.locationLabel}</p>
            <p className="mt-1 font-mono-tabular text-sm font-bold text-[#1B1C1A]">
              {formatPaiseInr(stay.basePricePaise)} / night
            </p>
          </div>
        </div>

        {confirmed ? (
          <div
            data-testid="stay-booking-confirmed"
            className="space-y-4 rounded-[20px] bg-[#1B1C1A] p-5 text-white"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-[#AEEECB] px-2.5 py-1 text-[11px] font-bold text-[#316E52]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              CONFIRMED
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold">You're booked!</h3>
              <p className="mt-0.5 font-mono-tabular text-sm text-white/80">
                {confirmed.bookingRef} · {formatPassDate(confirmed.checkInDate)} →{" "}
                {formatPassDate(confirmed.checkOutDate)}
              </p>
            </div>
            <div className="flex justify-between border-t border-white/15 pt-3 text-sm">
              <span className="text-white/75">Total paid ({confirmed.nights} nights)</span>
              <span className="font-mono-tabular font-bold">
                {formatPaiseInr(confirmed.totalAmountPaise)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => selectTravellerTab("trips")}
              className="min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              View travel pass in Trips
            </button>
          </div>
        ) : (
          <>
            {/* Schedule inputs */}
            <section className="space-y-4 rounded-[16px] border border-[#E0BFB9] bg-white p-4">
              <h3 className="font-display text-base font-bold text-[#1B1C1A]">Your trip</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-[#1B1C1A]">Check-in</span>
                  <input
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                  />
                </label>
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-[#1B1C1A]">Check-out</span>
                  <input
                    type="date"
                    min={addDays(checkIn, 1)}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                  />
                </label>
              </div>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-[#1B1C1A]">
                  Guests (max {stay.maxGuests})
                </span>
                <input
                  type="number"
                  min={1}
                  max={stay.maxGuests}
                  value={guests}
                  onChange={(e) =>
                    setGuests(
                      Math.max(1, Math.min(stay.maxGuests, parseInt(e.target.value || "1", 10))),
                    )
                  }
                  className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                />
              </label>
            </section>

            {/* DigiLocker KYC placeholder hook */}
            <section className="rounded-[16px] border border-[#E0BFB9] bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#AEEECB] text-[#2C694E]">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#1B1C1A]">
                      Optional DigiLocker KYC check
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#58413C]">
                      Faster check-in without uploading paper IDs. Hopstay stores masked
                      verification status only — never raw Aadhaar numbers.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDigilockerVerified((v) => !v)}
                  className={`min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    digilockerVerified
                      ? "bg-[#2C694E] text-white"
                      : "border border-[#E0BFB9] bg-[#FBF9F6] text-[#1B1C1A]"
                  }`}
                >
                  {digilockerVerified ? "Verified" : "Link ID"}
                </button>
              </div>
              {digilockerVerified ? (
                <p className="mt-2 font-mono-tabular text-xs font-medium text-[#316E52]">
                  Status: VERIFIED_MASKED · Ref: DL-XXXX-4821
                </p>
              ) : null}
            </section>

            {/* Itemized server-style paise breakdown */}
            {pricing ? (
              <section className="space-y-2.5 rounded-[16px] border border-[#E0BFB9] bg-white p-4">
                <h3 className="font-display text-base font-bold text-[#1B1C1A]">
                  Price details
                </h3>
                <Row
                  label={`${formatPaiseInr(stay.basePricePaise)} × ${pricing.nights} night${pricing.nights === 1 ? "" : "s"}`}
                  value={formatPaiseInr(pricing.baseAmountPaise)}
                />
                <Row label="Cleaning fee" value={formatPaiseInr(pricing.cleaningFeePaise)} />
                <Row
                  label="Service fee (5%)"
                  value={formatPaiseInr(pricing.serviceFeePaise)}
                />
                <Row
                  label={`GST (${pricing.gstRatePercent}% slab)`}
                  value={formatPaiseInr(pricing.gstPaise)}
                />
                <div className="flex justify-between border-t border-[#EAE2DE] pt-3 text-base font-bold text-[#1B1C1A]">
                  <span>Total (INR)</span>
                  <span className="font-mono-tabular">
                    {formatPaiseInr(pricing.totalAmountPaise)}
                  </span>
                </div>
                <p className="text-[11px] text-[#58413C]">
                  Slab rule: 12% GST for nightly tariff ≤ ₹7,500 · 18% GST above ₹7,500.
                </p>
              </section>
            ) : null}

            {error ? (
              <p className="rounded-[12px] bg-[#FFDAD6] px-4 py-3 text-xs font-medium text-[#BA1A1A]">
                {error}
              </p>
            ) : null}
          </>
        )}
      </main>

      {!confirmed && pricing ? (
        <div className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-[#E0BFB9] bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex min-h-[76px] w-full max-w-[680px] items-center justify-between gap-4 px-4 py-2.5">
            <div>
              <p className="font-mono-tabular text-lg font-bold text-[#1B1C1A]">
                {formatPaiseInr(pricing.totalAmountPaise)}
              </p>
              <p className="text-xs text-[#58413C]">
                {pricing.nights} night{pricing.nights === 1 ? "" : "s"} · incl. GST
              </p>
            </div>
            <button
              type="button"
              data-testid="checkout-confirm-btn"
              onClick={handleConfirm}
              className="min-h-[48px] shrink-0 rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Confirm booking
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm text-[#58413C]">
      <span>{label}</span>
      <span className="font-mono-tabular font-semibold text-[#1B1C1A]">{value}</span>
    </div>
  );
}
