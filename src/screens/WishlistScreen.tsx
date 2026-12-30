import React, { useMemo, useState } from "react";
import { Heart, Share2 } from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { StayCard } from "../components/Cards";
import { formatPaiseInr } from "../utils/money";

export function WishlistScreen() {
  const {
    data,
    isSignedIn,
    allStays,
    openAuth,
    toggleWishlist,
    navigate,
    selectTravellerTab,
    showToast,
  } = useHopstay();

  const [cityFilter, setCityFilter] = useState("ALL");

  const savedStays = useMemo(
    () => allStays.filter((s) => data.wishlistIds.includes(s.id)),
    [allStays, data.wishlistIds],
  );

  const cities = useMemo(
    () => Array.from(new Set(savedStays.map((s) => s.cityName))),
    [savedStays],
  );

  const visibleStays =
    cityFilter === "ALL" ? savedStays : savedStays.filter((s) => s.cityName === cityFilter);

  const lowestPaise =
    visibleStays.length > 0
      ? Math.min(...visibleStays.map((s) => s.basePricePaise))
      : 0;

  const handleShareWishlist = async () => {
    const lines = visibleStays
      .map((s) => `• ${s.title} (${s.cityName}) — ${formatPaiseInr(s.basePricePaise)}/night`)
      .join("\n");
    const text = `My Hopstay wishlist:\n${lines}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Hopstay Wishlist", text });
      } else {
        await navigator.clipboard.writeText(text);
        showToast("Wishlist copied to share!", "success");
      }
    } catch {
      // cancelled
    }
  };

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-24 @min-[600px]:pb-12">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[680px] items-center justify-between px-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B1C1A]">Wishlist</h1>
            <p className="text-xs text-[#58413C]">
              {savedStays.length > 0
                ? `${visibleStays.length} saved · Lowest from ${formatPaiseInr(lowestPaise)}/night`
                : "Saved Hopstay stays"}
            </p>
          </div>
          {savedStays.length > 0 ? (
            <button
              type="button"
              onClick={() => void handleShareWishlist()}
              aria-label="Share wishlist"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E0BFB9] bg-white px-3.5 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          ) : (
            <Heart className="h-5 w-5 fill-[#A6331B] text-[#A6331B]" />
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-4 px-4 pt-5">
        {!isSignedIn ? (
          <div className="flex flex-col items-center rounded-[20px] border border-[#E0BFB9] bg-white p-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDDBD4] text-[#A6331B]">
              <Heart className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1B1C1A]">
              Sign in to see saved stays
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#58413C]">
              Tap the heart icon on any stay to compare options for your trip.
            </p>
            <button
              type="button"
              onClick={openAuth}
              className="mt-5 min-h-[48px] rounded-full bg-[#A6331B] px-7 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Sign in
            </button>
          </div>
        ) : savedStays.length === 0 ? (
          <div className="flex flex-col items-center rounded-[20px] border border-[#E0BFB9] bg-white p-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F3F0] text-[#58413C]">
              <Heart className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1B1C1A]">
              Your wishlist is empty
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#58413C]">
              Explore curated villas, cabins, and havelis across India and save your favourites.
            </p>
            <button
              type="button"
              onClick={() => selectTravellerTab("explore")}
              className="mt-5 min-h-[48px] rounded-full bg-[#A6331B] px-7 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Explore stays
            </button>
          </div>
        ) : (
          <>
            {cities.length > 1 ? (
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {["ALL", ...cities].map((city) => {
                  const active = cityFilter === city;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setCityFilter(city)}
                      className={`min-h-[34px] shrink-0 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                          : "border-[#E0BFB9] bg-white text-[#58413C]"
                      }`}
                    >
                      {city === "ALL" ? "All cities" : city}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-x-5 gap-y-7 @min-[640px]:grid-cols-2">
              {visibleStays.map((stay) => (
                <StayCard
                  key={stay.id}
                  stay={stay}
                  isWishlisted
                  onToggleWishlist={() => toggleWishlist(stay.id)}
                  onOpen={() => navigate({ screen: "StayDetail", stayId: stay.id })}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
