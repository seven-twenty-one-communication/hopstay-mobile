import React, { useEffect, useState } from "react";
import {
  Bike,
  ChevronRight,
  Home,
  IdCard,
  LogOut,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { ConfirmDialog } from "../components/Navigation";
import { DigiLockerKycSheet } from "../components/BookingModals";

export function ProfileScreen() {
  const {
    data,
    isSignedIn,
    openAuth,
    updateDisplayName,
    verifyDigiLockerKyc,
    verifyDrivingLicence,
    enterPartnerMode,
    signOut,
    deleteAccountAndReset,
    selectTravellerTab,
  } = useHopstay();

  const [nameInput, setNameInput] = useState(data.profile?.displayName ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showKycSheet, setShowKycSheet] = useState(false);

  const kycVerified = data.profile?.kycStatus === "VERIFIED_MASKED";
  const dlVerified = Boolean(data.profile?.dlVerified);

  useEffect(() => {
    setNameInput(data.profile?.displayName ?? "");
  }, [data.profile?.displayName]);

  const savedCount = data.wishlistIds.length;
  const bookingsCount = data.bookings.length + data.vehicleEnquiries.length;
  const partnerCount =
    data.hostListings.length + data.partnerVehicles.length + data.partnerGuides.length;

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-24 @min-[600px]:pb-12">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[680px] items-center justify-between px-4">
          <h1 className="font-display text-2xl font-bold text-[#1B1C1A]">Profile</h1>
          {isSignedIn ? (
            <button
              type="button"
              onClick={signOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E0BFB9] px-3.5 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-5 px-4 pt-5">
        {!isSignedIn ? (
          <div className="rounded-[20px] border border-[#E0BFB9] bg-white p-6">
            <div className="flex items-center gap-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#A6331B] text-white">
                <User className="h-7 w-7" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1B1C1A]">
                  Welcome to Hopstay
                </h2>
                <p className="text-sm text-[#58413C]">
                  Sign in once to book stays, rides, and switch into Partner mode.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openAuth}
              className="mt-5 min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
            >
              Sign in with +91 phone
            </button>
          </div>
        ) : (
          <>
            {/* Identity Card + Inline Name Edit */}
            <section className="space-y-4 rounded-[20px] border border-[#E0BFB9] bg-white p-5">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#A6331B] font-display text-xl font-bold text-white">
                  {(data.profile?.displayName?.charAt(0) || "T").toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-lg font-bold text-[#1B1C1A]">
                    {data.profile?.displayName}
                  </h2>
                  <p className="font-mono-tabular text-xs text-[#58413C]">
                    {data.profile?.phone}
                  </p>
                  {data.profile?.phoneVerified ? (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#AEEECB] px-2 py-0.5 text-[11px] font-semibold text-[#316E52]">
                      <ShieldCheck className="h-3 w-3" />
                      Phone verified
                    </span>
                  ) : null}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateDisplayName(nameInput);
                }}
                className="flex flex-col gap-2 @min-[640px]:flex-row"
              >
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  aria-label="Display name"
                  placeholder="Display name"
                  className="min-h-[46px] flex-1 rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3.5 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                />
                <button
                  type="submit"
                  className="min-h-[46px] rounded-full bg-[#1B1C1A] px-5 text-sm font-semibold text-white hover:opacity-90"
                >
                  Save name
                </button>
              </form>
            </section>

            {/* Stats Row */}
            <section className="grid grid-cols-3 gap-3">
              <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-4 text-center">
                <p className="font-mono-tabular text-2xl font-bold text-[#1B1C1A]">{savedCount}</p>
                <p className="mt-0.5 text-xs text-[#58413C]">Saved</p>
              </div>
              <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-4 text-center">
                <p className="font-mono-tabular text-2xl font-bold text-[#1B1C1A]">
                  {bookingsCount}
                </p>
                <p className="mt-0.5 text-xs text-[#58413C]">Bookings</p>
              </div>
              <div className="rounded-[16px] border border-[#E0BFB9] bg-white p-4 text-center">
                <p className="font-mono-tabular text-2xl font-bold text-[#1B1C1A]">
                  {partnerCount}
                </p>
                <p className="mt-0.5 text-xs text-[#58413C]">Partner listings</p>
              </div>
            </section>

            {/* Identity & Driving Licence (DigiLocker) */}
            <section className="space-y-3 rounded-[20px] border border-[#E0BFB9] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[#1B1C1A]">
                    DigiLocker verification
                  </h3>
                  <p className="text-xs text-[#58413C]">
                    Masked status only — speeds up stay & ride checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKycSheet(true)}
                  className="min-h-[38px] shrink-0 rounded-full bg-[#2C694E] px-4 text-xs font-semibold text-white"
                >
                  {kycVerified && dlVerified ? "Update" : "Verify"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-tabular text-[11px] font-semibold ${
                    kycVerified
                      ? "bg-[#AEEECB] text-[#316E52]"
                      : "bg-[#F5F3F0] text-[#58413C]"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {kycVerified ? `KYC ${data.profile?.kycMaskedRef}` : "KYC pending"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-tabular text-[11px] font-semibold ${
                    dlVerified
                      ? "bg-[#AEEECB] text-[#316E52]"
                      : "bg-[#F5F3F0] text-[#58413C]"
                  }`}
                >
                  <IdCard className="h-3.5 w-3.5" />
                  {dlVerified ? `DL ${data.profile?.dlMaskedRef} (${data.profile?.dlClass})` : "DL not linked"}
                </span>
              </div>
            </section>

            {/* Role Switchers / Unified Partner Mode Entry */}
            <section className="space-y-3 rounded-[20px] border border-[#E0BFB9] bg-white p-5">
              <div>
                <h3 className="font-display text-base font-bold text-[#1B1C1A]">Switch mode</h3>
                <p className="text-xs text-[#58413C]">
                  One login for travelling, hosting stays, and renting yellow-plate vehicles.
                </p>
              </div>

              <button
                type="button"
                onClick={() => selectTravellerTab("explore")}
                className="flex min-h-[60px] w-full items-center gap-3 rounded-[14px] border border-[#A6331B] bg-[#FDDBD4]/35 px-4 text-left"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A6331B] text-white">
                  <User className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-[#1B1C1A]">Traveller</p>
                  <p className="text-xs text-[#58413C]">Active · Browse stays, rides & trips</p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#58413C]" />
              </button>

              <button
                type="button"
                data-testid="profile-open-partner-stays"
                onClick={() => enterPartnerMode("STAYS")}
                className="flex min-h-[60px] w-full items-center gap-3 rounded-[14px] bg-[#1B1C1A] px-4 text-left text-white transition-opacity hover:opacity-95"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A6331B] text-white">
                  <Home className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold">Partner mode</p>
                  <p className="text-xs text-white/75">Manage stays, linked rides & Explore guides</p>
                </div>
                <ChevronRight className="h-4 w-4 text-white/75" />
              </button>

              <button
                type="button"
                data-testid="profile-open-partner-rides"
                onClick={() => enterPartnerMode("RIDES")}
                className="flex min-h-[60px] w-full items-center gap-3 rounded-[14px] border border-[#E0BFB9] bg-[#F5F3F0] px-4 text-left transition-colors hover:bg-[#EAE2DE]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDE047] text-[#1B1C1A]">
                  <Bike className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-[#1B1C1A]">Vehicle partner</p>
                  <p className="text-xs text-[#58413C]">
                    Opens Partner mode focused on yellow-plate rides
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#58413C]" />
              </button>
            </section>

            {/* Destructive Reset */}
            <section className="rounded-[20px] border border-[#FFDAD6] bg-white p-5">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#FFDAD6] px-5 text-sm font-semibold text-[#BA1A1A] hover:opacity-90"
              >
                <Trash2 className="h-4 w-4" />
                Delete account & reset data
              </button>
            </section>
          </>
        )}
      </main>

      {confirmDelete ? (
        <ConfirmDialog
          title="Delete account & reset data?"
          message="This clears your local Hopstay profile, saved wishlist, bookings, partner stays, rides, and guides from this browser."
          confirmLabel="Delete & reset"
          destructive
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            deleteAccountAndReset();
          }}
        />
      ) : null}

      {showKycSheet ? (
        <DigiLockerKycSheet
          requireDrivingLicence
          requiredVehicleClass="BOTH"
          initialKycVerified={kycVerified}
          initialDlVerified={dlVerified}
          onClose={() => setShowKycSheet(false)}
          onComplete={({ docType, kycMaskedRef, dlMaskedRef, dlClass }) => {
            verifyDigiLockerKyc(docType, kycMaskedRef);
            if (dlMaskedRef && dlClass) verifyDrivingLicence(dlMaskedRef, dlClass);
            setShowKycSheet(false);
          }}
        />
      ) : null}
    </div>
  );
}
