import React, { useState } from "react";
import {
  Bell,
  Check,
  Flag,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import { PersistedAppData } from "../models/types";
import { formatPaiseInr, formatPassDate } from "../utils/money";

export type SortOption = "RECOMMENDED" | "PRICE_ASC" | "PRICE_DESC" | "RATING_DESC";
export type PriceBucket = "ANY" | "UNDER_5K" | "MID_5K_10K" | "OVER_10K";

export interface ExploreFilterState {
  sortBy: SortOption;
  priceBucket: PriceBucket;
  minBedrooms: number;
  withHostRideOnly: boolean;
  amenities: string[];
  showTotalWithGst: boolean;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilterState = {
  sortBy: "RECOMMENDED",
  priceBucket: "ANY",
  minBedrooms: 0,
  withHostRideOnly: false,
  amenities: [],
  showTotalWithGst: false,
};

export function countActiveFilters(f: ExploreFilterState): number {
  let c = 0;
  if (f.sortBy !== "RECOMMENDED") c += 1;
  if (f.priceBucket !== "ANY") c += 1;
  if (f.minBedrooms > 0) c += 1;
  if (f.withHostRideOnly) c += 1;
  if (f.amenities.length > 0) c += f.amenities.length;
  return c;
}

function ModalShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-slide-up flex max-h-[88vh] w-full max-w-[480px] flex-col rounded-t-[24px] bg-white @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#E0BFB9] @min-[640px]:hidden" />
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE2DE] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#1B1C1A]">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-[#58413C]">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5 text-[#1B1C1A]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

/* ==================== 1. EXPLORE FILTERS & SORT MODAL ==================== */
export function ExploreFiltersModal({
  value,
  availableAmenities,
  resultCount,
  onApply,
  onClose,
}: {
  value: ExploreFilterState;
  availableAmenities: string[];
  resultCount: number;
  onApply: (next: ExploreFilterState) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ExploreFilterState>(value);

  const toggleAmenity = (amenity: string) => {
    setDraft((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  return (
    <ModalShell
      title="Filters & sort"
      subtitle="Fine-tune your Indian stay search"
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Display total price incl. GST */}
        <button
          type="button"
          onClick={() => setDraft((p) => ({ ...p, showTotalWithGst: !p.showTotalWithGst }))}
          className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-[#E0BFB9] bg-[#FBF9F6] p-3.5 text-left"
        >
          <div>
            <p className="text-sm font-semibold text-[#1B1C1A]">Display total incl. GST</p>
            <p className="text-xs text-[#58413C]">
              Shows nightly rate with 12% / 18% GST slab included
            </p>
          </div>
          <span
            className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              draft.showTotalWithGst ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white" />
          </span>
        </button>

        {/* Sort */}
        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#1B1C1A]">
            <SlidersHorizontal className="h-4 w-4 text-[#A6331B]" />
            Sort by
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["RECOMMENDED", "Recommended"],
                ["PRICE_ASC", "Price: Low → High"],
                ["PRICE_DESC", "Price: High → Low"],
                ["RATING_DESC", "Top rated"],
              ] as Array<[SortOption, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, sortBy: key }))}
                className={`min-h-[40px] rounded-[12px] border px-3 text-xs font-semibold transition-colors ${
                  draft.sortBy === key
                    ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                    : "border-[#E0BFB9] bg-white text-[#1B1C1A]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Price range */}
        <div className="space-y-2">
          <h3 className="font-display text-sm font-bold text-[#1B1C1A]">Price per night</h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["ANY", "Any price"],
                ["UNDER_5K", "Under ₹5,000"],
                ["MID_5K_10K", "₹5,000 – ₹10,000"],
                ["OVER_10K", "₹10,000+"],
              ] as Array<[PriceBucket, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, priceBucket: key }))}
                className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  draft.priceBucket === key
                    ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                    : "border-[#E0BFB9] bg-white text-[#58413C]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Bedrooms */}
        <div className="space-y-2">
          <h3 className="font-display text-sm font-bold text-[#1B1C1A]">Bedrooms</h3>
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, minBedrooms: count }))}
                className={`min-h-[38px] min-w-[54px] rounded-full border px-3.5 font-mono-tabular text-xs font-semibold transition-colors ${
                  draft.minBedrooms === count
                    ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                    : "border-[#E0BFB9] bg-white text-[#58413C]"
                }`}
              >
                {count === 0 ? "Any" : `${count}+`}
              </button>
            ))}
          </div>
        </div>

        {/* Host Ride toggle */}
        <button
          type="button"
          onClick={() => setDraft((p) => ({ ...p, withHostRideOnly: !p.withHostRideOnly }))}
          className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-[#EAE2DE] bg-white p-3.5 text-left"
        >
          <div>
            <p className="text-xs font-semibold text-[#1B1C1A]">Host ride at property only</p>
            <p className="text-[11px] text-[#58413C]">
              Filter stays with an attached scooty, bike, or car
            </p>
          </div>
          <span
            className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              draft.withHostRideOnly ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white" />
          </span>
        </button>

        {/* Amenities */}
        {availableAmenities.length > 0 ? (
          <div className="space-y-2">
            <h3 className="font-display text-sm font-bold text-[#1B1C1A]">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {availableAmenities.slice(0, 12).map((amenity) => {
                const active = draft.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                        : "border-[#E0BFB9] bg-white text-[#58413C]"
                    }`}
                  >
                    {active ? <Check className="h-3.5 w-3.5" /> : null}
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Footer actions */}
        <div className="flex items-center gap-3 border-t border-[#EAE2DE] pt-4">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_EXPLORE_FILTERS)}
            className="min-h-[44px] px-3 text-xs font-semibold text-[#58413C] underline underline-offset-4"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="min-h-[46px] flex-1 rounded-full bg-[#A6331B] px-5 text-sm font-semibold text-white hover:bg-[#C84B31]"
          >
            Apply filters ({resultCount} stays)
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ==================== 2. ACTIVITY & NOTIFICATIONS MODAL ==================== */
export function NotificationsModal({
  data,
  onOpenMessages,
  onOpenTrips,
  onOpenProfile,
  onClose,
}: {
  data: PersistedAppData;
  onOpenMessages: () => void;
  onOpenTrips: () => void;
  onOpenProfile: () => void;
  onClose: () => void;
}) {
  const kycOk = data.profile?.kycStatus === "VERIFIED_MASKED";
  const latestMsg = data.messages[data.messages.length - 1];
  const latestStay = data.bookings[0];
  const latestRide = data.vehicleEnquiries[0];

  const items: Array<{
    id: string;
    icon: "MSG" | "TRIP" | "KYC" | "PROMO";
    title: string;
    body: string;
    actionLabel: string;
    onAction: () => void;
  }> = [];

  if (latestMsg) {
    items.push({
      id: `msg_${latestMsg.id}`,
      icon: "MSG",
      title: `Message on ${latestMsg.subjectTitle}`,
      body: `${latestMsg.sender === "PARTNER" ? "Host reply: " : "You sent: "}${latestMsg.text}`,
      actionLabel: "Open Messages",
      onAction: () => {
        onClose();
        onOpenMessages();
      },
    });
  }

  if (latestStay) {
    items.push({
      id: `stay_${latestStay.id}`,
      icon: "TRIP",
      title: `${latestStay.bookingRef} · ${latestStay.status}`,
      body: `${latestStay.propertyTitle} (${formatPassDate(latestStay.checkInDate)} → ${formatPassDate(latestStay.checkOutDate)})`,
      actionLabel: "View pass",
      onAction: () => {
        onClose();
        onOpenTrips();
      },
    });
  }

  if (latestRide) {
    items.push({
      id: `ride_${latestRide.id}`,
      icon: "TRIP",
      title: `Ride OTP ${latestRide.handoverOtp} · ${latestRide.vehicleTitle}`,
      body: `Total ${formatPaiseInr(latestRide.totalAmountPaise)} · show OTP at pickup`,
      actionLabel: "View ride",
      onAction: () => {
        onClose();
        onOpenTrips();
      },
    });
  }

  if (data.profile && !kycOk) {
    items.push({
      id: "kyc_reminder",
      icon: "KYC",
      title: "Complete DigiLocker KYC & DL",
      body: "Verify once (masked only) for instant stay & yellow-plate ride checkouts.",
      actionLabel: "Verify now",
      onAction: () => {
        onClose();
        onOpenProfile();
      },
    });
  }

  items.push({
    id: "promo_welcome",
    icon: "PROMO",
    title: "Save with HOPSTAY10 & RIDE200",
    body: "Use HOPSTAY10 for 10% off stays (up to ₹1,500) or RIDE200 for ₹200 off rides.",
    actionLabel: "Got it",
    onAction: onClose,
  });

  return (
    <ModalShell title="Notifications" subtitle="Trips, messages & offers" onClose={onClose}>
      <div className="space-y-3">
        {items.map((item) => {
          const iconWrap =
            item.icon === "MSG"
              ? "bg-[#FDDBD4] text-[#A6331B]"
              : item.icon === "KYC"
                ? "bg-[#AEEECB] text-[#316E52]"
                : item.icon === "PROMO"
                  ? "bg-[#FDE047] text-[#1B1C1A]"
                  : "bg-[#1B1C1A] text-white";
          return (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-[16px] border border-[#EAE2DE] bg-[#FBF9F6] p-3.5"
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconWrap}`}>
                {item.icon === "MSG" ? (
                  <MessageSquare className="h-4 w-4" />
                ) : item.icon === "KYC" ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : item.icon === "PROMO" ? (
                  <Tag className="h-4 w-4" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-[#1B1C1A]">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#58413C]">{item.body}</p>
                <button
                  type="button"
                  onClick={item.onAction}
                  className="mt-2 text-xs font-semibold text-[#A6331B] hover:underline"
                >
                  {item.actionLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}

/* ==================== 3. ALL AMENITIES MODAL ==================== */
export function AmenitiesModal({
  title,
  amenities,
  onClose,
}: {
  title: string;
  amenities: string[];
  onClose: () => void;
}) {
  return (
    <ModalShell title="What this place offers" subtitle={title} onClose={onClose}>
      <div className="divide-y divide-[#EAE2DE]">
        {amenities.map((a) => (
          <div key={a} className="flex items-center gap-3 py-3 text-sm text-[#1B1C1A]">
            <Check className="h-4 w-4 shrink-0 text-[#2C694E]" />
            <span>{a}</span>
          </div>
        ))}
      </div>
    </ModalShell>
  );
}

/* ==================== 4. REPORT LISTING MODAL ==================== */
const REPORT_REASONS = [
  "Inaccurate photos or listing description",
  "Suspicious pricing or hidden fees",
  "Host asked for off-platform payment",
  "Safety or cleanliness concern",
  "Something else",
];

export function ReportListingModal({
  stayTitle,
  onSubmit,
  onClose,
}: {
  stayTitle: string;
  onSubmit: (reason: string, note: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState("");

  return (
    <ModalShell title="Report this listing" subtitle={stayTitle} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(reason, note.trim());
          onClose();
        }}
        className="space-y-4"
      >
        <div className="flex items-start gap-2.5 rounded-[12px] bg-[#FFDAD6]/60 p-3 text-xs text-[#BA1A1A]">
          <Flag className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Our Trust & Safety team reviews every report confidentially within 24 hours.</span>
        </div>

        <div className="space-y-2">
          {REPORT_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              className={`flex w-full items-center justify-between gap-2 rounded-[12px] border px-3.5 py-2.5 text-left text-xs font-medium ${
                reason === r
                  ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                  : "border-[#E0BFB9] bg-white text-[#1B1C1A]"
              }`}
            >
              <span>{r}</span>
              {reason === r ? <Check className="h-4 w-4 shrink-0" /> : null}
            </button>
          ))}
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#1B1C1A]">Additional details (optional)</span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share anything that helps our team review this faster..."
            className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] p-3 text-sm outline-none focus:border-[#A6331B]"
          />
        </label>

        <button
          type="submit"
          className="min-h-[46px] w-full rounded-full bg-[#BA1A1A] px-5 text-sm font-semibold text-white hover:opacity-90"
        >
          Submit report
        </button>
      </form>
    </ModalShell>
  );
}
