import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bike,
  Home,
  MessageSquare,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { ChatModal } from "../components/BookingModals";
import { formatPassDate } from "../utils/money";

interface ThreadSummary {
  threadId: string;
  subjectTitle: string;
  kind: "STAY" | "RIDE";
  lastText: string;
  lastAt: string;
  count: number;
}

export function MessagesScreen({ asTab = false }: { asTab?: boolean }) {
  const { data, isSignedIn, openAuth, goBack, sendChatMessage, selectTravellerTab } =
    useHopstay();

  const [filter, setFilter] = useState<"ALL" | "STAY" | "RIDE">("ALL");
  const [query, setQuery] = useState("");
  const [chatTarget, setChatTarget] = useState<{
    threadId: string;
    subjectTitle: string;
  } | null>(null);

  const threads = useMemo<ThreadSummary[]>(() => {
    const map = new Map<string, ThreadSummary>();

    const inferKind = (threadId: string): "STAY" | "RIDE" => {
      if (threadId.startsWith("ride_") || threadId.startsWith("vehicle_")) return "RIDE";
      if (threadId.startsWith("booking_")) {
        const id = threadId.replace("booking_", "");
        if (data.vehicleEnquiries.some((v) => v.id === id)) return "RIDE";
      }
      return "STAY";
    };

    for (const msg of data.messages) {
      const existing = map.get(msg.threadId);
      if (!existing) {
        map.set(msg.threadId, {
          threadId: msg.threadId,
          subjectTitle: msg.subjectTitle,
          kind: inferKind(msg.threadId),
          lastText: msg.text,
          lastAt: msg.createdAt,
          count: 1,
        });
      } else {
        existing.count += 1;
        if (msg.createdAt >= existing.lastAt) {
          existing.lastText = msg.text;
          existing.lastAt = msg.createdAt;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
  }, [data.messages, data.vehicleEnquiries]);

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((t) => {
      if (filter !== "ALL" && t.kind !== filter) return false;
      if (!q) return true;
      return (
        t.subjectTitle.toLowerCase().includes(q) || t.lastText.toLowerCase().includes(q)
      );
    });
  }, [threads, filter, query]);

  // Quick-start options for active bookings that don't have a thread yet
  const quickBookings = useMemo(() => {
    const existingIds = new Set(threads.map((t) => t.threadId));
    const items: Array<{ threadId: string; subjectTitle: string; kind: "STAY" | "RIDE"; ref: string }> = [];

    for (const b of data.bookings) {
      const tid = `booking_${b.id}`;
      if (!existingIds.has(tid) && b.status !== "CANCELLED") {
        items.push({ threadId: tid, subjectTitle: b.propertyTitle, kind: "STAY", ref: b.bookingRef });
      }
    }
    for (const v of data.vehicleEnquiries) {
      const tid = `booking_${v.id}`;
      if (!existingIds.has(tid) && v.status !== "CANCELLED") {
        items.push({ threadId: tid, subjectTitle: v.vehicleTitle, kind: "RIDE", ref: v.bookingRef });
      }
    }
    return items.slice(0, 6);
  }, [data.bookings, data.vehicleEnquiries, threads]);

  const activeMessages = chatTarget
    ? data.messages.filter((m) => m.threadId === chatTarget.threadId)
    : [];

  return (
    <div
      className={
        asTab
          ? "min-h-full bg-[#FBF9F6] pb-24 @min-[600px]:pb-12"
          : "min-h-full bg-[#FBF9F6] pb-20"
      }
    >
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div
          className={`mx-auto flex w-full max-w-[680px] items-center gap-2 ${
            asTab ? "h-16 px-4" : "h-14 px-3"
          }`}
        >
          {!asTab ? (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
            >
              <ArrowLeft className="h-5 w-5 text-[#1B1C1A]" />
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            <h1
              className={`font-display font-bold text-[#1B1C1A] ${
                asTab ? "text-2xl tracking-[-0.02em]" : "text-lg"
              }`}
            >
              Messages
            </h1>
          </div>
          {threads.length > 0 ? (
            <span className="rounded-full bg-[#F5F3F0] px-2.5 py-1 font-mono-tabular text-[11px] font-semibold text-[#58413C]">
              {threads.length} {threads.length === 1 ? "chat" : "chats"}
            </span>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-4 px-4 pt-4">
        {!isSignedIn ? (
          <div className="flex flex-col items-center rounded-[20px] border border-[#E0BFB9] bg-white p-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDDBD4] text-[#A6331B]">
              <MessageSquare className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1B1C1A]">
              Sign in to message hosts
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#58413C]">
              Ask stay hosts about check-in, amenities, or attached scooties right in Hopstay.
            </p>
            <button
              type="button"
              onClick={openAuth}
              className="mt-5 min-h-[46px] rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Sign in with +91 phone
            </button>
          </div>
        ) : (
          <>
            {/* Search & Filter */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#58413C]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search host or ride messages..."
                  className="min-h-[44px] w-full rounded-full border border-[#E0BFB9] bg-white pr-4 pl-10 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                />
              </div>

              <div className="flex gap-2">
                {(
                  [
                    ["ALL", "All"],
                    ["STAY", "Stays"],
                    ["RIDE", "Rides"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition-colors ${
                      filter === key
                        ? "bg-[#1B1C1A] text-white"
                        : "border border-[#E0BFB9] bg-white text-[#58413C]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Privacy banner */}
            <div className="flex items-center gap-2 rounded-[14px] bg-[#AEEECB]/45 px-3.5 py-2.5 text-xs text-[#316E52]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                Keep chats inside Hopstay for booking protection. Direct contact opens after confirmation.
              </span>
            </div>

            {/* Conversation List */}
            {filteredThreads.length > 0 ? (
              <section className="divide-y divide-[#EAE2DE] overflow-hidden rounded-[20px] border border-[#E0BFB9] bg-white">
                {filteredThreads.map((t) => (
                  <button
                    key={t.threadId}
                    type="button"
                    onClick={() =>
                      setChatTarget({ threadId: t.threadId, subjectTitle: t.subjectTitle })
                    }
                    className="flex w-full items-center gap-3.5 p-4 text-left transition-colors hover:bg-[#F5F3F0]/70"
                  >
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                        t.kind === "RIDE"
                          ? "bg-[#FDE047] text-[#1B1C1A]"
                          : "bg-[#FDDBD4] text-[#A6331B]"
                      }`}
                    >
                      {t.kind === "RIDE" ? (
                        <Bike className="h-5 w-5" />
                      ) : (
                        <Home className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-display text-sm font-bold text-[#1B1C1A]">
                          {t.subjectTitle}
                        </p>
                        <span className="shrink-0 font-mono-tabular text-[10px] text-[#58413C]">
                          {formatPassDate(t.lastAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#58413C]">{t.lastText}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="rounded-full bg-[#F5F3F0] px-2 py-0.5 text-[10px] font-semibold text-[#58413C]">
                          {t.kind === "RIDE" ? "Ride partner" : "Stay host"}
                        </span>
                        <span className="font-mono-tabular text-[10px] text-[#58413C]">
                          {t.count} {t.count === 1 ? "msg" : "msgs"}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </section>
            ) : (
              <div className="flex flex-col items-center rounded-[20px] border border-[#E0BFB9] bg-white p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F3F0] text-[#58413C]">
                  <MessageSquare className="h-6 w-6" />
                </span>
                <h2 className="mt-3 font-display text-base font-bold text-[#1B1C1A]">
                  {threads.length === 0 ? "No conversations yet" : "No matching chats"}
                </h2>
                <p className="mt-1 max-w-xs text-xs text-[#58413C]">
                  Open any stay or yellow-plate ride and tap Message host / partner to ask a question.
                </p>
                {threads.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!asTab) goBack();
                      selectTravellerTab("explore");
                    }}
                    className="mt-4 min-h-[40px] rounded-full bg-[#1B1C1A] px-5 text-xs font-semibold text-white"
                  >
                    Explore stays & rides
                  </button>
                ) : null}
              </div>
            )}

            {/* Quick-start chat from active bookings */}
            {quickBookings.length > 0 ? (
              <section className="space-y-2.5">
                <h2 className="font-display text-sm font-bold text-[#1B1C1A]">
                  Start a chat for your bookings
                </h2>
                <div className="divide-y divide-[#EAE2DE] overflow-hidden rounded-[20px] border border-[#E0BFB9] bg-white">
                  {quickBookings.map((item) => (
                    <button
                      key={item.threadId}
                      type="button"
                      onClick={() =>
                        setChatTarget({
                          threadId: item.threadId,
                          subjectTitle: item.subjectTitle,
                        })
                      }
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F5F3F0]"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          item.kind === "RIDE"
                            ? "bg-[#FDE047] text-[#1B1C1A]"
                            : "bg-[#AEEECB] text-[#316E52]"
                        }`}
                      >
                        {item.kind === "RIDE" ? (
                          <Bike className="h-4 w-4" />
                        ) : (
                          <Home className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#1B1C1A]">
                          {item.subjectTitle}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#58413C]">{item.ref}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#E0BFB9] px-3 py-1 text-xs font-semibold text-[#A6331B]">
                        Message
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </main>

      {chatTarget ? (
        <ChatModal
          subjectTitle={chatTarget.subjectTitle}
          viewerRole="TRAVELLER"
          messages={activeMessages}
          onSend={(text) =>
            sendChatMessage({
              threadId: chatTarget.threadId,
              subjectTitle: chatTarget.subjectTitle,
              sender: "TRAVELLER",
              text,
            })
          }
          onClose={() => setChatTarget(null)}
        />
      ) : null}
    </div>
  );
}
