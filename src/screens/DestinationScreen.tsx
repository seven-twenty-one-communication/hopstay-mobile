import React from "react";
import { ArrowLeft, Calendar, Share2, Sparkles } from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { PhotoFrame } from "../components/Media";
import { GuideCard, StayCard, VehicleCard } from "../components/Cards";
import { formatPaiseInr } from "../utils/money";

export function DestinationScreen({ slug }: { slug: string }) {
  const {
    data,
    allDestinations,
    allStays,
    allVehicles,
    allGuides,
    goBack,
    navigate,
    toggleWishlist,
    selectTravellerTab,
    showToast,
  } = useHopstay();

  const destination =
    allDestinations.find(
      (d) =>
        d.slug.toLowerCase() === slug.toLowerCase() ||
        d.cityName.toLowerCase() === slug.toLowerCase(),
    ) ?? allDestinations[0];

  const cityKey = destination.cityName.toLowerCase();
  const cityStays = allStays.filter((s) => s.cityName.toLowerCase() === cityKey);
  const cityVehicles = allVehicles.filter((v) => v.cityName.toLowerCase() === cityKey);
  const cityGuides = allGuides.filter((g) => g.cityName.toLowerCase() === cityKey);
  const attractions = cityGuides.filter((g) => g.guideType === "SPOT");
  const dining = cityGuides.filter((g) => g.guideType === "DINING");
  const experiences = cityGuides.filter((g) => g.guideType === "EXPERIENCE");

  const handleShare = async () => {
    const shareText = `${destination.name}, ${destination.stateName} — ${destination.tagline}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Hopstay · ${destination.name}`, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast("Destination guide copied to clipboard", "success");
      } else {
        showToast(shareText);
      }
    } catch {
      // Ignore user cancel
    }
  };

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-14">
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
          <h1 className="truncate font-display text-base font-bold text-[#1B1C1A]">
            {destination.name}
          </h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share destination"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
            >
              <Share2 className="h-5 w-5 text-[#1B1C1A]" />
            </button>
            <button
              type="button"
              onClick={() => selectTravellerTab("askme")}
              aria-label="Ask Me about this destination"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
            >
              <Sparkles className="h-5 w-5 text-[#00647D]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[960px] space-y-8 px-4 pt-4">
        {/* Hero */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] bg-[#1B1C1A] @min-[640px]:aspect-[21/9]">
          <PhotoFrame
            src={destination.imageUrl}
            alt={destination.name}
            className="h-full w-full"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)",
            }}
          />
          <div className="absolute right-5 bottom-5 left-5 text-white">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-[#1B1C1A]">
              <Calendar className="h-3.5 w-3.5 text-[#A6331B]" />
              Best season: {destination.bestSeason}
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight">
              {destination.name}, {destination.stateName}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-white/90">{destination.tagline}</p>
            <p className="mt-2 font-mono-tabular text-sm font-bold text-white">
              Stays from {formatPaiseInr(destination.startingPricePaise)} / night
            </p>
          </div>
        </div>

        {/* Stays in destination */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-display text-xl font-bold text-[#1B1C1A]">
              Stays in {destination.cityName}
            </h3>
            <span className="font-mono-tabular text-xs text-[#58413C]">{cityStays.length}</span>
          </div>
          {cityStays.length === 0 ? (
            <p className="rounded-[14px] border border-[#E0BFB9] bg-white p-5 text-sm text-[#58413C]">
              No stays published in {destination.cityName} yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-x-5 gap-y-7 @min-[640px]:grid-cols-2">
              {cityStays.map((stay) => (
                <StayCard
                  key={stay.id}
                  stay={stay}
                  isWishlisted={data.wishlistIds.includes(stay.id)}
                  onToggleWishlist={() => toggleWishlist(stay.id)}
                  onOpen={() => navigate({ screen: "StayDetail", stayId: stay.id })}
                />
              ))}
            </div>
          )}
        </section>

        {/* Local Rides */}
        {cityVehicles.length > 0 ? (
          <section className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-xl font-bold text-[#1B1C1A]">
                Rides in {destination.cityName}
              </h3>
              <span className="font-mono-tabular text-xs text-[#58413C]">{cityVehicles.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-x-5 gap-y-7 @min-[640px]:grid-cols-2">
              {cityVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onOpen={() =>
                    navigate({
                      screen: "RideBooking",
                      vehicleId: vehicle.id,
                      initialType: vehicle.vehicleType === "CAR" ? "CAR" : "TWO_WHEELER",
                    })
                  }
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* Attractions */}
        {attractions.length > 0 ? (
          <section className="space-y-3">
            <h3 className="font-display text-xl font-bold text-[#1B1C1A]">Attractions</h3>
            <div className="grid grid-cols-1 gap-4 @min-[640px]:grid-cols-2">
              {attractions.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-[16px] border border-[#E0BFB9] bg-white"
                >
                  <PhotoFrame src={item.photoUrl} alt={item.title} className="aspect-[16/9] w-full" />
                  <div className="p-4">
                    <p className="text-xs font-semibold text-[#A6331B]">{item.categoryLabel}</p>
                    <h4 className="mt-0.5 font-display text-base font-bold text-[#1B1C1A]">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-sm text-[#58413C]">{item.description}</p>
                    <p className="mt-2 font-mono-tabular text-xs font-semibold text-[#1B1C1A]">
                      {item.pricePaise > 0
                        ? `Entry fee: ${formatPaiseInr(item.pricePaise)}`
                        : "Free entry"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Dining & Experiences */}
        {dining.length > 0 || experiences.length > 0 ? (
          <section className="space-y-3">
            <h3 className="font-display text-xl font-bold text-[#1B1C1A]">
              Dining & experiences
            </h3>
            <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1">
              {[...dining, ...experiences].map((g) => (
                <GuideCard key={g.id} guide={g} onOpen={() => {}} />
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
