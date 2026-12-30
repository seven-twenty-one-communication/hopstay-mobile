import React, { useMemo, useState } from "react";
import {
  Bell,
  Bike,
  Car,
  Compass,
  Home,
  Landmark,
  Laptop,
  Mountain,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trees,
  Users,
  Waves,
  X,
} from "lucide-react";
import { AskMeMessage, StayCategory } from "../models/types";
import { STAY_CATEGORIES } from "../data/catalog";
import { useHopstay } from "../context/HopstayContext";
import { DestinationCard, GuideCard, StayCard, VehicleCard } from "../components/Cards";
import { SearchFilterSheet } from "../components/Navigation";
import {
  countActiveFilters,
  DEFAULT_EXPLORE_FILTERS,
  ExploreFiltersModal,
  ExploreFilterState,
  NotificationsModal,
} from "../components/AirbnbModals";
import { formatPaiseInr, formatShortDate } from "../utils/money";

type BrowseMode = "stays" | "scooties" | "cars";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  compass: Compass,
  waves: Waves,
  landmark: Landmark,
  mountain: Mountain,
  bike: Bike,
  laptop: Laptop,
  trees: Trees,
  users: Users,
};

export function ExploreScreen() {
  const {
    data,
    allDestinations,
    allStays,
    allVehicles,
    allGuides,
    searchFilters,
    setSearchFilters,
    toggleWishlist,
    navigate,
    selectTravellerTab,
    sendAskMe,
  } = useHopstay();

  const [mode, setMode] = useState<BrowseMode>("stays");
  const [activeCategory, setActiveCategory] = useState<StayCategory>("ALL");
  const [searchOpen, setSearchOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [advFilters, setAdvFilters] = useState<ExploreFilterState>(DEFAULT_EXPLORE_FILTERS);
  const [inlineReply, setInlineReply] = useState<AskMeMessage | null>(null);

  const queryLower = searchFilters.query.trim().toLowerCase();

  const availableAmenities = useMemo(() => {
    const set = new Set<string>();
    for (const s of allStays) {
      for (const a of s.amenities) set.add(a);
    }
    return Array.from(set);
  }, [allStays]);

  const filteredStays = useMemo(() => {
    const list = allStays.filter((stay) => {
      if (activeCategory !== "ALL" && !stay.categories.includes(activeCategory)) return false;
      if (queryLower) {
        const hay = `${stay.title} ${stay.cityName} ${stay.stateName} ${stay.locationLabel} ${stay.propertyType}`.toLowerCase();
        if (!hay.includes(queryLower)) return false;
      }
      if (searchFilters.guests > stay.maxGuests && queryLower) return false;
      if (advFilters.priceBucket === "UNDER_5K" && stay.basePricePaise >= 500000) return false;
      if (
        advFilters.priceBucket === "MID_5K_10K" &&
        (stay.basePricePaise < 500000 || stay.basePricePaise > 1000000)
      ) {
        return false;
      }
      if (advFilters.priceBucket === "OVER_10K" && stay.basePricePaise <= 1000000) return false;
      if (advFilters.minBedrooms > 0 && stay.bedrooms < advFilters.minBedrooms) return false;
      if (advFilters.withHostRideOnly && !stay.hasHostRide) return false;
      if (
        advFilters.amenities.length > 0 &&
        !advFilters.amenities.every((req) => stay.amenities.includes(req))
      ) {
        return false;
      }
      return true;
    });

    if (advFilters.sortBy === "PRICE_ASC") {
      return [...list].sort((a, b) => a.basePricePaise - b.basePricePaise);
    }
    if (advFilters.sortBy === "PRICE_DESC") {
      return [...list].sort((a, b) => b.basePricePaise - a.basePricePaise);
    }
    if (advFilters.sortBy === "RATING_DESC") {
      return [...list].sort((a, b) => b.ratingAvg - a.ratingAvg);
    }
    return list;
  }, [activeCategory, advFilters, allStays, queryLower, searchFilters.guests]);

  const recentlyViewedStays = useMemo(() => {
    const ids = data.recentlyViewedIds ?? [];
    return ids
      .map((id) => allStays.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, [allStays, data.recentlyViewedIds]);

  const activeFilterCount = countActiveFilters(advFilters);

  const filteredTwoWheelers = useMemo(
    () =>
      allVehicles.filter((v) => {
        if (v.vehicleType === "CAR") return false;
        if (queryLower) {
          return `${v.title} ${v.cityName} ${v.pickupHubLabel}`.toLowerCase().includes(queryLower);
        }
        return true;
      }),
    [allVehicles, queryLower],
  );

  const filteredCars = useMemo(
    () =>
      allVehicles.filter((v) => {
        if (v.vehicleType !== "CAR") return false;
        if (queryLower) {
          return `${v.title} ${v.cityName} ${v.pickupHubLabel}`.toLowerCase().includes(queryLower);
        }
        return true;
      }),
    [allVehicles, queryLower],
  );

  const spots = useMemo(() => allGuides.filter((g) => g.guideType === "SPOT"), [allGuides]);
  const dining = useMemo(() => allGuides.filter((g) => g.guideType === "DINING"), [allGuides]);
  const experiences = useMemo(
    () => allGuides.filter((g) => g.guideType === "EXPERIENCE"),
    [allGuides],
  );

  const searchSummary = [
    searchFilters.query || "Where to?",
    searchFilters.checkIn && searchFilters.checkOut
      ? `${formatShortDate(searchFilters.checkIn)}–${formatShortDate(searchFilters.checkOut)}`
      : "Dates",
    `${searchFilters.guests} ${searchFilters.guests === 1 ? "guest" : "guests"}`,
  ].join(" · ");

  const handleQuickPrompt = (prompt: string) => {
    const reply = sendAskMe(prompt);
    setInlineReply(reply);
  };

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-24 @min-[600px]:pb-12">
      {/* Elevated White Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[960px] items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#A6331B]" aria-hidden="true" />
            <span className="font-display text-[21px] font-bold tracking-tight text-[#1B1C1A]">
              Hopstay
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E0BFB9] bg-white text-[#1B1C1A] hover:bg-[#F5F3F0]"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#A6331B]" />
            </button>
            <button
              type="button"
              onClick={() => selectTravellerTab("askme")}
              data-testid="explore-ask-me-pill"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[#00647D] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#007F9D]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ask Me</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[960px] space-y-8 px-4 pt-4">
        {/* Floating Rounded-Full Search Pill + Filters Button */}
        <div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              data-testid="explore-search-pill"
              className="flex min-h-[58px] flex-1 items-center justify-between gap-3 rounded-full border border-[#E0BFB9]/80 bg-white py-2 pr-2 pl-5 text-left shadow-hop-md transition-shadow hover:shadow-lg"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[15px] font-semibold text-[#1B1C1A]">
                  {searchFilters.query || "Where to?"}
                </p>
                <p className="truncate text-xs text-[#58413C]">{searchSummary}</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A6331B] text-white">
                <Search className="h-5 w-5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-label="Open filters and sort"
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors ${
                activeFilterCount > 0 || advFilters.showTotalWithGst
                  ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                  : "border-[#E0BFB9] bg-white text-[#1B1C1A] hover:bg-[#F5F3F0]"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFilterCount > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#A6331B] font-mono-tabular text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>
          </div>

          {searchFilters.query ? (
            <div className="mt-2 flex items-center justify-between px-2 text-xs text-[#58413C]">
              <span>
                Filtered by <strong className="text-[#1B1C1A]">{searchFilters.query}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSearchFilters({ query: "" })}
                className="inline-flex items-center gap-1 font-semibold text-[#A6331B]"
              >
                <X className="h-3.5 w-3.5" />
                Clear filter
              </button>
            </div>
          ) : null}
        </div>

        {/* Compact Stays | Scooties | Cars Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 rounded-full bg-[#F5F3F0] p-1">
          {(
            [
              ["stays", "Stays", Home],
              ["scooties", "Scooties", Bike],
              ["cars", "Cars", Car],
            ] as const
          ).map(([key, label, Icon]) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                data-testid={`mode-${key}`}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#1B1C1A] text-white shadow-hop-sm"
                    : "text-[#58413C] hover:text-[#1B1C1A]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {mode === "stays" ? (
          <>
            {/* Horizontal Scrollable Category Icon Rail */}
            <div className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto border-b border-[#EAE2DE] px-4">
              {STAY_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.icon] ?? Compass;
                const active = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    className={`flex min-h-[54px] shrink-0 flex-col items-center justify-center gap-1 border-b-2 pb-2 text-xs transition-colors ${
                      active
                        ? "border-[#1B1C1A] font-semibold text-[#1B1C1A]"
                        : "border-transparent font-medium text-[#58413C] hover:text-[#1B1C1A]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="whitespace-nowrap">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Curated Stays Feed (2-column grid >= 640px) */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">Curated stays</h2>
                <span className="font-mono-tabular text-xs text-[#58413C]">
                  {filteredStays.length} stay{filteredStays.length === 1 ? "" : "s"}
                </span>
              </div>

              {filteredStays.length === 0 ? (
                <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-8 text-center">
                  <p className="font-display text-base font-semibold text-[#1B1C1A]">
                    No stays match your filter
                  </p>
                  <p className="mt-1 text-sm text-[#58413C]">
                    Try clearing the category or city filter to explore all verified stays.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("ALL");
                      setSearchFilters({ query: "" });
                    }}
                    className="mt-4 min-h-[44px] rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white"
                  >
                    Show all stays
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-5 gap-y-7 @min-[640px]:grid-cols-2">
                  {filteredStays.map((stay) => (
                    <StayCard
                      key={stay.id}
                      stay={stay}
                      showTotalWithGst={advFilters.showTotalWithGst}
                      isWishlisted={data.wishlistIds.includes(stay.id)}
                      onToggleWishlist={() => toggleWishlist(stay.id)}
                      onOpen={() =>
                        navigate({
                          screen: "StayDetail",
                          stayId: stay.id,
                          checkIn: searchFilters.checkIn || undefined,
                          checkOut: searchFilters.checkOut || undefined,
                          guests: searchFilters.guests,
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Recently Viewed Stays Rail (Airbnb-style) */}
            {recentlyViewedStays.length > 0 ? (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#1B1C1A]">
                    Recently viewed
                  </h2>
                  <span className="font-mono-tabular text-xs text-[#58413C]">
                    {recentlyViewedStays.length} saved in history
                  </span>
                </div>
                <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
                  {recentlyViewedStays.map((rs) => (
                    <button
                      key={rs.id}
                      type="button"
                      onClick={() => navigate({ screen: "StayDetail", stayId: rs.id })}
                      className="w-[210px] shrink-0 overflow-hidden rounded-[16px] border border-[#E0BFB9] bg-white text-left transition-shadow hover:shadow-hop-sm"
                    >
                      <img
                        src={rs.photos[0]}
                        alt={rs.title}
                        className="h-[118px] w-full object-cover"
                      />
                      <div className="p-2.5">
                        <p className="truncate font-display text-sm font-bold text-[#1B1C1A]">
                          {rs.title}
                        </p>
                        <p className="truncate text-[11px] text-[#58413C]">
                          {rs.cityName} · {formatPaiseInr(rs.basePricePaise)}/night
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Explore Destinations Vertical Scrim Card Rail */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">
                  Explore destinations
                </h2>
                <span className="font-mono-tabular text-xs text-[#58413C]">
                  {allDestinations.length} guides
                </span>
              </div>
              <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
                {allDestinations.map((dest) => (
                  <DestinationCard
                    key={dest.id}
                    destination={dest}
                    onOpen={() => navigate({ screen: "Destination", slug: dest.slug })}
                  />
                ))}
              </div>
            </section>

            {/* Ask Hopstay AI Calm #00647D Banner */}
            <section className="rounded-[20px] bg-[#00647D] p-5 text-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
                    <Sparkles className="h-4 w-4" />
                    <span>Ask Hopstay AI</span>
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold leading-snug text-white">
                    Plan stays, scooties & local spots together
                  </h2>
                  <p className="mt-1 text-sm text-white/85">
                    Strictly grounded in live Hopstay inventory — zero hallucinated listings.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  "Weekend villa in Goa with scooty",
                  "Heritage stay in Jaipur",
                  "Mountain cabin in Manali",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleQuickPrompt(prompt)}
                    className="min-h-[38px] rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/25"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {inlineReply ? (
                <div className="mt-4 rounded-[14px] bg-white p-4 text-[#1B1C1A]">
                  <p className="text-sm leading-relaxed text-[#58413C]">{inlineReply.text}</p>
                  {inlineReply.cards && inlineReply.cards[0] ? (
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#EAE2DE] pt-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold">
                          {inlineReply.cards[0].title}
                        </p>
                        <p className="truncate text-xs text-[#58413C]">
                          {inlineReply.cards[0].subtitle}
                          {inlineReply.cards[0].pricePaise
                            ? ` · ${formatPaiseInr(inlineReply.cards[0].pricePaise)}`
                            : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectTravellerTab("askme")}
                        className="shrink-0 rounded-full bg-[#00647D] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Open chat
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>

            {/* Must Visit, Must Try Dining, Curated Experiences */}
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">Must visit</h2>
                <span className="font-mono-tabular text-xs text-[#58413C]">{spots.length}</span>
              </div>
              <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1">
                {spots.map((g) => (
                  <GuideCard
                    key={g.id}
                    guide={g}
                    onOpen={() => navigate({ screen: "Destination", slug: g.cityName.toLowerCase() })}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">Must try dining</h2>
                <span className="font-mono-tabular text-xs text-[#58413C]">{dining.length}</span>
              </div>
              <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1">
                {dining.map((g) => (
                  <GuideCard
                    key={g.id}
                    guide={g}
                    onOpen={() => navigate({ screen: "Destination", slug: g.cityName.toLowerCase() })}
                  />
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">
                  Curated experiences
                </h2>
                <span className="font-mono-tabular text-xs text-[#58413C]">
                  {experiences.length}
                </span>
              </div>
              <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1">
                {experiences.map((g) => (
                  <GuideCard
                    key={g.id}
                    guide={g}
                    onOpen={() => navigate({ screen: "Destination", slug: g.cityName.toLowerCase() })}
                  />
                ))}
              </div>
            </section>

            {/* Nearby Rides Preview */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1B1C1A]">Nearby rides</h2>
                  <p className="text-xs text-[#58413C]">
                    Host-linked at stay vs standalone commercial yellow-plate rentals
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ screen: "RideBooking", initialType: "TWO_WHEELER" })}
                  className="shrink-0 text-sm font-semibold text-[#A6331B]"
                >
                  See all
                </button>
              </div>
              <div className="grid grid-cols-1 gap-x-5 gap-y-7 @min-[640px]:grid-cols-2">
                {allVehicles.slice(0, 4).map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    onOpen={() =>
                      navigate({
                        screen: "RideBooking",
                        vehicleId: vehicle.id,
                        initialType: vehicle.vehicleType === "CAR" ? "CAR" : "TWO_WHEELER",
                        pickupDate: searchFilters.checkIn || undefined,
                        returnDate: searchFilters.checkOut || undefined,
                      })
                    }
                  />
                ))}
              </div>
            </section>
          </>
        ) : (
          /* Dedicated Scooties & bikes / Self-drive cars panel */
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">
                  {mode === "scooties" ? "Scooties & bikes" : "Self-drive cars"}
                </h2>
                <p className="text-xs text-[#58413C]">
                  Commercial yellow-plate compliant rentals · transparent deposits
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#58413C]">
                {(mode === "scooties" ? filteredTwoWheelers : filteredCars).length} available
              </span>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-7 @min-[640px]:grid-cols-2">
              {(mode === "scooties" ? filteredTwoWheelers : filteredCars).map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onOpen={() =>
                    navigate({
                      screen: "RideBooking",
                      vehicleId: vehicle.id,
                      initialType: vehicle.vehicleType === "CAR" ? "CAR" : "TWO_WHEELER",
                      pickupDate: searchFilters.checkIn || undefined,
                      returnDate: searchFilters.checkOut || undefined,
                    })
                  }
                />
              ))}
            </div>

            {(mode === "scooties" ? filteredTwoWheelers : filteredCars).length === 0 ? (
              <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-8 text-center">
                <p className="font-display text-base font-semibold text-[#1B1C1A]">
                  No vehicles match this search
                </p>
                <button
                  type="button"
                  onClick={() => setSearchFilters({ query: "" })}
                  className="mt-4 min-h-[44px] rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white"
                >
                  Clear filter
                </button>
              </div>
            ) : null}
          </section>
        )}
      </main>

      {searchOpen ? (
        <SearchFilterSheet
          initialQuery={searchFilters.query}
          initialCheckIn={searchFilters.checkIn}
          initialCheckOut={searchFilters.checkOut}
          initialGuests={searchFilters.guests}
          onClose={() => setSearchOpen(false)}
          onApply={(next) => setSearchFilters(next)}
        />
      ) : null}

      {filtersOpen ? (
        <ExploreFiltersModal
          value={advFilters}
          availableAmenities={availableAmenities}
          resultCount={filteredStays.length}
          onApply={setAdvFilters}
          onClose={() => setFiltersOpen(false)}
        />
      ) : null}

      {notifOpen ? (
        <NotificationsModal
          data={data}
          onOpenMessages={() => navigate({ screen: "Messages" })}
          onOpenTrips={() => selectTravellerTab("trips")}
          onOpenProfile={() => selectTravellerTab("profile")}
          onClose={() => setNotifOpen(false)}
        />
      ) : null}
    </div>
  );
}
