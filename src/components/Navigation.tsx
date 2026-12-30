import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Luggage,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  User,
  X,
} from "lucide-react";
import { TravellerTab } from "../models/types";
import { INDIAN_CITIES } from "../data/catalog";
import { formatShortDate, localDateKey, todayInIndia } from "../utils/money";

const NAV_ITEMS: Array<{ key: TravellerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: "explore", label: "Explore", icon: Compass },
  { key: "wishlist", label: "Wishlist", icon: Heart },
  { key: "trips", label: "Trips", icon: Luggage },
  { key: "messages", label: "Messages", icon: MessageSquare },
  { key: "profile", label: "Profile", icon: User },
];

export function TravellerNav({
  activeTab,
  onSelect,
  messageCount = 0,
}: {
  activeTab: TravellerTab;
  onSelect: (tab: TravellerTab) => void;
  messageCount?: number;
}) {
  return (
    <>
      {/* Fixed Bottom NavigationBar for < 600px */}
      <nav
        aria-label="Traveller navigation"
        className="pb-safe fixed right-0 bottom-0 left-0 z-40 grid grid-cols-5 border-t border-[#E0BFB9] bg-white/95 backdrop-blur-md @min-[600px]:hidden"
      >
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          const activeColor = "text-[#A6331B]";
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-current={active ? "page" : undefined}
              data-testid={`nav-tab-${key}`}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                active ? activeColor : "text-[#58413C] hover:text-[#1B1C1A]"
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className={`h-5 w-5 ${active ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
                {key === "messages" && messageCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A6331B] px-1 font-mono-tabular text-[9px] font-bold text-white">
                    {messageCount}
                  </span>
                ) : null}
              </span>
              <span className={`truncate text-[11px] leading-tight ${active ? "font-semibold" : "font-medium"}`}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Side NavigationRail for >= 600px */}
      <aside
        aria-label="Traveller navigation rail"
        className="fixed top-0 bottom-0 left-0 z-40 hidden w-[84px] flex-col items-center border-r border-[#E0BFB9] bg-white py-6 @min-[600px]:flex"
      >
        <button
          type="button"
          onClick={() => onSelect("explore")}
          aria-label="Hopstay home"
          className="mb-8 flex h-11 w-11 items-center justify-center rounded-full bg-[#A6331B] font-display text-lg font-bold text-white"
        >
          H
        </button>

        <div className="flex flex-1 flex-col items-center gap-2">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelect(key)}
                aria-current={active ? "page" : undefined}
                data-testid={`rail-tab-${key}`}
                className={`flex h-14 w-16 flex-col items-center justify-center gap-1 rounded-[14px] transition-colors ${
                  active
                    ? "bg-[#FDDBD4]/70 text-[#A6331B]"
                    : "text-[#58413C] hover:bg-[#F5F3F0] hover:text-[#1B1C1A]"
                }`}
              >
                <span className="relative flex items-center justify-center">
                  <Icon className={`h-5 w-5 ${active ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
                  {key === "messages" && messageCount > 0 ? (
                    <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A6331B] px-1 font-mono-tabular text-[9px] font-bold text-white">
                      {messageCount}
                    </span>
                  ) : null}
                </span>
                <span className={`text-[11px] leading-none ${active ? "font-semibold" : "font-medium"}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}

export function SearchFilterSheet({
  initialQuery,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  onClose,
  onApply,
}: {
  initialQuery: string;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
  onClose: () => void;
  onApply: (next: { query: string; checkIn: string; checkOut: string; guests: number }) => void;
}) {
  const [section, setSection] = useState<"where" | "when" | "who">("where");
  const [query, setQuery] = useState(initialQuery);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const today = todayInIndia();
  const cityMatches = INDIAN_CITIES.filter((c) =>
    c.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const pickDate = (date: Date) => {
    const key = localDateKey(date);
    if (!checkIn || checkOut) {
      setCheckIn(key);
      setCheckOut("");
    } else if (key > checkIn) {
      setCheckOut(key);
    } else {
      setCheckIn(key);
      setCheckOut("");
    }
  };

  const firstDayOfMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1).getDay();
  const daysInMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0).getDate();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/50 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search destinations, dates and guests"
    >
      <div
        className="animate-slide-up flex max-h-[88vh] w-full max-w-[540px] flex-col rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E0BFB9] @min-[640px]:hidden" />
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#1B1C1A]">Search Hopstay</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5 text-[#1B1C1A]" />
          </button>
        </div>

        {/* Section switcher */}
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-[#F5F3F0] p-1">
          {(
            [
              ["where", "Where"],
              ["when", "Dates"],
              ["who", "Guests"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSection(key)}
              className={`min-h-[40px] rounded-full text-sm font-semibold transition-colors ${
                section === key ? "bg-white text-[#1B1C1A] shadow-hop-sm" : "text-[#58413C]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pb-2">
          {section === "where" ? (
            <div className="space-y-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Goa, Manali, Jaipur, Udaipur, Coorg..."
                className="min-h-[48px] w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-4 text-[15px] text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                autoFocus
              />
              <p className="text-xs font-medium text-[#58413C]">
                Internal catalog autocomplete · zero external map fees
              </p>
              <div className="divide-y divide-[#EAE2DE]">
                {cityMatches.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setQuery(city);
                      setSection("when");
                    }}
                    className="flex min-h-[52px] w-full items-center gap-3 px-1 text-left hover:bg-[#F5F3F0]/70"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDDBD4]/70 text-[#A6331B]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span className="text-[15px] font-medium text-[#1B1C1A]">{city}</span>
                  </button>
                ))}
                {cityMatches.length === 0 ? (
                  <p className="py-4 text-sm text-[#58413C]">No matching destinations in catalog.</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {section === "when" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setMonthCursor((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
                  }
                  aria-label="Previous month"
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="font-display text-base font-semibold text-[#1B1C1A]">
                  {new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
                    monthCursor,
                  )}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMonthCursor((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
                  }
                  aria-label="Next month"
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#58413C]">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <div key={d} className="py-1.5">
                    {d}
                  </div>
                ))}
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`e-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const date = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), i + 1);
                  const key = localDateKey(date);
                  const disabled = key < today;
                  const isEdge = key === checkIn || key === checkOut;
                  const inRange = checkIn && checkOut && key > checkIn && key < checkOut;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled}
                      onClick={() => pickDate(date)}
                      className={`h-11 rounded-full font-mono-tabular text-sm font-medium transition-colors ${
                        isEdge
                          ? "bg-[#A6331B] text-white"
                          : inRange
                            ? "bg-[#FDDBD4] text-[#1B1C1A]"
                            : disabled
                              ? "cursor-not-allowed text-[#8C716B]/50"
                              : "text-[#1B1C1A] hover:bg-[#F5F3F0]"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              <p className="text-center font-mono-tabular text-xs text-[#58413C]">
                {checkIn && checkOut
                  ? `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`
                  : checkIn
                    ? `Check-in ${formatShortDate(checkIn)} · choose check-out`
                    : "Choose check-in and check-out dates"}
              </p>
            </div>
          ) : null}

          {section === "who" ? (
            <div className="flex items-center justify-between py-6">
              <div>
                <p className="font-display text-base font-semibold text-[#1B1C1A]">Travellers</p>
                <p className="text-sm text-[#58413C]">Adults and children staying</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={guests <= 1}
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label="Decrease guests"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E0BFB9] text-[#1B1C1A] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-mono-tabular text-lg font-bold text-[#1B1C1A]">
                  {guests}
                </span>
                <button
                  type="button"
                  disabled={guests >= 16}
                  onClick={() => setGuests((g) => Math.min(16, g + 1))}
                  aria-label="Increase guests"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E0BFB9] text-[#1B1C1A] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex items-center gap-3 border-t border-[#EAE2DE] pt-4">
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCheckIn("");
              setCheckOut("");
              setGuests(2);
            }}
            className="min-h-[48px] px-4 text-sm font-semibold text-[#58413C] underline underline-offset-4 hover:text-[#1B1C1A]"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => {
              onApply({ query: query.trim(), checkIn, checkOut, guests });
              onClose();
            }}
            data-testid="apply-search-filters"
            className="min-h-[48px] flex-1 rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C84B31]"
          >
            Search listings
          </button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1C1A]/55 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div
        className="animate-slide-up w-full max-w-[400px] rounded-[20px] bg-white p-6 shadow-hop-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title" className="font-display text-lg font-bold text-[#1B1C1A]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#58413C]">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-full px-5 text-sm font-semibold text-[#58413C] hover:bg-[#F5F3F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] rounded-full px-5 text-sm font-semibold text-white ${
              destructive ? "bg-[#BA1A1A] hover:opacity-90" : "bg-[#A6331B] hover:bg-[#C84B31]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
