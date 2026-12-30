import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Check,
  Flag,
  Heart,
  Home,
  MessageSquare,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { PhotoCarousel } from "../components/Media";
import { VehicleCard } from "../components/Cards";
import { ChatModal } from "../components/BookingModals";
import { AmenitiesModal, ReportListingModal } from "../components/AirbnbModals";
import { formatPaiseInr, formatPassDate, formatShortDate } from "../utils/money";

export function StayDetailScreen({
  stayId,
  checkIn,
  checkOut,
  guests,
}: {
  stayId: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}) {
  const {
    data,
    isSignedIn,
    openAuth,
    allStays,
    allVehicles,
    goBack,
    navigate,
    toggleWishlist,
    openLightbox,
    sendChatMessage,
    recordViewedStay,
    showToast,
  } = useHopstay();
  const [showChat, setShowChat] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const stay = allStays.find((s) => s.id === stayId);

  useEffect(() => {
    if (stay) recordViewedStay(stay.id);
  }, [stay?.id, recordViewedStay]);

  if (!stay) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center bg-[#FBF9F6] p-6 text-center">
        <p className="font-display text-lg font-bold text-[#1B1C1A]">Stay not found</p>
        <p className="mt-1 text-sm text-[#58413C]">This listing may have been removed or paused.</p>
        <button
          type="button"
          onClick={goBack}
          className="mt-5 min-h-[48px] rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white"
        >
          Go back
        </button>
      </div>
    );
  }

  const isWishlisted = data.wishlistIds.includes(stay.id);
  const hostLinkedRides = allVehicles.filter((v) => v.linkedStayId === stay.id);
  const nearbyLocalRides = allVehicles.filter(
    (v) =>
      v.linkedStayId === null &&
      v.cityName.toLowerCase() === stay.cityName.toLowerCase(),
  );
  const stayReviews = data.reviews.filter(
    (r) => r.targetType === "STAY" && r.targetId === stay.id,
  );
  const threadId = `stay_${stay.id}`;
  const threadMessages = data.messages.filter((m) => m.threadId === threadId);

  const blockedDates = (data.blockedDatesByStay[stay.id] ?? []).slice().sort();

  const handleShare = async () => {
    const text = `Check out ${stay.title} in ${stay.cityName} on Hopstay — from ${formatPaiseInr(stay.basePricePaise)}/night.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: stay.title, text });
      } else {
        await navigator.clipboard.writeText(text);
        showToast("Listing details copied to share", "success");
      }
    } catch {
      // cancelled
    }
  };

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-28">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[960px] items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <ArrowLeft className="h-5 w-5 text-[#1B1C1A]" />
          </button>
          <h1 className="truncate font-display text-base font-bold text-[#1B1C1A]">{stay.title}</h1>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share listing"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
            >
              <Share2 className="h-4 w-4 text-[#1B1C1A]" />
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(stay.id)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
            >
              <Heart
                className="h-5 w-5"
                fill={isWishlisted ? "#A6331B" : "transparent"}
                stroke={isWishlisted ? "#A6331B" : "#1B1C1A"}
              />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[960px] space-y-6 px-4 pt-4">
        {/* Swipeable Gallery opening full-resolution zoom lightbox */}
        <div>
          <PhotoCarousel
            photos={stay.photos}
            title={stay.title}
            badgeLabel={stay.hasHostRide ? "Ride at stay" : stay.trustBadge}
            badgeTone={stay.hasHostRide ? "green" : "neutral"}
            aspectClass="aspect-[16/10] @min-[640px]:aspect-[21/10]"
            onPressImage={(index) => openLightbox(stay.photos, index, stay.title)}
          />
          <p className="mt-2 text-center text-xs text-[#58413C]">
            Tap photo to open full-resolution zoom viewer
          </p>
        </div>

        {/* Title, Verified badge, Rating, Specs */}
        <section className="space-y-2 border-b border-[#EAE2DE] pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#AEEECB] px-2.5 py-1 text-xs font-semibold text-[#316E52]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {stay.trustBadge}
            </span>
            <span className="text-xs font-medium text-[#58413C]">{stay.propertyType}</span>
          </div>

          <h2 className="font-display text-2xl font-bold leading-tight text-[#1B1C1A] @min-[640px]:text-3xl">
            {stay.title}
          </h2>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#58413C]">
            <span>{stay.locationLabel}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#1B1C1A]">
              <Star className="h-4 w-4 fill-[#1B1C1A]" />
              {stay.reviewCount > 0 ? `${stay.ratingAvg.toFixed(1)} (${stay.reviewCount})` : "New listing"}
            </span>
          </div>

          <p className="font-mono-tabular text-xs font-medium text-[#58413C]">
            {stay.bedrooms} bedroom{stay.bedrooms === 1 ? "" : "s"} · {stay.bathrooms} bathroom
            {stay.bathrooms === 1 ? "" : "s"} · Up to {stay.maxGuests} guests
          </p>
        </section>

        {/* Description */}
        <section className="space-y-3 border-b border-[#EAE2DE] pb-5">
          <h3 className="font-display text-lg font-bold text-[#1B1C1A]">About this stay</h3>
          <p className="text-[15px] leading-relaxed text-[#58413C]">{stay.description}</p>
          {/* Airbnb-style Host Card */}
          <div className="mt-4 flex flex-col gap-3 rounded-[18px] border border-[#E0BFB9] bg-white p-4 @min-[480px]:flex-row @min-[480px]:items-center @min-[480px]:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1B1C1A] font-display text-lg font-bold text-white">
                {stay.cityName.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#1B1C1A]">
                  Hosted by Hopstay Host · {stay.cityName}
                </p>
                <p className="text-xs text-[#58413C]">
                  Verified host · Typically replies within 1 hour
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => (isSignedIn ? setShowChat(true) : openAuth())}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#1B1C1A] bg-white px-5 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
            >
              <MessageSquare className="h-4 w-4 text-[#A6331B]" />
              Message host
            </button>
          </div>
        </section>

        {/* Amenities */}
        <section className="space-y-3 border-b border-[#EAE2DE] pb-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#1B1C1A]">Amenities</h3>
            {stay.amenities.length > 0 ? (
              <button
                type="button"
                onClick={() => setShowAllAmenities(true)}
                className="text-xs font-semibold text-[#A6331B] hover:underline"
              >
                Show all {stay.amenities.length}
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {stay.amenities.slice(0, 6).map((amenity) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E0BFB9] bg-white px-3 py-2 text-xs font-medium text-[#1B1C1A]"
              >
                <Check className="h-3.5 w-3.5 text-[#2C694E]" />
                {amenity}
              </span>
            ))}
          </div>
          {/* Live availability preview */}
          <div className="mt-2 flex items-start gap-2.5 rounded-[14px] bg-[#F5F3F0] p-3 text-xs text-[#58413C]">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#1B1C1A]" />
            <div>
              <p className="font-semibold text-[#1B1C1A]">
                {blockedDates.length === 0
                  ? "All upcoming dates currently available"
                  : `${blockedDates.length} host-blocked date${blockedDates.length === 1 ? "" : "s"}`}
              </p>
              {blockedDates.length > 0 ? (
                <p className="mt-0.5 font-mono-tabular">
                  Unavailable: {blockedDates.slice(0, 5).map(formatShortDate).join(", ")}
                  {blockedDates.length > 5 ? ` +${blockedDates.length - 5} more` : ""}
                </p>
              ) : (
                <p className="mt-0.5">Free cancellation up to 48 hours before check-in.</p>
              )}
            </div>
          </div>
        </section>

        {/* Section 1: Host's rides at this stay */}
        <section className="space-y-3 border-b border-[#EAE2DE] pb-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2C694E] text-white">
              <Home className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B1C1A]">
                Host's rides at this stay
              </h3>
              <p className="text-xs text-[#58413C]">At property · handed over at check-in</p>
            </div>
          </div>

          {hostLinkedRides.length === 0 ? (
            <p className="rounded-[14px] bg-[#F5F3F0] p-4 text-sm text-[#58413C]">
              This host does not currently have a ride attached directly to this property.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 @min-[640px]:grid-cols-2">
              {hostLinkedRides.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onOpen={() =>
                    navigate({
                      screen: "RideBooking",
                      vehicleId: vehicle.id,
                      initialType: vehicle.vehicleType === "CAR" ? "CAR" : "TWO_WHEELER",
                      pickupDate: checkIn,
                      returnDate: checkOut,
                    })
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Nearby local rides */}
        <section className="space-y-3 border-b border-[#EAE2DE] pb-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B1C1A]">Nearby local rides</h3>
            <p className="text-xs text-[#58413C]">
              Standalone city-wide operators · Local vendor · Yellow-plate
            </p>
          </div>

          {nearbyLocalRides.length === 0 ? (
            <p className="rounded-[14px] bg-[#F5F3F0] p-4 text-sm text-[#58413C]">
              No standalone yellow-plate rentals listed in {stay.cityName} yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 @min-[640px]:grid-cols-2">
              {nearbyLocalRides.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onOpen={() =>
                    navigate({
                      screen: "RideBooking",
                      vehicleId: vehicle.id,
                      initialType: vehicle.vehicleType === "CAR" ? "CAR" : "TWO_WHEELER",
                      pickupDate: checkIn,
                      returnDate: checkOut,
                    })
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Guest Reviews */}
        <section className="space-y-3 border-b border-[#EAE2DE] pb-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#1B1C1A]">Guest reviews</h3>
            <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-[#1B1C1A]">
              <Star className="h-3.5 w-3.5 fill-[#1B1C1A]" />
              {stay.reviewCount > 0 ? `${stay.ratingAvg.toFixed(1)} (${stay.reviewCount})` : "No reviews yet"}
            </span>
          </div>
          {stayReviews.length === 0 ? (
            <p className="rounded-[14px] bg-[#F5F3F0] p-4 text-xs text-[#58413C]">
              Completed guests can leave verified ratings and comments from the Trips tab.
            </p>
          ) : (
            <div className="space-y-2.5">
              {stayReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-[14px] border border-[#E0BFB9] bg-white p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1B1C1A]">{rev.authorName}</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#1B1C1A]">
                      <Star className="h-3 w-3 fill-[#FDE047] text-[#1B1C1A]" />
                      {rev.rating}.0
                    </span>
                  </div>
                  {rev.comment ? (
                    <p className="mt-1.5 leading-relaxed text-[#58413C]">{rev.comment}</p>
                  ) : null}
                  <p className="mt-1 font-mono-tabular text-[10px] text-[#8C716B]">
                    {formatPassDate(rev.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* House rules & Cancellation */}
        <section className="grid grid-cols-1 gap-4 @min-[640px]:grid-cols-2">
          <div className="rounded-[16px] bg-[#F5F3F0] p-4">
            <h3 className="font-display text-base font-bold text-[#1B1C1A]">House rules</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-[#58413C]">
              {stay.houseRules.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A6331B]" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[16px] bg-[#F5F3F0] p-4">
            <h3 className="font-display text-base font-bold text-[#1B1C1A]">Cancellation policy</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#58413C]">{stay.cancellationPolicy}</p>
          </div>
        </section>

        {/* Report listing (Trust & Safety) */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#58413C] underline underline-offset-4 hover:text-[#BA1A1A]"
          >
            <Flag className="h-3.5 w-3.5" />
            Report this listing
          </button>
        </div>
      </main>

      {showChat ? (
        <ChatModal
          subjectTitle={stay.title}
          viewerRole="TRAVELLER"
          messages={threadMessages}
          onClose={() => setShowChat(false)}
          onSend={(text) =>
            sendChatMessage({
              threadId,
              subjectTitle: stay.title,
              sender: "TRAVELLER",
              text,
            })
          }
        />
      ) : null}

      {showAllAmenities ? (
        <AmenitiesModal
          title={stay.title}
          amenities={stay.amenities}
          onClose={() => setShowAllAmenities(false)}
        />
      ) : null}

      {showReport ? (
        <ReportListingModal
          stayTitle={stay.title}
          onSubmit={(reason) =>
            showToast(`Reported: ${reason}. Our team will review.`, "success")
          }
          onClose={() => setShowReport(false)}
        />
      ) : null}

      {/* Sticky Bottom Bar */}
      <div className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-[#E0BFB9] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-[76px] w-full max-w-[960px] items-center justify-between gap-4 px-4 py-2.5">
          <div>
            <p className="font-mono-tabular text-lg font-bold text-[#1B1C1A]">
              {formatPaiseInr(stay.basePricePaise)}
              <span className="font-body text-xs font-normal text-[#58413C]"> / night</span>
            </p>
            <p className="text-xs text-[#58413C]">GST & fees computed in paise at checkout</p>
          </div>
          <button
            type="button"
            data-testid="stay-reserve-btn"
            onClick={() =>
              navigate({
                screen: "Checkout",
                stayId: stay.id,
                checkIn,
                checkOut,
                guests,
              })
            }
            className="min-h-[48px] shrink-0 rounded-full bg-[#A6331B] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#C84B31]"
          >
            Reserve
          </button>
        </div>
      </div>
    </div>
  );
}
