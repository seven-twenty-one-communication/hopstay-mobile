import React, { useState } from "react";
import {
  Bike,
  Car,
  FileText,
  Home,
  Luggage,
  MessageSquare,
  Sparkles,
  Star,
} from "lucide-react";
import { BookingRecord, VehicleEnquiryRecord } from "../models/types";
import { useHopstay } from "../context/HopstayContext";
import { PhotoFrame } from "../components/Media";
import { YellowPlateBadge } from "../components/Cards";
import { ConfirmDialog } from "../components/Navigation";
import { ChatModal, ReviewModal, TaxInvoiceModal } from "../components/BookingModals";
import {
  calculateStayRefundPaise,
  formatPassDate,
  formatPaiseInr,
  todayInIndia,
} from "../utils/money";

function statusPillClasses(status: string): string {
  if (status === "CONFIRMED" || status === "COMPLETED") {
    return "bg-[#AEEECB] text-[#316E52]";
  }
  if (status === "CANCELLED") {
    return "bg-[#FFDAD6] text-[#BA1A1A]";
  }
  return "bg-[#FFF5E5] text-[#8A5200]";
}

export function TripsScreen() {
  const {
    data,
    isSignedIn,
    openAuth,
    cancelStayBooking,
    cancelRideBooking,
    submitReview,
    sendChatMessage,
    selectTravellerTab,
    navigate,
  } = useHopstay();

  const [tab, setTab] = useState<"UPCOMING" | "PAST">("UPCOMING");
  const [confirmTarget, setConfirmTarget] = useState<{
    kind: "STAY" | "RIDE";
    id: string;
    label: string;
    refundMessage: string;
  } | null>(null);
  const [invoiceTarget, setInvoiceTarget] = useState<{
    stayBooking?: BookingRecord;
    rideBooking?: VehicleEnquiryRecord;
  } | null>(null);
  const [chatTarget, setChatTarget] = useState<{
    threadId: string;
    subjectTitle: string;
  } | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    targetType: "STAY" | "RIDE";
    targetId: string;
    bookingId: string;
    title: string;
  } | null>(null);

  const today = todayInIndia();

  const stayTrips = data.bookings.filter((b) => {
    const active = b.status !== "CANCELLED" && b.status !== "COMPLETED" && b.checkOutDate >= today;
    return tab === "UPCOMING" ? active : !active;
  });

  const rideTrips = data.vehicleEnquiries.filter((e) => {
    const active = e.status !== "CANCELLED" && e.status !== "COMPLETED" && e.returnDate >= today;
    return tab === "UPCOMING" ? active : !active;
  });

  const isEmpty = stayTrips.length === 0 && rideTrips.length === 0;

  const threadCount = new Set(data.messages.map((m) => m.threadId)).size;

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-24 @min-[600px]:pb-12">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[680px] items-center justify-between gap-2 px-4">
          <h1 className="font-display text-2xl font-bold text-[#1B1C1A]">Trips</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate({ screen: "Messages" })}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E0BFB9] bg-white px-3.5 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#A6331B]" />
              Messages
              {threadCount > 0 ? (
                <span className="rounded-full bg-[#A6331B] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold leading-none text-white">
                  {threadCount}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => selectTravellerTab("askme")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#00647D] px-3.5 text-xs font-semibold text-white hover:bg-[#007F9D]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask Me
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-5 px-4 pt-4">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-[#F5F3F0] p-1">
          {(
            [
              ["UPCOMING", "Upcoming"],
              ["PAST", "Past & cancelled"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`min-h-[42px] rounded-full text-sm font-semibold transition-colors ${
                tab === key ? "bg-[#1B1C1A] text-white" : "text-[#58413C]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!isSignedIn ? (
          <div className="flex flex-col items-center rounded-[20px] border border-[#E0BFB9] bg-white p-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDDBD4] text-[#A6331B]">
              <Luggage className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1B1C1A]">
              Sign in to view your passes
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#58413C]">
              Stay confirmations and Ride Handover OTP passes appear here after booking.
            </p>
            <button
              type="button"
              onClick={openAuth}
              className="mt-5 min-h-[48px] rounded-full bg-[#A6331B] px-7 text-sm font-semibold text-white"
            >
              Sign in
            </button>
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center rounded-[20px] border border-[#E0BFB9] bg-white p-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F3F0] text-[#58413C]">
              <Luggage className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1B1C1A]">
              {tab === "UPCOMING" ? "No upcoming trips yet" : "No past or cancelled trips"}
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#58413C]">
              Book a curated stay or yellow-plate ride to receive your Hopstay travel pass.
            </p>
            <button
              type="button"
              onClick={() => selectTravellerTab("explore")}
              className="mt-5 min-h-[48px] rounded-full bg-[#A6331B] px-7 text-sm font-semibold text-white"
            >
              Explore Hopstay
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {stayTrips.map((b) => {
              const policy = calculateStayRefundPaise(b.totalAmountPaise, b.checkInDate);
              return (
                <StayPassCard
                  key={b.id}
                  booking={b}
                  canCancel={b.status !== "CANCELLED" && b.status !== "COMPLETED"}
                  onCancel={() =>
                    setConfirmTarget({
                      kind: "STAY",
                      id: b.id,
                      label: b.bookingRef,
                      refundMessage: `${policy.label}: ${formatPaiseInr(policy.refundPaise)} will be refunded.`,
                    })
                  }
                  onInvoice={() => setInvoiceTarget({ stayBooking: b })}
                  onMessage={() =>
                    setChatTarget({ threadId: `booking_${b.id}`, subjectTitle: b.propertyTitle })
                  }
                  onReview={
                    b.status === "COMPLETED" && !b.reviewId
                      ? () =>
                          setReviewTarget({
                            targetType: "STAY",
                            targetId: b.propertyId,
                            bookingId: b.id,
                            title: b.propertyTitle,
                          })
                      : undefined
                  }
                />
              );
            })}
            {rideTrips.map((e) => (
              <RidePassCard
                key={e.id}
                enquiry={e}
                canCancel={e.status !== "CANCELLED" && e.status !== "COMPLETED"}
                onCancel={() =>
                  setConfirmTarget({
                    kind: "RIDE",
                    id: e.id,
                    label: e.bookingRef,
                    refundMessage: `Full rental (${formatPaiseInr(e.totalAmountPaise)}) + deposit (${formatPaiseInr(e.securityDepositPaise)}) will be released.`,
                  })
                }
                onInvoice={() => setInvoiceTarget({ rideBooking: e })}
                onMessage={() =>
                  setChatTarget({ threadId: `booking_${e.id}`, subjectTitle: e.vehicleTitle })
                }
                onReview={
                  e.status === "COMPLETED" && !e.reviewId
                    ? () =>
                        setReviewTarget({
                          targetType: "RIDE",
                          targetId: e.listingId,
                          bookingId: e.id,
                          title: e.vehicleTitle,
                        })
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </main>

      {confirmTarget ? (
        <ConfirmDialog
          title={`Cancel ${confirmTarget.kind === "STAY" ? "stay booking" : "ride booking"}?`}
          message={`Cancel ${confirmTarget.label}? ${confirmTarget.refundMessage}`}
          confirmLabel="Cancel booking"
          destructive
          onCancel={() => setConfirmTarget(null)}
          onConfirm={() => {
            if (confirmTarget.kind === "STAY") cancelStayBooking(confirmTarget.id);
            else cancelRideBooking(confirmTarget.id);
            setConfirmTarget(null);
          }}
        />
      ) : null}

      {invoiceTarget ? (
        <TaxInvoiceModal
          stayBooking={invoiceTarget.stayBooking}
          rideBooking={invoiceTarget.rideBooking}
          onClose={() => setInvoiceTarget(null)}
        />
      ) : null}

      {chatTarget ? (
        <ChatModal
          subjectTitle={chatTarget.subjectTitle}
          viewerRole="TRAVELLER"
          messages={data.messages.filter((m) => m.threadId === chatTarget.threadId)}
          onClose={() => setChatTarget(null)}
          onSend={(text) =>
            sendChatMessage({
              threadId: chatTarget.threadId,
              subjectTitle: chatTarget.subjectTitle,
              sender: "TRAVELLER",
              text,
            })
          }
        />
      ) : null}

      {reviewTarget ? (
        <ReviewModal
          title={reviewTarget.title}
          onClose={() => setReviewTarget(null)}
          onSubmit={(rating, comment) => {
            submitReview({
              targetType: reviewTarget.targetType,
              targetId: reviewTarget.targetId,
              bookingId: reviewTarget.bookingId,
              rating,
              comment,
            });
            setReviewTarget(null);
          }}
        />
      ) : null}
    </div>
  );
}

function StayPassCard({
  booking,
  canCancel,
  onCancel,
  onInvoice,
  onMessage,
  onReview,
}: {
  booking: BookingRecord;
  canCancel: boolean;
  onCancel: () => void;
  onInvoice: () => void;
  onMessage: () => void;
  onReview?: () => void;
}) {
  return (
    <article
      className="space-y-4 rounded-[20px] bg-[#1B1C1A] p-5 text-white shadow-hop-md"
      data-testid={`stay-pass-${booking.bookingRef}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${statusPillClasses(booking.status)}`}
        >
          {booking.status.replaceAll("_", " ")}
        </span>
        <span className="font-mono-tabular text-xs font-semibold text-white/75">
          {booking.bookingRef}
        </span>
      </div>

      <div className="flex items-center gap-3.5">
        <PhotoFrame
          src={booking.imageUrl}
          alt={booking.propertyTitle}
          className="h-20 w-20 shrink-0 rounded-[12px]"
        />
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-white/65">
            <Home className="h-3 w-3" />
            Stay pass
          </p>
          <h3 className="truncate font-display text-lg font-bold leading-snug">
            {booking.propertyTitle}
          </h3>
          <p className="truncate text-xs text-white/80">{booking.locationLabel}</p>
          <p className="mt-1 font-mono-tabular text-xs text-white/90">
            {formatPassDate(booking.checkInDate)} → {formatPassDate(booking.checkOutDate)}
          </p>
        </div>
      </div>

      {booking.paymentRef || booking.digilockerMaskedRef ? (
        <div className="flex flex-wrap gap-1.5 font-mono-tabular text-[10px] text-white/80">
          {booking.paymentRef ? (
            <span className="rounded-full bg-white/10 px-2.5 py-1">{booking.paymentRef}</span>
          ) : null}
          {booking.digilockerMaskedRef ? (
            <span className="rounded-full bg-[#2C694E]/60 px-2.5 py-1 text-[#AEEECB]">
              KYC {booking.digilockerMaskedRef}
            </span>
          ) : null}
        </div>
      ) : null}

      {booking.status === "CANCELLED" && typeof booking.refundAmountPaise === "number" ? (
        <p className="rounded-[10px] bg-white/10 px-3 py-2 font-mono-tabular text-xs text-[#AEEECB]">
          Refund processed: {formatPaiseInr(booking.refundAmountPaise)}
        </p>
      ) : null}

      <div className="space-y-3 border-t border-white/15 pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-white/70">
            {booking.nights} night{booking.nights === 1 ? "" : "s"} · {booking.guestsCount} guest
            {booking.guestsCount === 1 ? "" : "s"}
          </p>
          <p className="font-mono-tabular text-base font-bold text-white">
            {formatPaiseInr(booking.totalAmountPaise)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onInvoice}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <FileText className="h-3.5 w-3.5" />
            Invoice
          </button>
          <button
            type="button"
            onClick={onMessage}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Message
          </button>
          {onReview ? (
            <button
              type="button"
              onClick={onReview}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#FDE047] px-3.5 text-xs font-bold text-[#1B1C1A]"
            >
              <Star className="h-3.5 w-3.5" />
              Rate stay
            </button>
          ) : null}
          {canCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[36px] rounded-full border border-white/25 px-3.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function RidePassCard({
  enquiry,
  canCancel,
  onCancel,
  onInvoice,
  onMessage,
  onReview,
}: {
  enquiry: VehicleEnquiryRecord;
  canCancel: boolean;
  onCancel: () => void;
  onInvoice: () => void;
  onMessage: () => void;
  onReview?: () => void;
}) {
  const isActive = enquiry.status === "PENDING" || enquiry.status === "CONFIRMED";
  const Icon = enquiry.vehicleType === "CAR" ? Car : Bike;

  return (
    <article
      className="space-y-4 rounded-[20px] bg-[#1B1C1A] p-5 text-white shadow-hop-md"
      data-testid={`ride-pass-${enquiry.bookingRef}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${statusPillClasses(enquiry.status)}`}
        >
          {enquiry.status.replaceAll("_", " ")}
        </span>
        <span className="font-mono-tabular text-xs font-semibold text-white/75">
          {enquiry.bookingRef}
        </span>
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <PhotoFrame
            src={enquiry.imageUrl}
            alt={enquiry.vehicleTitle}
            className="h-20 w-20 shrink-0 rounded-[12px]"
          />
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-white/65">
              <Icon className="h-3 w-3" />
              {enquiry.linkedStayTitle
                ? `Host's ride · At ${enquiry.linkedStayTitle}`
                : "Local vendor · Yellow-plate"}
            </p>
            <h3 className="truncate font-display text-lg font-bold leading-snug">
              {enquiry.vehicleTitle}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {enquiry.commercialPlate ? (
                <YellowPlateBadge plate={enquiry.registrationPlate} />
              ) : null}
            </div>
            <p className="mt-1 font-mono-tabular text-xs text-white/90">
              {formatPassDate(enquiry.pickupDate)} → {formatPassDate(enquiry.returnDate)}
            </p>
          </div>
        </div>

        {/* Highlighted Ride Handover OTP badge in #FDE047 */}
        {isActive ? (
          <div className="shrink-0 rounded-[10px] bg-[#FDE047] px-3 py-2 text-center text-[#1B1C1A]">
            <p className="text-[10px] font-bold uppercase tracking-wide">Handover OTP</p>
            <p className="mt-0.5 font-mono-tabular text-lg font-bold leading-none">
              {enquiry.handoverOtp}
            </p>
          </div>
        ) : null}
      </div>

      {enquiry.paymentRef || enquiry.dlMaskedRef ? (
        <div className="flex flex-wrap gap-1.5 font-mono-tabular text-[10px] text-white/80">
          {enquiry.paymentRef ? (
            <span className="rounded-full bg-white/10 px-2.5 py-1">{enquiry.paymentRef}</span>
          ) : null}
          {enquiry.dlMaskedRef ? (
            <span className="rounded-full bg-[#2C694E]/60 px-2.5 py-1 text-[#AEEECB]">
              DL {enquiry.dlMaskedRef}
            </span>
          ) : null}
        </div>
      ) : null}

      {enquiry.status === "CANCELLED" && typeof enquiry.refundAmountPaise === "number" ? (
        <p className="rounded-[10px] bg-white/10 px-3 py-2 font-mono-tabular text-xs text-[#AEEECB]">
          Refund + deposit released: {formatPaiseInr(enquiry.refundAmountPaise)}
        </p>
      ) : null}

      <div className="space-y-3 border-t border-white/15 pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-white/70">
            {enquiry.daysCount} day{enquiry.daysCount === 1 ? "" : "s"} · Deposit{" "}
            <span className="font-mono-tabular">{formatPaiseInr(enquiry.securityDepositPaise)}</span>
          </p>
          <p className="font-mono-tabular text-base font-bold text-white">
            {formatPaiseInr(enquiry.totalAmountPaise)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onInvoice}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <FileText className="h-3.5 w-3.5" />
            Invoice
          </button>
          <button
            type="button"
            onClick={onMessage}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Message
          </button>
          {onReview ? (
            <button
              type="button"
              onClick={onReview}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#FDE047] px-3.5 text-xs font-bold text-[#1B1C1A]"
            >
              <Star className="h-3.5 w-3.5" />
              Rate ride
            </button>
          ) : null}
          {canCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[36px] rounded-full border border-white/25 px-3.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

