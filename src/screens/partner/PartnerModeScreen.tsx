import React, { useState } from "react";
import {
  Bike,
  CalendarX2,
  Compass,
  Edit3,
  Home,
  LogOut,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  HostListingRecord,
  PartnerFocus,
  PartnerGuideRecord,
  PartnerTab,
  PartnerVehicleRecord,
} from "../../models/types";
import { useHopstay } from "../../context/HopstayContext";
import { PhotoFrame } from "../../components/Media";
import { YellowPlateBadge } from "../../components/Cards";
import { ConfirmDialog } from "../../components/Navigation";
import { ChatModal } from "../../components/BookingModals";
import { addDays, formatPassDate, formatPaiseInr, formatShortDate, todayInIndia } from "../../utils/money";
import { GuideFormSheet, RideWizardSheet, StayWizardSheet } from "./PartnerWizards";

export function PartnerModeScreen() {
  const {
    data,
    allStays,
    partnerTab,
    setPartnerTab,
    setPartnerFocus,
    exitPartnerMode,
    signOut,
    saveHostListing,
    toggleHostListingStatus,
    deleteHostListing,
    savePartnerVehicle,
    togglePartnerVehicleStatus,
    deletePartnerVehicle,
    savePartnerGuide,
    togglePartnerGuideStatus,
    deletePartnerGuide,
    updateStayBookingStatus,
    updateRideBookingStatus,
    toggleBlockedDate,
    sendChatMessage,
  } = useHopstay();

  const [changingFocus, setChangingFocus] = useState(false);
  const [stayWizard, setStayWizard] = useState<{ open: boolean; editing?: HostListingRecord }>({
    open: false,
  });
  const [rideWizard, setRideWizard] = useState<{
    open: boolean;
    editing?: PartnerVehicleRecord;
    preLinkedStayId?: string | null;
  }>({ open: false });
  const [guideSheet, setGuideSheet] = useState<{ open: boolean; editing?: PartnerGuideRecord }>({
    open: false,
  });
  const [bookingFilter, setBookingFilter] = useState<"ALL" | "STAYS" | "RIDES">("ALL");
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);
  const [calendarStay, setCalendarStay] = useState<HostListingRecord | null>(null);
  const [chatTarget, setChatTarget] = useState<{ threadId: string; subjectTitle: string } | null>(null);

  const liveStaysCount = data.hostListings.filter((s) => s.status === "LIVE").length;
  const liveRidesCount = data.partnerVehicles.filter((v) => v.status === "LIVE").length;
  const totalBookingsCount = data.bookings.length + data.vehicleEnquiries.length;

  const threadsMap = new Map<string, { threadId: string; subjectTitle: string; lastText: string; count: number; lastAt: string }>();
  data.messages.forEach((m) => {
    const existing = threadsMap.get(m.threadId);
    if (!existing) {
      threadsMap.set(m.threadId, {
        threadId: m.threadId,
        subjectTitle: m.subjectTitle,
        lastText: m.text,
        count: 1,
        lastAt: m.createdAt,
      });
    } else {
      existing.count += 1;
      if (m.createdAt >= existing.lastAt) {
        existing.lastAt = m.createdAt;
        existing.lastText = m.text;
      }
    }
  });
  const threads = Array.from(threadsMap.values()).sort((a, b) => b.lastAt.localeCompare(a.lastAt));

  const stayLookup = new Map<string, string>();
  allStays.forEach((s) => stayLookup.set(s.id, s.title));
  data.hostListings.forEach((l) => stayLookup.set(l.id, l.title));

  const showFocusPicker = data.partnerFocus === "UNSET" || changingFocus;

  const tabs: Array<{ key: PartnerTab; label: string; count: number }> = [
    { key: "STAYS", label: "Stays", count: data.hostListings.length },
    { key: "RIDES", label: "Rides", count: data.partnerVehicles.length },
    { key: "EXPLORE", label: "Explore", count: data.partnerGuides.length },
    { key: "BOOKINGS", label: "Bookings", count: totalBookingsCount },
    { key: "MESSAGES", label: "Messages", count: threads.length },
  ];

  const handleSelectFocus = (focus: PartnerFocus) => {
    setPartnerFocus(focus);
    setChangingFocus(false);
  };

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-16">
      {/* #1B1C1A Dedicated Partner Mode Header */}
      <header className="bg-[#1B1C1A] text-white">
        <div className="mx-auto w-full max-w-[960px] space-y-4 px-4 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A6331B] font-display text-lg font-bold text-white">
                H
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-xl font-bold leading-tight">Partner mode</h1>
                <p className="truncate text-xs text-white/75">
                  {data.profile?.displayName ?? "Hopstay Partner"}
                  <button
                    type="button"
                    onClick={() => setChangingFocus((v) => !v)}
                    className="ml-1.5 font-semibold text-[#FDE047] hover:underline"
                  >
                    · Change focus
                  </button>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="partner-exit-btn"
                onClick={exitPartnerMode}
                className="min-h-[40px] rounded-full bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
              >
                Travelling
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    title: "Sign out of Hopstay?",
                    message: "You will be returned to the welcome sign-in screen.",
                    confirmLabel: "Sign out",
                    onConfirm: signOut,
                  })
                }
                aria-label="Sign out"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 3 Translucent KPI Tiles */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-[14px] bg-white/10 px-3.5 py-3">
              <p className="font-mono-tabular text-2xl font-bold">{liveStaysCount}</p>
              <p className="text-xs text-white/75">Live stays</p>
            </div>
            <div className="rounded-[14px] bg-white/10 px-3.5 py-3">
              <p className="font-mono-tabular text-2xl font-bold">{liveRidesCount}</p>
              <p className="text-xs text-white/75">Live rides</p>
            </div>
            <div className="rounded-[14px] bg-white/10 px-3.5 py-3">
              <p className="font-mono-tabular text-2xl font-bold">{totalBookingsCount}</p>
              <p className="text-xs text-white/75">Bookings</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[960px] space-y-5 px-4 pt-5">
        {/* Inline First-Time Focus Picker */}
        {showFocusPicker ? (
          <section className="space-y-3 rounded-[20px] border border-[#E0BFB9] bg-white p-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">
                What would you like to manage?
              </h2>
              <p className="text-xs text-[#58413C]">
                Persisted across sessions · switch anytime via Change focus.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 @min-[640px]:grid-cols-3">
              <button
                type="button"
                onClick={() => handleSelectFocus("STAYS")}
                className="flex flex-col items-start gap-2 rounded-[14px] border border-[#E0BFB9] bg-[#FBF9F6] p-4 text-left hover:border-[#A6331B]"
              >
                <Home className="h-5 w-5 text-[#A6331B]" />
                <div>
                  <p className="font-display text-sm font-bold text-[#1B1C1A]">Host a stay</p>
                  <p className="text-xs text-[#58413C]">Stays + optional attached rides</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleSelectFocus("RIDES")}
                className="flex flex-col items-start gap-2 rounded-[14px] border border-[#E0BFB9] bg-[#FBF9F6] p-4 text-left hover:border-[#1B1C1A]"
              >
                <Bike className="h-5 w-5 text-[#1B1C1A]" />
                <div>
                  <p className="font-display text-sm font-bold text-[#1B1C1A]">Rent vehicles</p>
                  <p className="text-xs text-[#58413C]">Standalone scooties, bikes & cars</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleSelectFocus("BOTH")}
                className="flex flex-col items-start gap-2 rounded-[14px] border border-[#E0BFB9] bg-[#FBF9F6] p-4 text-left hover:border-[#2C694E]"
              >
                <Compass className="h-5 w-5 text-[#2C694E]" />
                <div>
                  <p className="font-display text-sm font-bold text-[#1B1C1A]">Both stays & rides</p>
                  <p className="text-xs text-[#58413C]">Full partner hub + local guides</p>
                </div>
              </button>
            </div>
          </section>
        ) : null}

        {/* 4 Tabs with live item counts */}
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto border-b border-[#EAE2DE] px-4 pb-3">
          {tabs.map((t) => {
            const active = partnerTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                data-testid={`partner-tab-${t.key.toLowerCase()}`}
                onClick={() => setPartnerTab(t.key)}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#1B1C1A] text-white"
                    : "border border-[#E0BFB9] bg-white text-[#58413C] hover:text-[#1B1C1A]"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`font-mono-tabular text-xs ${
                    active ? "text-white/80" : "text-[#8C716B]"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* STAYS TAB */}
        {partnerTab === "STAYS" ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Your stays</h2>
              <button
                type="button"
                data-testid="partner-add-stay-btn"
                onClick={() => setStayWizard({ open: true })}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#A6331B] px-4 text-xs font-semibold text-white hover:bg-[#C84B31]"
              >
                <Plus className="h-4 w-4" />
                Add stay
              </button>
            </div>

            {data.hostListings.length === 0 ? (
              <EmptyPartnerCard
                title="No stays published yet"
                subtitle="Launch your first stay with our 4-step wizard and optionally attach a host scooty or car."
                actionLabel="Add stay"
                onAction={() => setStayWizard({ open: true })}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 @min-[640px]:grid-cols-2">
                {data.hostListings.map((stay) => (
                  <article
                    key={stay.id}
                    className="space-y-3 rounded-[16px] border border-[#E0BFB9] bg-white p-4"
                  >
                    <div className="flex gap-3">
                      <PhotoFrame
                        src={stay.photoUris[0]}
                        alt={stay.title}
                        className="h-20 w-24 shrink-0 rounded-[12px]"
                      />
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            stay.status === "LIVE"
                              ? "bg-[#AEEECB] text-[#316E52]"
                              : "bg-[#F5F3F0] text-[#58413C]"
                          }`}
                        >
                          {stay.status}
                        </span>
                        <h3 className="mt-1 truncate font-display text-base font-bold text-[#1B1C1A]">
                          {stay.title}
                        </h3>
                        <p className="truncate text-xs text-[#58413C]">
                          {stay.cityName} · {stay.bedrooms} BR · {stay.maxGuests} guests
                        </p>
                        <p className="mt-0.5 font-mono-tabular text-sm font-bold text-[#1B1C1A]">
                          {formatPaiseInr(stay.nightlyPricePaise)} / night
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRideWizard({ open: true, preLinkedStayId: stay.id })
                        }
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[10px] bg-[#2C694E]/10 text-xs font-semibold text-[#2C694E] hover:bg-[#2C694E]/15"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Attach ride
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalendarStay(stay)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A] hover:bg-[#EAE2DE]"
                      >
                        <CalendarX2 className="h-3.5 w-3.5" />
                        Blocked ({(data.blockedDatesByStay[stay.id] ?? []).length})
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-[#EAE2DE] pt-3">
                      <button
                        type="button"
                        onClick={() => toggleHostListingStatus(stay.id)}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A]"
                      >
                        {stay.status === "LIVE" ? (
                          <>
                            <Pause className="h-3.5 w-3.5" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" /> Publish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStayWizard({ open: true, editing: stay })}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            title: `Delete "${stay.title}"?`,
                            message:
                              "Any vehicles or guides linked to this stay will automatically convert to standalone city-wide listings.",
                            confirmLabel: "Delete stay",
                            onConfirm: () => deleteHostListing(stay.id),
                          })
                        }
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#FFDAD6] text-xs font-semibold text-[#BA1A1A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* RIDES TAB */}
        {partnerTab === "RIDES" ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Your rides</h2>
              <button
                type="button"
                data-testid="partner-add-ride-btn"
                onClick={() => setRideWizard({ open: true })}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#A6331B] px-4 text-xs font-semibold text-white hover:bg-[#C84B31]"
              >
                <Plus className="h-4 w-4" />
                Add ride
              </button>
            </div>

            {data.partnerVehicles.length === 0 ? (
              <EmptyPartnerCard
                title="No vehicles listed yet"
                subtitle="List commercial yellow-plate scooters, bikes, or cars — standalone or linked to one of your stays."
                actionLabel="Add ride"
                onAction={() => setRideWizard({ open: true })}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 @min-[640px]:grid-cols-2">
                {data.partnerVehicles.map((vehicle) => {
                  const linkedTitle = vehicle.linkedStayId
                    ? stayLookup.get(vehicle.linkedStayId) ?? "Linked stay"
                    : null;
                  return (
                    <article
                      key={vehicle.id}
                      className="space-y-3 rounded-[16px] border border-[#E0BFB9] bg-white p-4"
                    >
                      <div className="flex gap-3">
                        <PhotoFrame
                          src={vehicle.photoUris[0]}
                          alt={vehicle.title}
                          className="h-20 w-24 shrink-0 rounded-[12px]"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {linkedTitle ? (
                              <span className="truncate rounded-full bg-[#2C694E] px-2 py-0.5 text-[10px] font-semibold text-white">
                                Linked: {linkedTitle}
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#FDE047] px-2 py-0.5 text-[10px] font-bold text-[#1B1C1A]">
                                Standalone · Yellow-plate
                              </span>
                            )}
                          </div>
                          <h3 className="truncate font-display text-base font-bold text-[#1B1C1A]">
                            {vehicle.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <YellowPlateBadge plate={vehicle.registrationPlate} />
                            <span className="text-[11px] font-semibold text-[#58413C]">
                              {vehicle.status}
                            </span>
                          </div>
                          <p className="font-mono-tabular text-sm font-bold text-[#1B1C1A]">
                            {formatPaiseInr(vehicle.dailyRatePaise)} / day
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-[#EAE2DE] pt-3">
                        <button
                          type="button"
                          onClick={() => togglePartnerVehicleStatus(vehicle.id)}
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A]"
                        >
                          {vehicle.status === "LIVE" ? (
                            <>
                              <Pause className="h-3.5 w-3.5" /> Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" /> Publish
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRideWizard({ open: true, editing: vehicle })}
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A]"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              title: `Delete "${vehicle.title}"?`,
                              message: "This ride will be removed from Hopstay Explore and Stay Detail.",
                              confirmLabel: "Delete ride",
                              onConfirm: () => deletePartnerVehicle(vehicle.id),
                            })
                          }
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#FFDAD6] text-xs font-semibold text-[#BA1A1A]"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {/* EXPLORE GUIDES TAB */}
        {partnerTab === "EXPLORE" ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Explore guides</h2>
              <button
                type="button"
                onClick={() => setGuideSheet({ open: true })}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#A6331B] px-4 text-xs font-semibold text-white hover:bg-[#C84B31]"
              >
                <Plus className="h-4 w-4" />
                Add guide
              </button>
            </div>

            {data.partnerGuides.length === 0 ? (
              <EmptyPartnerCard
                title="No local guides added yet"
                subtitle="Publish SPOT, DINING, or EXPERIENCE guides — they appear live on Home and Destination Explorer."
                actionLabel="Add guide"
                onAction={() => setGuideSheet({ open: true })}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 @min-[640px]:grid-cols-2">
                {data.partnerGuides.map((guide) => (
                  <article
                    key={guide.id}
                    className="space-y-3 rounded-[16px] border border-[#E0BFB9] bg-white p-4"
                  >
                    <div className="flex gap-3">
                      <PhotoFrame
                        src={guide.photoUris[0]}
                        alt={guide.title}
                        className="h-20 w-24 shrink-0 rounded-[12px]"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-bold text-[#00647D]">
                          {guide.guideType} · {guide.status}
                        </span>
                        <h3 className="truncate font-display text-base font-bold text-[#1B1C1A]">
                          {guide.title}
                        </h3>
                        <p className="truncate text-xs text-[#58413C]">
                          {guide.cityName} · {guide.categoryLabel}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-[#EAE2DE] pt-3">
                      <button
                        type="button"
                        onClick={() => togglePartnerGuideStatus(guide.id)}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A]"
                      >
                        {guide.status === "LIVE" ? "Pause" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuideSheet({ open: true, editing: guide })}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#F5F3F0] text-xs font-semibold text-[#1B1C1A]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            title: `Delete "${guide.title}"?`,
                            message: "This guide will be removed from Home and Destination views.",
                            confirmLabel: "Delete guide",
                            onConfirm: () => deletePartnerGuide(guide.id),
                          })
                        }
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-[10px] bg-[#FFDAD6] text-xs font-semibold text-[#BA1A1A]"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* BOOKINGS TAB */}
        {partnerTab === "BOOKINGS" ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Bookings lifecycle</h2>
              <div className="flex gap-1.5">
                {(["ALL", "STAYS", "RIDES"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setBookingFilter(f)}
                    className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold ${
                      bookingFilter === f
                        ? "bg-[#1B1C1A] text-white"
                        : "border border-[#E0BFB9] bg-white text-[#58413C]"
                    }`}
                  >
                    {f === "ALL" ? "All" : f === "STAYS" ? "Stays" : "Rides"}
                  </button>
                ))}
              </div>
            </div>

            {totalBookingsCount === 0 ? (
              <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-8 text-center text-sm text-[#58413C]">
                Bookings created in Traveller Mode will appear here for Accept / Complete / Cancel
                lifecycle management.
              </div>
            ) : (
              <div className="space-y-3">
                {bookingFilter !== "RIDES"
                  ? data.bookings.map((b) => (
                      <article
                        key={b.id}
                        className="space-y-3 rounded-[16px] border border-[#E0BFB9] bg-white p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular text-xs font-semibold text-[#58413C]">
                              {b.bookingRef} · STAY
                            </p>
                            <h3 className="font-display text-base font-bold text-[#1B1C1A]">
                              {b.propertyTitle}
                            </h3>
                            <p className="font-mono-tabular text-xs text-[#58413C]">
                              {formatPassDate(b.checkInDate)} → {formatPassDate(b.checkOutDate)} ·{" "}
                              {formatPaiseInr(b.totalAmountPaise)}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#F5F3F0] px-2.5 py-1 text-[11px] font-bold text-[#1B1C1A]">
                            {b.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 border-t border-[#EAE2DE] pt-3">
                          <button
                            type="button"
                            onClick={() => updateStayBookingStatus(b.id, "CONFIRMED")}
                            className="min-h-[38px] rounded-full bg-[#AEEECB] px-4 text-xs font-semibold text-[#316E52]"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStayBookingStatus(b.id, "COMPLETED")}
                            className="min-h-[38px] rounded-full bg-[#1B1C1A] px-4 text-xs font-semibold text-white"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStayBookingStatus(b.id, "CANCELLED")}
                            className="min-h-[38px] rounded-full bg-[#FFDAD6] px-4 text-xs font-semibold text-[#BA1A1A]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setChatTarget({
                                threadId: `booking_${b.id}`,
                                subjectTitle: b.propertyTitle,
                              })
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E0BFB9] px-3.5 text-xs font-semibold text-[#1B1C1A]"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Message
                          </button>
                        </div>
                      </article>
                    ))
                  : null}

                {bookingFilter !== "STAYS"
                  ? data.vehicleEnquiries.map((e) => (
                      <article
                        key={e.id}
                        className="space-y-3 rounded-[16px] border border-[#E0BFB9] bg-white p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular text-xs font-semibold text-[#58413C]">
                              {e.bookingRef} · RIDE · OTP {e.handoverOtp}
                            </p>
                            <h3 className="font-display text-base font-bold text-[#1B1C1A]">
                              {e.vehicleTitle}
                            </h3>
                            <p className="font-mono-tabular text-xs text-[#58413C]">
                              {formatPassDate(e.pickupDate)} → {formatPassDate(e.returnDate)} ·{" "}
                              {formatPaiseInr(e.totalAmountPaise)}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#FDE047] px-2.5 py-1 text-[11px] font-bold text-[#1B1C1A]">
                            {e.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 border-t border-[#EAE2DE] pt-3">
                          <button
                            type="button"
                            onClick={() => updateRideBookingStatus(e.id, "CONFIRMED")}
                            className="min-h-[38px] rounded-full bg-[#AEEECB] px-4 text-xs font-semibold text-[#316E52]"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => updateRideBookingStatus(e.id, "COMPLETED")}
                            className="min-h-[38px] rounded-full bg-[#1B1C1A] px-4 text-xs font-semibold text-white"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => updateRideBookingStatus(e.id, "CANCELLED")}
                            className="min-h-[38px] rounded-full bg-[#FFDAD6] px-4 text-xs font-semibold text-[#BA1A1A]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setChatTarget({
                                threadId: `booking_${e.id}`,
                                subjectTitle: e.vehicleTitle,
                              })
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E0BFB9] px-3.5 text-xs font-semibold text-[#1B1C1A]"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Message
                          </button>
                        </div>
                      </article>
                    ))
                  : null}
              </div>
            )}
          </section>
        ) : null}

        {/* MESSAGES TAB */}
        {partnerTab === "MESSAGES" ? (
          <section className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Guest messages</h2>
            {threads.length === 0 ? (
              <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-8 text-center text-sm text-[#58413C]">
                Messages sent from Stay Detail or Trips will appear here.
              </div>
            ) : (
              <div className="space-y-2.5">
                {threads.map((t) => (
                  <button
                    key={t.threadId}
                    type="button"
                    onClick={() =>
                      setChatTarget({ threadId: t.threadId, subjectTitle: t.subjectTitle })
                    }
                    className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-[#E0BFB9] bg-white p-4 text-left hover:bg-[#F5F3F0]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-[#1B1C1A]">
                        {t.subjectTitle}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#58413C]">{t.lastText}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#1B1C1A] px-2.5 py-1 font-mono-tabular text-[11px] font-bold text-white">
                      {t.count}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </main>

      {stayWizard.open ? (
        <StayWizardSheet
          initial={stayWizard.editing}
          onClose={() => setStayWizard({ open: false })}
          onSave={saveHostListing}
        />
      ) : null}

      {rideWizard.open ? (
        <RideWizardSheet
          initial={rideWizard.editing}
          preLinkedStayId={rideWizard.preLinkedStayId}
          stays={data.hostListings.map((s) => ({
            id: s.id,
            title: s.title,
            cityName: s.cityName,
          }))}
          onClose={() => setRideWizard({ open: false })}
          onSave={savePartnerVehicle}
        />
      ) : null}

      {guideSheet.open ? (
        <GuideFormSheet
          initial={guideSheet.editing}
          onClose={() => setGuideSheet({ open: false })}
          onSave={savePartnerGuide}
        />
      ) : null}

      {confirmState ? (
        <ConfirmDialog
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          destructive
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            confirmState.onConfirm();
            setConfirmState(null);
          }}
        />
      ) : null}

      {calendarStay ? (
        <BlockedDatesModal
          stayTitle={calendarStay.title}
          blockedDates={data.blockedDatesByStay[calendarStay.id] ?? []}
          onToggle={(isoDate) => toggleBlockedDate(calendarStay.id, isoDate)}
          onClose={() => setCalendarStay(null)}
        />
      ) : null}

      {chatTarget ? (
        <ChatModal
          subjectTitle={chatTarget.subjectTitle}
          viewerRole="PARTNER"
          messages={data.messages.filter((m) => m.threadId === chatTarget.threadId)}
          onClose={() => setChatTarget(null)}
          onSend={(text) =>
            sendChatMessage({
              threadId: chatTarget.threadId,
              subjectTitle: chatTarget.subjectTitle,
              sender: "PARTNER",
              text,
            })
          }
        />
      ) : null}
    </div>
  );
}

function BlockedDatesModal({
  stayTitle,
  blockedDates,
  onToggle,
  onClose,
}: {
  stayTitle: string;
  blockedDates: string[];
  onToggle: (isoDate: string) => void;
  onClose: () => void;
}) {
  const today = todayInIndia();
  const days = Array.from({ length: 21 }, (_, idx) => addDays(today, idx));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Manage blocked dates"
    >
      <div
        className="animate-slide-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1B1C1A]">Blocked dates</h2>
            <p className="text-xs text-[#58413C]">{stayTitle} · Tap a date to block/unblock</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {days.map((iso) => {
            const blocked = blockedDates.includes(iso);
            return (
              <button
                key={iso}
                type="button"
                onClick={() => onToggle(iso)}
                className={`min-h-[44px] rounded-[12px] border px-2 font-mono-tabular text-xs font-semibold transition-colors ${
                  blocked
                    ? "border-[#BA1A1A] bg-[#FFDAD6] text-[#BA1A1A]"
                    : "border-[#E0BFB9] bg-[#FBF9F6] text-[#1B1C1A] hover:bg-[#F5F3F0]"
                }`}
              >
                {formatShortDate(iso)}
                {blocked ? " · Off" : ""}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[46px] w-full rounded-full bg-[#1B1C1A] text-sm font-semibold text-white"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function EmptyPartnerCard({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="rounded-[18px] border border-dashed border-[#E0BFB9] bg-white p-8 text-center">
      <p className="font-display text-base font-bold text-[#1B1C1A]">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-[#58413C]">{subtitle}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-4 min-h-[44px] rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
      >
        {actionLabel}
      </button>
    </div>
  );
}
