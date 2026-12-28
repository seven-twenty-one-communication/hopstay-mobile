import React, { useState } from "react";
import { ChevronRight, RotateCcw, Send, Sparkles } from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { PhotoFrame } from "../components/Media";
import { formatPaiseInr } from "../utils/money";

const STARTER_PROMPTS = [
  "Weekend villa in Goa with scooty",
  "Heritage stay in Jaipur",
  "Mountain cabin in Manali",
  "Yellow-plate car rentals in Goa",
  "Local food & coffee walk in Coorg",
];

export function AskMeScreen() {
  const { askMessages, sendAskMe, resetAskMe, navigate } = useHopstay();
  const [input, setInput] = useState("");

  const submit = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setInput("");
    sendAskMe(clean);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#FBF9F6] pb-[76px] @min-[600px]:pb-0">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[680px] items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00647D] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="font-display text-lg font-bold text-[#1B1C1A]">Ask Me</h1>
          </div>
          <button
            type="button"
            onClick={resetAskMe}
            aria-label="Reset chat"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#58413C] hover:bg-[#F5F3F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col gap-4 px-4 py-4">
        <div className="rounded-[12px] bg-[#AEEECB]/65 px-3.5 py-2.5 text-xs font-medium text-[#316E52]">
          Strictly grounded in curated + partner-live Hopstay stays, yellow-plate rides, and
          Explore guides. Zero hallucinated listings.
        </div>

        {askMessages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#00647D]/10 text-[#00647D]">
              <Sparkles className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[#1B1C1A]">
              Where are you headed?
            </h2>
            <p className="mt-1 max-w-sm text-sm text-[#58413C]">
              Ask for stays with host scooties, heritage havelis, or local attractions.
            </p>
            <div className="mt-5 flex w-full max-w-md flex-col gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submit(prompt)}
                  className="min-h-[44px] rounded-full border border-[#E0BFB9] bg-white px-4 text-left text-sm font-medium text-[#1B1C1A] transition-colors hover:bg-[#F5F3F0]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {askMessages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-[#A6331B] px-4 py-2.5 text-sm text-white">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="space-y-3 rounded-[18px] border border-[#E0BFB9] bg-white p-4"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#00647D]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Ask Hopstay</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1B1C1A]">{msg.text}</p>

                  {msg.cards && msg.cards.length > 0 ? (
                    <div className="space-y-2">
                      {msg.cards.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            if (card.cardType === "STAY") {
                              navigate({ screen: "StayDetail", stayId: card.targetId });
                            } else if (card.cardType === "RIDE") {
                              navigate({ screen: "RideBooking", vehicleId: card.targetId });
                            } else {
                              navigate({ screen: "Destination", slug: card.cityName.toLowerCase() });
                            }
                          }}
                          className="flex w-full items-center gap-3 rounded-[12px] border border-[#EAE2DE] bg-[#FBF9F6] p-2 text-left transition-colors hover:bg-[#F5F3F0]"
                        >
                          <PhotoFrame
                            src={card.imageUrl}
                            alt={card.title}
                            className="h-16 w-20 shrink-0 rounded-[8px]"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-bold uppercase tracking-wide text-[#00647D]">
                              {card.cardType}
                            </span>
                            <p className="truncate font-display text-sm font-bold text-[#1B1C1A]">
                              {card.title}
                            </p>
                            <p className="truncate text-xs text-[#58413C]">{card.subtitle}</p>
                            {card.pricePaise !== null ? (
                              <p className="font-mono-tabular text-xs font-bold text-[#1B1C1A]">
                                {formatPaiseInr(card.pricePaise)}
                              </p>
                            ) : null}
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-[#8C716B]" />
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {msg.followUps && msg.followUps.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.followUps.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => submit(f)}
                          className="min-h-[36px] rounded-full bg-[#F5F3F0] px-3 text-xs font-semibold text-[#1B1C1A] hover:bg-[#E0BFB9]/40"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ),
            )}
          </div>
        )}
      </main>

      {/* Composer */}
      <div className="mobile-bottom-offset sticky bottom-[58px] z-20 border-t border-[#E0BFB9] bg-white/95 backdrop-blur-md @min-[600px]:bottom-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="mx-auto flex w-full max-w-[680px] items-center gap-2 px-4 py-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about stays, rides or local spots..."
            className="min-h-[46px] flex-1 rounded-full border border-[#E0BFB9] bg-[#FBF9F6] px-4 text-sm text-[#1B1C1A] outline-none focus:border-[#00647D]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send message"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00647D] text-white transition-colors hover:bg-[#007F9D] disabled:opacity-45"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
