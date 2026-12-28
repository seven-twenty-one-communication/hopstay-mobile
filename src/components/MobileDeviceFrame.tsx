import React, { useEffect, useState } from "react";
import { Maximize2, Smartphone, Tablet, Wifi } from "lucide-react";

export type DevicePreviewMode = "ios" | "android" | "tablet" | "full";

function useIsNarrowViewport() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 600 : false,
  );
  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 600);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return narrow;
}

function StatusSignalBars({ dark = true }: { dark?: boolean }) {
  const fill = dark ? "#1B1C1A" : "#FFFFFF";
  return (
    <svg width="15" height="10" viewBox="0 0 15 10" fill="none" aria-hidden="true">
      <rect x="0.5" y="6" width="2.4" height="3.5" rx="0.8" fill={fill} />
      <rect x="4.2" y="4.2" width="2.4" height="5.3" rx="0.8" fill={fill} />
      <rect x="7.9" y="2.2" width="2.4" height="7.3" rx="0.8" fill={fill} />
      <rect x="11.6" y="0.5" width="2.4" height="9" rx="0.8" fill={fill} />
    </svg>
  );
}

function BatteryGlyph({ dark = true }: { dark?: boolean }) {
  const stroke = dark ? "#1B1C1A" : "#FFFFFF";
  return (
    <svg width="22" height="11" viewBox="0 0 22 11" fill="none" aria-hidden="true">
      <rect x="0.7" y="1" width="18" height="9" rx="2.4" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
      <rect x="2.2" y="2.5" width="13.5" height="6" rx="1.2" fill={stroke} />
      <path d="M20 3.7V7.3C20.7 7 21.1 6.3 21.1 5.5C21.1 4.7 20.7 4 20 3.7Z" fill={stroke} fillOpacity="0.45" />
    </svg>
  );
}

export function MobileDeviceFrame({
  mode,
  onChangeMode,
  darkStatusBar = false,
  children,
}: {
  mode: DevicePreviewMode;
  onChangeMode: (next: DevicePreviewMode) => void;
  darkStatusBar?: boolean;
  children: React.ReactNode;
}) {
  const isRealMobile = useIsNarrowViewport();

  // On actual phones (< 600px), render 100% edge-to-edge native-feeling view with no frame
  if (isRealMobile || mode === "full") {
    return (
      <div className="@container min-h-screen w-full bg-[#FBF9F6] text-[#1B1C1A]">
        {!isRealMobile ? (
          <div className="sticky top-0 z-50 flex items-center justify-center border-b border-[#E0BFB9]/70 bg-[#F5F3F0]/95 px-3 py-1.5 backdrop-blur-md">
            <PreviewToolbar mode={mode} onChangeMode={onChangeMode} />
          </div>
        ) : null}
        {children}
      </div>
    );
  }

  const isIos = mode === "ios";
  const isAndroid = mode === "android";
  const isTablet = mode === "tablet";

  const screenWidth = isIos ? 393 : isAndroid ? 412 : 768;
  const screenRadius = isIos ? 48 : isAndroid ? 36 : 26;
  const bezelPad = isTablet ? 14 : 10;
  const statusTextColor = darkStatusBar ? "text-white" : "text-[#1B1C1A]";
  const statusBg = darkStatusBar ? "bg-[#1B1C1A]" : "bg-white";
  const darkGlyphs = !darkStatusBar;

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#EFEAE4] px-4 py-4">
      {/* Compact platform preview switcher */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-3">
        <PreviewToolbar mode={mode} onChangeMode={onChangeMode} />
      </div>

      {/* Physical device bezel */}
      <div
        style={{
          width: screenWidth + bezelPad * 2,
          borderRadius: screenRadius + bezelPad,
          padding: bezelPad,
        }}
        className="relative flex flex-col bg-[#1B1C1A] shadow-[0_24px_60px_rgba(27,28,26,0.28)] ring-1 ring-white/15"
      >
        {/* Inner screen — transform creates containing block for all fixed nav/modals/toasts */}
        <div
          data-device={mode}
          style={{
            width: screenWidth,
            height: isTablet ? "min(900px, calc(100dvh - 102px))" : "min(836px, calc(100dvh - 96px))",
            borderRadius: screenRadius,
            transform: "translateZ(0)",
          }}
          className="@container relative flex flex-col overflow-hidden bg-[#FBF9F6]"
        >
          {/* Native OS Status Bar */}
          <div
            className={`relative z-50 flex shrink-0 items-center justify-between px-6 select-none transition-colors ${statusBg} ${statusTextColor} ${
              isIos ? "h-[46px] pt-1" : "h-[36px]"
            }`}
          >
            <span className="font-mono-tabular text-[12px] font-bold tracking-tight">9:41</span>

            {isIos ? (
              <div
                aria-hidden="true"
                className="absolute top-[9px] left-1/2 h-[28px] w-[104px] -translate-x-1/2 rounded-full bg-black"
              />
            ) : isAndroid ? (
              <div
                aria-hidden="true"
                className="absolute top-[10px] left-1/2 h-[14px] w-[14px] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/15"
              />
            ) : null}

            <div className="flex items-center gap-1.5">
              <StatusSignalBars dark={darkGlyphs} />
              <Wifi className="h-3.5 w-3.5" strokeWidth={2.5} />
              <BatteryGlyph dark={darkGlyphs} />
            </div>
          </div>

          {/* Scrollable app screen viewport */}
          <div className="no-scrollbar relative flex-1 overflow-x-hidden overflow-y-auto bg-[#FBF9F6]">
            {children}
          </div>

          {/* Bottom Home Indicator / Android Gesture Pill */}
          <div
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-50 flex h-[20px] items-center justify-center"
          >
            <div
              className={`rounded-full bg-[#1B1C1A]/85 ${
                isIos ? "h-[4.5px] w-[132px]" : "h-[4px] w-[108px]"
              }`}
            />
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] font-medium text-[#58413C]">
        {isIos
          ? "iOS preview (393pt · Dynamic Island) · React Native Expo source in apps/mobile"
          : isAndroid
            ? "Android preview (412dp · gesture bar) · React Native Expo source in apps/mobile"
            : "Tablet preview (768px · NavigationRail & 2-col grid)"}
      </p>
    </div>
  );
}

function PreviewToolbar({
  mode,
  onChangeMode,
}: {
  mode: DevicePreviewMode;
  onChangeMode: (next: DevicePreviewMode) => void;
}) {
  const options: Array<{
    key: DevicePreviewMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "ios", label: "iOS", icon: Smartphone },
    { key: "android", label: "Android", icon: Smartphone },
    { key: "tablet", label: "Tablet", icon: Tablet },
    { key: "full", label: "Full", icon: Maximize2 },
  ];

  return (
    <div
      role="group"
      aria-label="Preview platform"
      className="inline-flex items-center gap-1 rounded-full border border-[#E0BFB9] bg-white p-1 shadow-hop-sm"
    >
      {options.map(({ key, label, icon: Icon }) => {
        const active = mode === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChangeMode(key)}
            data-testid={`preview-mode-${key}`}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
              active
                ? "bg-[#1B1C1A] text-white"
                : "text-[#58413C] hover:bg-[#F5F3F0] hover:text-[#1B1C1A]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
