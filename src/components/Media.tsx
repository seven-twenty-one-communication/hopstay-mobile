import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, ImageOff, X, ZoomIn, ZoomOut } from "lucide-react";

export function PhotoFrame({
  src,
  alt,
  className = "",
  imgClassName = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5F3F0] text-[#8C716B] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-6 w-6 opacity-70" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${imgClassName} ${className}`}
    />
  );
}

export function PhotoCarousel({
  photos,
  title,
  badgeLabel,
  badgeTone = "neutral",
  isWishlisted,
  onToggleWishlist,
  onPressImage,
  aspectClass = "aspect-[4/3]",
}: {
  photos: string[];
  title: string;
  badgeLabel?: string;
  badgeTone?: "green" | "plate" | "neutral";
  isWishlisted?: boolean;
  onToggleWishlist?: (e: React.MouseEvent) => void;
  onPressImage?: (index: number) => void;
  aspectClass?: string;
}) {
  const [index, setIndex] = useState(0);
  const safePhotos = photos.length > 0 ? photos : [""];
  const current = safePhotos[index % safePhotos.length];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev - 1 + safePhotos.length) % safePhotos.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev + 1) % safePhotos.length);
  };

  const badgeClass =
    badgeTone === "green"
      ? "bg-[#2C694E] text-white"
      : badgeTone === "plate"
        ? "bg-[#FDE047] text-[#1B1C1A] font-mono-tabular"
        : "bg-[#FFFFFF]/92 text-[#1B1C1A] backdrop-blur-xs";

  return (
    <div
      className={`group relative w-full overflow-hidden rounded-[16px] bg-[#F5F3F0] ${aspectClass}`}
      onClick={() => onPressImage?.(index)}
    >
      <PhotoFrame
        src={current}
        alt={title}
        className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
      />

      {/* At most ONE subtle badge on the image */}
      {badgeLabel ? (
        <span
          className={`pointer-events-none absolute top-3 left-3 max-w-[70%] truncate rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none shadow-hop-sm ${badgeClass}`}
        >
          {badgeLabel}
        </span>
      ) : null}

      {/* Translucent circular wishlist heart top-right */}
      {onToggleWishlist ? (
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={isWishlisted ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
          className="absolute top-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#1B1C1A]/35 text-white backdrop-blur-sm transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6331B]"
        >
          <Heart
            className="h-5 w-5"
            fill={isWishlisted ? "#A6331B" : "transparent"}
            stroke={isWishlisted ? "#FFFFFF" : "#FFFFFF"}
            strokeWidth={2}
          />
        </button>
      ) : null}

      {/* Carousel arrows & dots */}
      {safePhotos.length > 1 ? (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous photo"
            className="absolute top-1/2 left-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#1B1C1A] opacity-0 shadow-hop-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next photo"
            className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#1B1C1A] opacity-0 shadow-hop-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="pointer-events-none absolute right-0 bottom-3 left-0 flex items-center justify-center gap-1.5">
            {safePhotos.map((_, dotIdx) => (
              <span
                key={dotIdx}
                className={`h-1.5 rounded-full bg-white transition-all ${
                  dotIdx === index ? "w-4 opacity-100" : "w-1.5 opacity-60"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export function PhotoLightbox({
  photos,
  initialIndex,
  title,
  onClose,
}: {
  photos: string[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, photos.length]);

  const current = photos[index] ?? photos[0];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#1B1C1A]/95 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} full-resolution photo viewer`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold">{title}</p>
          <p className="font-mono-tabular text-xs text-white/70">
            {index + 1} / {photos.length} · Original resolution
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
            aria-label={zoom > 1 ? "Zoom out" : "Zoom in"}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            {zoom > 1 ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-auto p-4">
        <img
          src={current}
          alt={title}
          onClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
          className="max-h-full max-w-full cursor-zoom-in rounded-lg object-contain transition-transform duration-200"
          style={{ transform: `scale(${zoom})` }}
        />

        {photos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setIndex((i) => (i - 1 + photos.length) % photos.length);
              }}
              aria-label="Previous image"
              className="absolute left-3 flex h-12 w-12 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setIndex((i) => (i + 1) % photos.length);
              }}
              aria-label="Next image"
              className="absolute right-3 flex h-12 w-12 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
