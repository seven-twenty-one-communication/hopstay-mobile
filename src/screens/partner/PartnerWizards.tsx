import React, { useState } from "react";
import { Check, ImagePlus, Minus, Plus, Trash2, X } from "lucide-react";
import {
  GuideType,
  HostListingRecord,
  ListingStatus,
  PartnerGuideRecord,
  PartnerVehicleRecord,
  StayCategory,
  VehicleType,
} from "../../models/types";
import { AMENITY_OPTIONS, INDIAN_CITIES } from "../../data/catalog";
import { paiseToRupeesString, rupeesInputToPaise } from "../../utils/money";

/**
 * Reads selected image files at full original resolution (DataURL — zero lossy re-compression).
 */
function readFilesFullRes(files: FileList | null, onDone: (uris: string[]) => void) {
  if (!files || files.length === 0) return;
  const readers = Array.from(files).map(
    (file) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      }),
  );
  void Promise.all(readers)
    .then((uris) => onDone(uris))
    .catch(() => {});
}

export function StayWizardSheet({
  initial,
  onClose,
  onSave,
}: {
  initial?: HostListingRecord;
  onClose: () => void;
  onSave: (record: Omit<HostListingRecord, "id" | "createdAt"> & { id?: string }) => void;
}) {
  const [step, setStep] = useState(0);
  const steps = ["Basics", "Pricing", "Amenities & photos", "Review"];

  const [title, setTitle] = useState(initial?.title ?? "");
  const [propertyType, setPropertyType] = useState(initial?.propertyType ?? "Boutique Villa");
  const [cityName, setCityName] = useState(initial?.cityName ?? "Goa");
  const [stateName, setStateName] = useState(initial?.stateName ?? "Goa");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [nightlyRupees, setNightlyRupees] = useState(
    initial ? paiseToRupeesString(initial.nightlyPricePaise) : "5500",
  );
  const [cleaningRupees, setCleaningRupees] = useState(
    initial ? paiseToRupeesString(initial.cleaningFeePaise) : "600",
  );
  const [bedrooms, setBedrooms] = useState(initial?.bedrooms ?? 2);
  const [bathrooms, setBathrooms] = useState(initial?.bathrooms ?? 2);
  const [maxGuests, setMaxGuests] = useState(initial?.maxGuests ?? 4);
  const [amenities, setAmenities] = useState<string[]>(
    initial?.amenities ?? ["Fast fiber Wi-Fi", "Power backup"],
  );
  const [categories, setCategories] = useState<StayCategory[]>(
    initial?.categories ?? ["WITH_SCOOTY"],
  );
  const [photoUris, setPhotoUris] = useState<string[]>(initial?.photoUris ?? []);
  const [publishNow, setPublishNow] = useState((initial?.status ?? "LIVE") === "LIVE");
  const [error, setError] = useState<string | null>(null);

  const toggleAmenity = (item: string) =>
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item],
    );

  const handleNext = () => {
    if (step === 0 && !title.trim()) {
      setError("Enter a property title to continue.");
      return;
    }
    if (step === 1 && rupeesInputToPaise(nightlyRupees) < 50000) {
      setError("Enter a nightly price of at least ₹500.");
      return;
    }
    setError(null);
    setStep((s) => Math.min(steps.length - 1, s + 1));
  };

  const handleSubmit = () => {
    const status: ListingStatus = publishNow ? "LIVE" : "PAUSED";
    onSave({
      id: initial?.id,
      title: title.trim(),
      propertyType,
      cityName,
      stateName: stateName.trim() || cityName,
      description: description.trim(),
      nightlyPricePaise: rupeesInputToPaise(nightlyRupees),
      cleaningFeePaise: rupeesInputToPaise(cleaningRupees),
      bedrooms,
      bathrooms,
      maxGuests,
      amenities,
      categories,
      photoUris,
      status,
    });
    onClose();
  };

  return (
    <WizardShell
      title={initial ? "Edit stay" : "Add a stay"}
      steps={steps}
      currentStep={step}
      onClose={onClose}
      error={error}
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
            className="min-h-[48px] rounded-full border border-[#E0BFB9] px-5 text-sm font-semibold text-[#1B1C1A]"
          >
            {step === 0 ? "Cancel" : "Back"}
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[48px] flex-1 rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              data-testid="stay-wizard-save"
              onClick={handleSubmit}
              className="min-h-[48px] flex-1 rounded-full bg-[#2C694E] px-6 text-sm font-semibold text-white hover:opacity-95"
            >
              {publishNow ? "Publish stay" : "Save paused"}
            </button>
          )}
        </div>
      }
    >
      {step === 0 ? (
        <div className="space-y-4">
          <FieldLabel label="Stay title">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Laterite Courtyard Villa"
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>

          <FieldLabel label="Property type">
            <div className="flex flex-wrap gap-2">
              {["Boutique Villa", "Mountain Cabin", "Heritage Haveli", "Homestay", "Apartment"].map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPropertyType(t)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold ${
                      propertyType === t
                        ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                        : "border-[#E0BFB9] bg-white text-[#1B1C1A]"
                    }`}
                  >
                    {t}
                  </button>
                ),
              )}
            </div>
          </FieldLabel>

          <FieldLabel label="City">
            <div className="flex flex-wrap gap-2">
              {INDIAN_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCityName(c)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    cityName === c
                      ? "border-[#A6331B] bg-[#FDDBD4] text-[#A6331B]"
                      : "border-[#E0BFB9] bg-white text-[#58413C]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </FieldLabel>

          <FieldLabel label="State">
            <input
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="e.g. Goa, Rajasthan"
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>

          <FieldLabel label="Short description">
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight courtyard spaces, view, or nearby scooter access..."
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FieldLabel label="Nightly price (₹)">
              <input
                type="text"
                inputMode="numeric"
                value={nightlyRupees}
                onChange={(e) => setNightlyRupees(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 font-mono-tabular text-sm outline-none focus:border-[#A6331B]"
              />
            </FieldLabel>
            <FieldLabel label="Cleaning fee (₹)">
              <input
                type="text"
                inputMode="numeric"
                value={cleaningRupees}
                onChange={(e) => setCleaningRupees(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 font-mono-tabular text-sm outline-none focus:border-[#A6331B]"
              />
            </FieldLabel>
          </div>

          <StepperRow label="Bedrooms" value={bedrooms} min={1} max={12} onChange={setBedrooms} />
          <StepperRow label="Bathrooms" value={bathrooms} min={1} max={12} onChange={setBathrooms} />
          <StepperRow label="Max guests" value={maxGuests} min={1} max={24} onChange={setMaxGuests} />

          <FieldLabel label="Category tags">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["BEACHFRONT", "Beachfront"],
                  ["HERITAGE", "Heritage"],
                  ["HILL_RETREAT", "Hill retreats"],
                  ["WITH_SCOOTY", "With scooty"],
                  ["WORKATION", "Workation"],
                  ["ESTATE", "Estates"],
                  ["FAMILY", "Family"],
                ] as const
              ).map(([key, label]) => {
                const active = categories.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setCategories((prev) =>
                        prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key],
                      )
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      active
                        ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                        : "border-[#E0BFB9] bg-white text-[#58413C]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </FieldLabel>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          <FieldLabel label="Amenities">
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((item) => {
                const active = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold ${
                      active
                        ? "border-[#2C694E] bg-[#AEEECB] text-[#316E52]"
                        : "border-[#E0BFB9] bg-white text-[#58413C]"
                    }`}
                  >
                    {active ? <Check className="h-3.5 w-3.5" /> : null}
                    {item}
                  </button>
                );
              })}
            </div>
          </FieldLabel>

          <MultiPhotoPicker
            photos={photoUris}
            onAdd={(uris) => setPhotoUris((prev) => [...prev, ...uris])}
            onRemove={(idx) => setPhotoUris((prev) => prev.filter((_, i) => i !== idx))}
          />
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4">
          <div className="rounded-[16px] bg-[#F5F3F0] p-4 space-y-1.5 text-sm">
            <p className="font-display text-lg font-bold text-[#1B1C1A]">{title || "Untitled stay"}</p>
            <p className="text-[#58413C]">
              {propertyType} · {cityName}, {stateName}
            </p>
            <p className="font-mono-tabular font-semibold text-[#1B1C1A]">
              ₹{Number(nightlyRupees || 0).toLocaleString("en-IN")} / night · {bedrooms} BR ·{" "}
              {maxGuests} guests
            </p>
            <p className="text-xs text-[#58413C]">
              {amenities.length} amenities · {photoUris.length} photo
              {photoUris.length === 1 ? "" : "s"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPublishNow((v) => !v)}
            className="flex min-h-[52px] w-full items-center justify-between rounded-[14px] border border-[#E0BFB9] bg-white px-4"
          >
            <div className="text-left">
              <p className="text-sm font-semibold text-[#1B1C1A]">Publish live immediately</p>
              <p className="text-xs text-[#58413C]">
                Appears in Traveller Explore & Ask Me results
              </p>
            </div>
            <span
              className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
                publishNow ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white" />
            </span>
          </button>
        </div>
      ) : null}
    </WizardShell>
  );
}

