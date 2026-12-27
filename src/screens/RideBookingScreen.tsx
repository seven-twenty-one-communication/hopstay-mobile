import React, { useMemo, useState } from "react";
import { ArrowLeft, Bike, Car, CheckCircle2, Home, ShieldCheck } from "lucide-react";
import { VehicleEnquiryRecord } from "../models/types";
import { useHopstay } from "../context/HopstayContext";
import { PhotoFrame } from "../components/Media";
import { YellowPlateBadge } from "../components/Cards";
import {
  addDays,
  calculateRidePricing,
  daysBetween,
  formatPassDate,
  formatPaiseInr,
  todayInIndia,
} from "../utils/money";

export function RideBookingScreen({
  vehicleId,
  initialType = "TWO_WHEELER",
  pickupDate: initialPickup,
  returnDate: initialReturn,
}: {
  vehicleId?: string;
  initialType?: "TWO_WHEELER" | "CAR";
  pickupDate?: string;
  returnDate?: string;
}) {
  const { allVehicles, goBack, createRideBooking, selectTravellerTab } = useHopstay();

  const initialVehicle = vehicleId ? allVehicles.find((v) => v.id === vehicleId) : undefined;
  const [group, setGroup] = useState<"TWO_WHEELER" | "CAR">(
    initialVehicle ? (initialVehicle.vehicleType === "CAR" ? "CAR" : "TWO_WHEELER") : initialType,
  );

  const filteredVehicles = useMemo(
    () =>
      allVehicles.filter((v) => (group === "CAR" ? v.vehicleType === "CAR" : v.vehicleType !== "CAR")),
    [allVehicles, group],
  );

  const [selectedId, setSelectedId] = useState<string>(
    initialVehicle?.id ?? filteredVehicles[0]?.id ?? "",
  );
  const selectedVehicle =
    filteredVehicles.find((v) => v.id === selectedId) ?? filteredVehicles[0] ?? null;

  const today = todayInIndia();
  const [pickupDate, setPickupDate] = useState(
    initialPickup && initialPickup >= today ? initialPickup : addDays(today, 1),
  );
  const [daysCount, setDaysCount] = useState(() => {
    if (initialPickup && initialReturn) {
      const diff = daysBetween(initialPickup, initialReturn);
      if (diff >= 1 && diff <= 30) return diff;
    }
    return 2;
  });
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState<VehicleEnquiryRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pricing = selectedVehicle
    ? calculateRidePricing(
        selectedVehicle.dailyRatePaise,
        selectedVehicle.securityDepositPaise,
        daysCount,
      )
    : null;

  const handleSubmit = () => {
    if (!selectedVehicle) return;
    if (!pickupDate || pickupDate < today) {
      setError("Pickup date must be today or later.");
      return;
    }
    if (daysCount < 1 || daysCount > 30) {
      setError("Rental duration must be between 1 and 30 days.");
      return;
    }
    setError(null);
    const created = createRideBooking({
      vehicle: selectedVehicle,
      pickupDate,
      daysCount,
      note: note.trim(),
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
          <h1 className="font-display text-base font-bold text-[#1B1C1A]">Book a ride</h1>
          <div className="w-11" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-5 px-4 pt-4">
        {/* Two-wheelers vs Self-drive cars */}
        <div className="grid grid-cols-2 gap-1 rounded-full bg-[#F5F3F0] p-1">
          <button
            type="button"
            onClick={() => {
              setGroup("TWO_WHEELER");
              setConfirmed(null);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors ${
              group === "TWO_WHEELER" ? "bg-[#1B1C1A] text-white" : "text-[#58413C]"
            }`}
          >
            <Bike className="h-4 w-4" />
            <span>Scooters & bikes</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGroup("CAR");
              setConfirmed(null);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors ${
              group === "CAR" ? "bg-[#1B1C1A] text-white" : "text-[#58413C]"
            }`}
          >
            <Car className="h-4 w-4" />
            <span>Self-drive cars</span>
          </button>
        </div>

        {/* Selectable vehicles rail */}
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
          {filteredVehicles.map((v) => {
            const active = selectedVehicle?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedId(v.id);
                  setConfirmed(null);
                }}
                className={`w-[210px] shrink-0 rounded-[14px] border p-3 text-left transition-colors ${
                  active
                    ? "border-[#A6331B] bg-[#FDDBD4]/35"
                    : "border-[#E0BFB9] bg-white hover:bg-[#F5F3F0]"
                }`}
              >
                <p className="truncate font-display text-sm font-bold text-[#1B1C1A]">{v.title}</p>
                <p className="mt-0.5 truncate text-xs text-[#58413C]">
                  {v.linkedStayTitle ? `Host's ride · ${v.linkedStayTitle}` : `Local vendor · ${v.registrationPlate}`}
                </p>
                <p className="mt-2 font-mono-tabular text-sm font-bold text-[#1B1C1A]">
                  {formatPaiseInr(v.dailyRatePaise)}
                  <span className="font-body text-xs font-normal text-[#58413C]"> / day</span>
                </p>
              </button>
            );
          })}
        </div>

        {selectedVehicle ? (
          <>
            {/* Selected Vehicle Detail */}
            <div className="overflow-hidden rounded-[16px] border border-[#E0BFB9] bg-white">
              <PhotoFrame
                src={selectedVehicle.photos[0]}
                alt={selectedVehicle.title}
                className="aspect-[16/9] w-full"
              />
              <div className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedVehicle.linkedStayTitle ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2C694E] px-2.5 py-1 text-xs font-semibold text-white">
                      <Home className="h-3.5 w-3.5" />
                      Host's ride · {selectedVehicle.linkedStayTitle}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDE047] px-2.5 py-1 text-xs font-semibold text-[#1B1C1A]">
                      Local vendor · Yellow-plate
                    </span>
                  )}
                  {selectedVehicle.commercialPlate ? (
                    <YellowPlateBadge plate={selectedVehicle.registrationPlate} />
                  ) : null}
                </div>

                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">
                  {selectedVehicle.title}
                </h2>
                <p className="text-sm text-[#58413C]">
                  Pickup hub: <strong className="text-[#1B1C1A]">{selectedVehicle.pickupHubLabel}</strong>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#58413C]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#316E52]">
                    <ShieldCheck className="h-4 w-4 text-[#2C694E]" />
                    Commercial plate compliant
                  </span>
                  {selectedVehicle.helmetsIncluded > 0 ? (
                    <span>· {selectedVehicle.helmetsIncluded} helmets included</span>
                  ) : null}
                </div>
              </div>
            </div>

            {confirmed ? (
              <div
                data-testid="ride-booking-confirmed"
                className="space-y-4 rounded-[20px] bg-[#1B1C1A] p-5 text-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF5E5] px-2.5 py-1 text-[11px] font-bold text-[#8A5200]">
                      PENDING
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold">Ride request submitted</h3>
                    <p className="font-mono-tabular text-xs text-white/75">{confirmed.bookingRef}</p>
                  </div>
                  <div className="rounded-[10px] bg-[#FDE047] px-3 py-2 text-center text-[#1B1C1A]">
                    <p className="text-[10px] font-semibold uppercase tracking-wide">Handover OTP</p>
                    <p className="font-mono-tabular text-lg font-bold leading-none mt-0.5">
                      {confirmed.handoverOtp}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-white/15 pt-3 text-xs">
                  <div>
                    <p className="text-white/65">Pickup – Return</p>
                    <p className="font-mono-tabular font-semibold">
                      {formatPassDate(confirmed.pickupDate)} → {formatPassDate(confirmed.returnDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/65">Total + Deposit</p>
                    <p className="font-mono-tabular font-semibold">
                      {formatPaiseInr(confirmed.totalAmountPaise)} +{" "}
                      {formatPaiseInr(confirmed.securityDepositPaise)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => selectTravellerTab("trips")}
                  className="min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
                >
                  View ride pass in Trips
                </button>
              </div>
            ) : (
              <>
                {/* Pickup date & duration */}
                <section className="space-y-4 rounded-[16px] border border-[#E0BFB9] bg-white p-4">
                  <h3 className="font-display text-base font-bold text-[#1B1C1A]">
                    Pickup & duration
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5 text-sm">
                      <span className="font-medium text-[#1B1C1A]">Pickup date</span>
                      <input
                        type="date"
                        min={today}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="font-medium text-[#1B1C1A]">Rental days (1–30)</span>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={daysCount}
                        onChange={(e) => {
                          const v = Math.max(1, Math.min(30, parseInt(e.target.value || "1", 10)));
                          setDaysCount(Number.isFinite(v) ? v : 1);
                        }}
                        className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium text-[#1B1C1A]">Note for partner (optional)</span>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Arrival time, extra helmet size..."
                      className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                    />
                  </label>
                </section>

                {/* Live Total + Security Deposit in Paise */}
                {pricing ? (
                  <section className="space-y-2.5 rounded-[16px] border border-[#E0BFB9] bg-white p-4">
                    <h3 className="font-display text-base font-bold text-[#1B1C1A]">
                      Fare summary (integer paise)
                    </h3>
                    <div className="flex justify-between text-sm text-[#58413C]">
                      <span>
                        {formatPaiseInr(selectedVehicle.dailyRatePaise)} × {pricing.daysCount} day
                        {pricing.daysCount === 1 ? "" : "s"}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#1B1C1A]">
                        {formatPaiseInr(pricing.rentalAmountPaise)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-[#58413C]">
                      <span>Refundable security deposit</span>
                      <span className="font-mono-tabular font-semibold text-[#1B1C1A]">
                        {formatPaiseInr(pricing.securityDepositPaise)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#EAE2DE] pt-2.5 text-base font-bold text-[#1B1C1A]">
                      <span>Total payable</span>
                      <span className="font-mono-tabular">
                        {formatPaiseInr(pricing.payableNowPaise)}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-[#316E52]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2C694E]" />
                      Return date: <span className="font-mono-tabular font-semibold">{formatPassDate(addDays(pickupDate, pricing.daysCount))}</span>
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
          </>
        ) : (
          <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-8 text-center text-sm text-[#58413C]">
            No vehicles available in this category.
          </div>
        )}
      </main>

      {selectedVehicle && !confirmed && pricing ? (
        <div className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-[#E0BFB9] bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex min-h-[76px] w-full max-w-[680px] items-center justify-between gap-4 px-4 py-2.5">
            <div>
              <p className="font-mono-tabular text-lg font-bold text-[#1B1C1A]">
                {formatPaiseInr(pricing.payableNowPaise)}
              </p>
              <p className="text-xs text-[#58413C]">Includes refundable deposit</p>
            </div>
            <button
              type="button"
              data-testid="ride-submit-btn"
              onClick={handleSubmit}
              className="min-h-[48px] shrink-0 rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Request ride
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
