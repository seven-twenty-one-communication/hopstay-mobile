import React from "react";
import { Bike, Car, Home, Star } from "lucide-react";
import { DestinationItem, GuideItem, StayItem, VehicleItem } from "../models/types";
import { formatPaiseInr } from "../utils/money";
import { PhotoCarousel, PhotoFrame } from "./Media";

export function YellowPlateBadge({ plate }: { plate: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#1B1C1A]/20 bg-[#FDE047] px-2 py-0.5 font-mono-tabular text-[11px] font-bold tracking-wide text-[#1B1C1A]">
      {plate}
    </span>
  );
}

export function StayCard({
  stay,
  isWishlisted,
  onToggleWishlist,
  onOpen,
  showTotalWithGst = false,
}: {
  stay: StayItem;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onOpen: () => void;
  showTotalWithGst?: boolean;
}) {
  const badgeLabel = stay.hasHostRide
    ? "Ride at stay"
    : stay.isPartnerLive
      ? "Partner live"
      : undefined;
  const badgeTone = stay.hasHostRide ? "green" : "neutral";
  const gstPercent = stay.basePricePaise > 750000 ? 18 : 12;
  const displayedPaise = showTotalWithGst
    ? stay.basePricePaise + Math.round((stay.basePricePaise * gstPercent) / 100)
    : stay.basePricePaise;

  return (
    <article
      className="group cursor-pointer select-none"
      onClick={onOpen}
      data-testid={`stay-card-${stay.id}`}
    >
      <PhotoCarousel
        photos={stay.photos}
        title={stay.title}
        badgeLabel={badgeLabel}
        badgeTone={badgeTone}
        isWishlisted={isWishlisted}
        onToggleWishlist={(e) => {
          e.stopPropagation();
          onToggleWishlist();
        }}
        onPressImage={() => onOpen()}
      />

      <div className="pt-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-display text-[15px] font-semibold leading-snug text-[#1B1C1A]">
            {stay.title}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[13px] font-medium text-[#1B1C1A]">
            <Star className="h-3.5 w-3.5 fill-[#1B1C1A] text-[#1B1C1A]" />
            {stay.reviewCount > 0 ? stay.ratingAvg.toFixed(1) : "New"}
          </span>
        </div>

        <p className="mt-0.5 truncate text-[13px] text-[#58413C]">
          {stay.locationLabel} · {stay.bedrooms} BR · {stay.maxGuests} guests
        </p>

        <p className="mt-1 font-mono-tabular text-[14px] font-bold text-[#1B1C1A]">
          {formatPaiseInr(displayedPaise)}
          <span className="font-body text-[13px] font-normal text-[#58413C]">
            {showTotalWithGst ? ` / night incl. ${gstPercent}% GST` : " / night"}
          </span>
        </p>
      </div>
    </article>
  );
}

export function DestinationCard({
  destination,
  onOpen,
}: {
  destination: DestinationItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative h-[178px] w-[148px] shrink-0 overflow-hidden rounded-[16px] bg-[#1B1C1A] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6331B]"
    >
      <PhotoFrame
        src={destination.imageUrl}
        alt={destination.name}
        className="h-full w-full transition-transform duration-300 group-hover:scale-105"
      />
      {/* Smooth bottom scrim: black 80% -> 25% -> transparent */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.80) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0) 78%)",
        }}
      />
      <div className="absolute right-3 bottom-3 left-3 text-white">
        <p className="truncate font-display text-[15px] font-bold leading-tight">
          {destination.name}
        </p>
        <p className="mt-0.5 font-mono-tabular text-[12px] font-medium text-white/90">
          From {formatPaiseInr(destination.startingPricePaise)}
        </p>
      </div>
    </button>
  );
}

export function GuideCard({
  guide,
  onOpen,
}: {
  guide: GuideItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group w-[228px] shrink-0 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6331B]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#F5F3F0]">
        <PhotoFrame
          src={guide.photoUrl}
          alt={guide.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-2.5 left-2.5 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-[#1B1C1A] backdrop-blur-xs">
          {guide.categoryLabel}
        </span>
      </div>
      <div className="pt-2">
        <p className="truncate font-display text-[15px] font-semibold text-[#1B1C1A]">
          {guide.title}
        </p>
        <p className="mt-0.5 truncate text-[13px] text-[#58413C]">
          {guide.cityName}
          {guide.pricePaise > 0 ? ` · ${formatPaiseInr(guide.pricePaise)}` : " · Free entry"}
        </p>
      </div>
    </button>
  );
}

export function VehicleCard({
  vehicle,
  onOpen,
}: {
  vehicle: VehicleItem;
  onOpen: () => void;
}) {
  const isHostLinked = Boolean(vehicle.linkedStayId);
  const Icon = vehicle.vehicleType === "CAR" ? Car : Bike;

  return (
    <article
      onClick={onOpen}
      className="group cursor-pointer select-none"
      data-testid={`vehicle-card-${vehicle.id}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#F5F3F0]">
        <PhotoFrame
          src={vehicle.photos[0]}
          alt={vehicle.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none shadow-hop-sm ${
            isHostLinked
              ? "bg-[#2C694E] text-white"
              : "bg-[#FDE047] text-[#1B1C1A]"
          }`}
        >
          {isHostLinked ? (
            <>
              <Home className="h-3 w-3" />
              Host's ride · At stay
            </>
          ) : (
            <>
              <Icon className="h-3 w-3" />
              Local vendor · Yellow-plate
            </>
          )}
        </span>
      </div>

      <div className="pt-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-display text-[15px] font-semibold text-[#1B1C1A]">
            {vehicle.title}
          </h3>
          {vehicle.commercialPlate ? (
            <YellowPlateBadge plate={vehicle.registrationPlate} />
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-[#58413C]">
          {vehicle.pickupHubLabel}
          {vehicle.helmetsIncluded > 0 ? ` · ${vehicle.helmetsIncluded} helmets` : ""}
        </p>
        <p className="mt-1 font-mono-tabular text-[14px] font-bold text-[#1B1C1A]">
          {formatPaiseInr(vehicle.dailyRatePaise)}
          <span className="font-body text-[13px] font-normal text-[#58413C]"> / day</span>
        </p>
      </div>
    </article>
  );
}