export function RideWizardSheet({
  initial,
  preLinkedStayId,
  stays,
  onClose,
  onSave,
}: {
  initial?: PartnerVehicleRecord;
  preLinkedStayId?: string | null;
  stays: Array<{ id: string; title: string; cityName: string }>;
  onClose: () => void;
  onSave: (record: Omit<PartnerVehicleRecord, "id" | "createdAt"> & { id?: string }) => void;
}) {
  const [step, setStep] = useState(0);
  const steps = ["Basics", "Plate & pricing", "Photos & stay link", "Review"];

  const preLinkedStay = preLinkedStayId
    ? stays.find((s) => s.id === preLinkedStayId)
    : undefined;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [vehicleType, setVehicleType] = useState<VehicleType>(initial?.vehicleType ?? "SCOOTER");
  const [cityName, setCityName] = useState(initial?.cityName ?? preLinkedStay?.cityName ?? "Goa");
  const [registrationPlate, setRegistrationPlate] = useState(
    initial?.registrationPlate ?? "GA 03 T ",
  );
  const [commercialPlate, setCommercialPlate] = useState(initial?.commercialPlate ?? true);
  const [pickupHubLabel, setPickupHubLabel] = useState(
    initial?.pickupHubLabel ??
      (preLinkedStay ? `${preLinkedStay.title} gate` : "Main Rental Hub"),
  );
  const [dailyRupees, setDailyRupees] = useState(
    initial ? paiseToRupeesString(initial.dailyRatePaise) : "500",
  );
  const [depositRupees, setDepositRupees] = useState(
    initial ? paiseToRupeesString(initial.securityDepositPaise) : "1500",
  );
  const [helmetsIncluded, setHelmetsIncluded] = useState(initial?.helmetsIncluded ?? 2);
  const [photoUris, setPhotoUris] = useState<string[]>(initial?.photoUris ?? []);
  const [linkedStayId, setLinkedStayId] = useState<string | null>(
    initial?.linkedStayId ?? preLinkedStayId ?? null,
  );
  const [publishNow, setPublishNow] = useState((initial?.status ?? "LIVE") === "LIVE");
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    if (step === 0 && !title.trim()) {
      setError("Enter a vehicle title to continue.");
      return;
    }
    if (step === 1 && !registrationPlate.trim()) {
      setError("Enter the vehicle registration plate.");
      return;
    }
    setError(null);
    setStep((s) => Math.min(steps.length - 1, s + 1));
  };

  const handleSubmit = () => {
    onSave({
      id: initial?.id,
      title: title.trim(),
      vehicleType,
      cityName,
      registrationPlate: registrationPlate.trim().toUpperCase(),
      commercialPlate,
      pickupHubLabel: pickupHubLabel.trim() || `${cityName} hub`,
      dailyRatePaise: rupeesInputToPaise(dailyRupees),
      securityDepositPaise: rupeesInputToPaise(depositRupees),
      helmetsIncluded: vehicleType === "CAR" ? 0 : helmetsIncluded,
      photoUris,
      linkedStayId,
      status: publishNow ? "LIVE" : "PAUSED",
    });
    onClose();
  };

  const linkedStayTitle = linkedStayId ? stays.find((s) => s.id === linkedStayId)?.title : null;

  return (
    <WizardShell
      title={initial ? "Edit ride" : preLinkedStay ? "Attach ride to stay" : "Add a ride"}
      steps={steps}
      currentStep={step}
      onClose={onClose}
      error={error}
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
            className="min-h-[48px] rounded-full border border-[#E0BFB9] px-5 text-sm font-semibold text-[#1B1C1A]"
          >
            {step === 0 ? "Cancel" : "Back"}
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[48px] flex-1 rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              data-testid="ride-wizard-save"
              onClick={handleSubmit}
              className="min-h-[48px] flex-1 rounded-full bg-[#2C694E] px-6 text-sm font-semibold text-white"
            >
              {publishNow ? "Publish ride" : "Save paused"}
            </button>
          )}
        </div>
      }
    >
      {step === 0 ? (
        <div className="space-y-4">
          <FieldLabel label="Vehicle title">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Honda Activa 6G · Yellow Plate"
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>

          <FieldLabel label="Vehicle type">
            <div className="grid grid-cols-3 gap-2">
              {(["SCOOTER", "BIKE", "CAR"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setVehicleType(t)}
                  className={`min-h-[44px] rounded-[12px] border text-xs font-semibold ${
                    vehicleType === t
                      ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                      : "border-[#E0BFB9] bg-white text-[#1B1C1A]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </FieldLabel>

          <FieldLabel label="City">
            <div className="flex flex-wrap gap-2">
              {INDIAN_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCityName(c)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    cityName === c
                      ? "border-[#A6331B] bg-[#FDDBD4] text-[#A6331B]"
                      : "border-[#E0BFB9] bg-white text-[#58413C]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </FieldLabel>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setCommercialPlate((v) => !v)}
            className="flex min-h-[52px] w-full items-center justify-between rounded-[14px] border border-[#E0BFB9] bg-[#FDE047]/25 px-4"
          >
            <div className="text-left">
              <p className="text-sm font-semibold text-[#1B1C1A]">Commercial yellow-plate</p>
              <p className="text-xs text-[#58413C]">
                Rent a Cab / Motorcycle Scheme compliant
              </p>
            </div>
            <span
              className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
                commercialPlate ? "justify-end bg-[#1B1C1A]" : "justify-start bg-[#E0BFB9]"
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-[#FDE047]" />
            </span>
          </button>

          <FieldLabel label="Registration plate">
            <input
              type="text"
              value={registrationPlate}
              onChange={(e) => setRegistrationPlate(e.target.value.toUpperCase())}
              placeholder="GA 03 T 4501"
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 font-mono-tabular text-sm font-bold uppercase outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>

          <FieldLabel label="Pickup hub / gate label">
            <input
              type="text"
              value={pickupHubLabel}
              onChange={(e) => setPickupHubLabel(e.target.value)}
              placeholder="Assagao villa gate / Anjuna hub"
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>

          <div className="grid grid-cols-2 gap-3">
            <FieldLabel label="Daily rate (₹)">
              <input
                type="text"
                inputMode="numeric"
                value={dailyRupees}
                onChange={(e) => setDailyRupees(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 font-mono-tabular text-sm outline-none focus:border-[#A6331B]"
              />
            </FieldLabel>
            <FieldLabel label="Deposit (₹)">
              <input
                type="text"
                inputMode="numeric"
                value={depositRupees}
                onChange={(e) => setDepositRupees(e.target.value.replace(/\D/g, ""))}
                className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 font-mono-tabular text-sm outline-none focus:border-[#A6331B]"
              />
            </FieldLabel>
          </div>

          {vehicleType !== "CAR" ? (
            <StepperRow
              label="Helmets included"
              value={helmetsIncluded}
              min={0}
              max={4}
              onChange={setHelmetsIncluded}
            />
          ) : null}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          <FieldLabel label="Link to a stay (optional)">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setLinkedStayId(null)}
                className={`flex min-h-[48px] w-full items-center justify-between rounded-[12px] border px-3.5 text-left text-sm ${
                  linkedStayId === null
                    ? "border-[#1B1C1A] bg-[#FDE047]/30 font-semibold text-[#1B1C1A]"
                    : "border-[#E0BFB9] bg-white text-[#58413C]"
                }`}
              >
                <span>Standalone · City-wide yellow-plate</span>
                {linkedStayId === null ? <Check className="h-4 w-4" /> : null}
              </button>

              {stays.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setLinkedStayId(s.id)}
                  className={`flex min-h-[48px] w-full items-center justify-between rounded-[12px] border px-3.5 text-left text-sm ${
                    linkedStayId === s.id
                      ? "border-[#2C694E] bg-[#AEEECB]/60 font-semibold text-[#316E52]"
                      : "border-[#E0BFB9] bg-white text-[#58413C]"
                  }`}
                >
                  <span className="truncate">
                    Host's ride · {s.title} ({s.cityName})
                  </span>
                  {linkedStayId === s.id ? <Check className="h-4 w-4 shrink-0" /> : null}
                </button>
              ))}
            </div>
          </FieldLabel>

          <MultiPhotoPicker
            photos={photoUris}
            onAdd={(uris) => setPhotoUris((prev) => [...prev, ...uris])}
            onRemove={(idx) => setPhotoUris((prev) => prev.filter((_, i) => i !== idx))}
          />
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4">
          <div className="space-y-1.5 rounded-[16px] bg-[#F5F3F0] p-4 text-sm">
            <p className="font-display text-lg font-bold text-[#1B1C1A]">{title || "Untitled ride"}</p>
            <p className="text-[#58413C]">
              {vehicleType} · {cityName} · {registrationPlate}
            </p>
            <p className="font-mono-tabular font-semibold text-[#1B1C1A]">
              ₹{Number(dailyRupees || 0).toLocaleString("en-IN")} / day · Deposit ₹
              {Number(depositRupees || 0).toLocaleString("en-IN")}
            </p>
            <p className="text-xs font-medium text-[#2C694E]">
              {linkedStayTitle
                ? `Linked to stay: ${linkedStayTitle}`
                : "Standalone · City-wide yellow-plate"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPublishNow((v) => !v)}
            className="flex min-h-[52px] w-full items-center justify-between rounded-[14px] border border-[#E0BFB9] bg-white px-4"
          >
            <div className="text-left">
              <p className="text-sm font-semibold text-[#1B1C1A]">Publish live immediately</p>
              <p className="text-xs text-[#58413C]">Visible on Home, Stay Detail & Ride Booking</p>
            </div>
            <span
              className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
                publishNow ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white" />
            </span>
          </button>
        </div>
      ) : null}
    </WizardShell>
  );
}

export function GuideFormSheet({
  initial,
  onClose,
  onSave,
}: {
  initial?: PartnerGuideRecord;
  onClose: () => void;
  onSave: (record: Omit<PartnerGuideRecord, "id" | "createdAt"> & { id?: string }) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [guideType, setGuideType] = useState<GuideType>(initial?.guideType ?? "SPOT");
  const [cityName, setCityName] = useState(initial?.cityName ?? "Goa");
  const [categoryLabel, setCategoryLabel] = useState(initial?.categoryLabel ?? "Local gem");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [priceRupees, setPriceRupees] = useState(String(initial?.priceRupees ?? 0));
  const [photoUris, setPhotoUris] = useState<string[]>(initial?.photoUris ?? []);
  const [publishNow, setPublishNow] = useState((initial?.status ?? "LIVE") === "LIVE");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!title.trim()) {
      setError("Enter a title for this Explore guide.");
      return;
    }
    onSave({
      id: initial?.id,
      title: title.trim(),
      guideType,
      cityName,
      categoryLabel: categoryLabel.trim() || guideType,
      description: description.trim(),
      priceRupees: Math.max(0, parseInt(priceRupees || "0", 10) || 0),
      photoUris,
      linkedStayId: initial?.linkedStayId ?? null,
      status: publishNow ? "LIVE" : "PAUSED",
    });
    onClose();
  };

  return (
    <WizardShell
      title={initial ? "Edit Explore guide" : "Add Explore guide"}
      steps={["Guide details"]}
      currentStep={0}
      onClose={onClose}
      error={error}
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-full border border-[#E0BFB9] px-5 text-sm font-semibold text-[#1B1C1A]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[48px] flex-1 rounded-full bg-[#2C694E] px-6 text-sm font-semibold text-white"
          >
            {publishNow ? "Publish guide" : "Save paused"}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <FieldLabel label="Type">
          <div className="grid grid-cols-3 gap-2">
            {(["SPOT", "DINING", "EXPERIENCE"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setGuideType(t)}
                className={`min-h-[42px] rounded-[12px] border text-xs font-semibold ${
                  guideType === t
                    ? "border-[#1B1C1A] bg-[#1B1C1A] text-white"
                    : "border-[#E0BFB9] bg-white text-[#1B1C1A]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </FieldLabel>

        <FieldLabel label="Title">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Reis Magos Fort Sunset"
            className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
          />
        </FieldLabel>

        <FieldLabel label="City">
          <div className="flex flex-wrap gap-2">
            {INDIAN_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCityName(c)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  cityName === c
                    ? "border-[#A6331B] bg-[#FDDBD4] text-[#A6331B]"
                    : "border-[#E0BFB9] bg-white text-[#58413C]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </FieldLabel>

        <div className="grid grid-cols-2 gap-3">
          <FieldLabel label="Category label">
            <input
              type="text"
              value={categoryLabel}
              onChange={(e) => setCategoryLabel(e.target.value)}
              placeholder="Viewpoint / Cafe"
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>
          <FieldLabel label="Entry / price (₹)">
            <input
              type="text"
              inputMode="numeric"
              value={priceRupees}
              onChange={(e) => setPriceRupees(e.target.value.replace(/\D/g, ""))}
              className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 font-mono-tabular text-sm outline-none focus:border-[#A6331B]"
            />
          </FieldLabel>
        </div>

        <FieldLabel label="Description">
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Best time to visit, dishes to order, or trail notes..."
            className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 py-3 text-sm outline-none focus:border-[#A6331B]"
          />
        </FieldLabel>

        <MultiPhotoPicker
          photos={photoUris}
          onAdd={(uris) => setPhotoUris((prev) => [...prev, ...uris])}
          onRemove={(idx) => setPhotoUris((prev) => prev.filter((_, i) => i !== idx))}
        />

        <button
          type="button"
          onClick={() => setPublishNow((v) => !v)}
          className="flex min-h-[48px] w-full items-center justify-between rounded-[12px] border border-[#E0BFB9] bg-white px-4"
        >
          <span className="text-sm font-semibold text-[#1B1C1A]">Publish live</span>
          <span
            className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
              publishNow ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white" />
          </span>
        </button>
      </div>
    </WizardShell>
  );
}

function WizardShell({
  title,
  steps,
  currentStep,
  onClose,
  error,
  children,
  footer,
}: {
  title: string;
  steps: string[];
  currentStep: number;
  onClose: () => void;
  error: string | null;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1C1A]/60 backdrop-blur-[2px] @min-[640px]:items-center @min-[640px]:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-slide-up flex max-h-[90vh] w-full max-w-[560px] flex-col rounded-t-[24px] bg-white p-5 @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1B1C1A]">{title}</h2>
            {steps.length > 1 ? (
              <p className="font-mono-tabular text-xs text-[#58413C]">
                Step {currentStep + 1} of {steps.length} · {steps[currentStep]}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wizard"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {steps.length > 1 ? (
          <div className="mt-3 flex gap-1.5">
            {steps.map((s, idx) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  idx <= currentStep ? "bg-[#A6331B]" : "bg-[#EAE2DE]"
                }`}
              />
            ))}
          </div>
        ) : null}

        <div className="mt-4 flex-1 overflow-y-auto pr-1">{children}</div>

        {error ? (
          <p className="mt-3 rounded-[10px] bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
            {error}
          </p>
        ) : null}

        <div className="mt-4 border-t border-[#EAE2DE] pt-4">{footer}</div>
      </div>
    </div>
  );
}

function FieldLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#58413C]">{label}</label>
      {children}
    </div>
  );
}

function StepperRow({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-[12px] border border-[#EAE2DE] bg-[#FBF9F6] px-3.5 py-2.5">
      <span className="text-sm font-medium text-[#1B1C1A]">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E0BFB9] bg-white disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-6 text-center font-mono-tabular text-sm font-bold">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E0BFB9] bg-white disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function MultiPhotoPicker({
  photos,
  onAdd,
  onRemove,
}: {
  photos: string[];
  onAdd: (uris: string[]) => void;
  onRemove: (idx: number) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#58413C]">
        Photos (original resolution preserved)
      </label>
      <label className="flex min-h-[72px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-[#A6331B]/50 bg-[#FDDBD4]/25 px-4 text-sm font-semibold text-[#A6331B] hover:bg-[#FDDBD4]/40">
        <ImagePlus className="h-5 w-5" />
        <span>Add photos from device</span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            readFilesFullRes(e.target.files, onAdd);
            e.target.value = "";
          }}
        />
      </label>
      {photos.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((uri, idx) => (
            <div key={idx} className="relative aspect-[4/3] overflow-hidden rounded-[10px]">
              <img src={uri} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label="Remove photo"
                className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
