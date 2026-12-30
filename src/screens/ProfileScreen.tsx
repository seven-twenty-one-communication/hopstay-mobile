import React, { useState } from "react";
import {
  Bike,
  Camera,
  ChevronRight,
  FileText,
  Gift,
  HelpCircle,
  Home,
  IdCard,
  Lock,
  LogOut,
  MessageSquare,
  Settings,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { useHopstay } from "../context/HopstayContext";
import { ConfirmDialog } from "../components/Navigation";
import { DigiLockerKycSheet } from "../components/BookingModals";
import {
  AccountSettingsModal,
  GetHelpModal,
  LegalModal,
  PrivacyModal,
  ReferralModal,
  ViewProfileModal,
} from "../components/ProfileModals";

type ActiveProfileModal =
  | null
  | "VIEW"
  | "SETTINGS"
  | "HELP"
  | "REFER_FRIEND"
  | "REFER_HOST"
  | "PRIVACY"
  | "LEGAL";

export function ProfileScreen() {
  const {
    data,
    isSignedIn,
    openAuth,
    updateProfile,
    verifyDigiLockerKyc,
    verifyDrivingLicence,
    enterPartnerMode,
    signOut,
    deleteAccountAndReset,
    selectTravellerTab,
    navigate,
    showToast,
  } = useHopstay();

  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showKycSheet, setShowKycSheet] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveProfileModal>(null);

  const profile = data.profile;
  const kycVerified = profile?.kycStatus === "VERIFIED_MASKED";
  const dlVerified = Boolean(profile?.dlVerified);

  const savedCount = data.wishlistIds.length;
  const bookingsCount = data.bookings.length + data.vehicleEnquiries.length;
  const partnerCount =
    data.hostListings.length + data.partnerVehicles.length + data.partnerGuides.length;
  const threadCount = new Set(data.messages.map((m) => m.threadId)).size;

  const handlePhotoFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      if (result) {
        updateProfile({ avatarUrl: result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportData = () => {
    try {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `hopstay-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("Downloaded your Hopstay data (JSON)", "success");
    } catch {
      void navigator.clipboard?.writeText(JSON.stringify(data, null, 2));
      showToast("Data export copied to clipboard", "success");
    }
  };

  const openAuthOr = (modal: Exclude<ActiveProfileModal, null>) => {
    if (!isSignedIn || !profile) {
      openAuth();
      return;
    }
    setActiveModal(modal);
  };

  return (
    <div className="min-h-full bg-[#FBF9F6] pb-24 @min-[600px]:pb-12">
      <header className="sticky top-0 z-30 border-b border-[#EAE2DE] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[680px] items-center justify-between px-4">
          <h1 className="font-display text-2xl font-bold text-[#1B1C1A]">Profile</h1>
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E0BFB9] px-3.5 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[680px] space-y-5 px-4 pt-5">
        {!isSignedIn || !profile ? (
          <>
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

            <section className="divide-y divide-[#EAE2DE] rounded-[20px] border border-[#E0BFB9] bg-white px-5">
              <button
                type="button"
                onClick={() => setActiveModal("HELP")}
                className="flex min-h-[56px] w-full items-center gap-3 text-left"
              >
                <HelpCircle className="h-5 w-5 text-[#1B1C1A]" />
                <span className="flex-1 text-sm font-semibold text-[#1B1C1A]">Get help</span>
                <ChevronRight className="h-4 w-4 text-[#58413C]" />
              </button>
              <button
                type="button"
                onClick={() => setActiveModal("LEGAL")}
                className="flex min-h-[56px] w-full items-center gap-3 text-left"
              >
                <FileText className="h-5 w-5 text-[#1B1C1A]" />
                <span className="flex-1 text-sm font-semibold text-[#1B1C1A]">Legal</span>
                <ChevronRight className="h-4 w-4 text-[#58413C]" />
              </button>
            </section>
          </>
        ) : (
          <>
            {/* Identity Card with Full-Res Profile Photo Upload + View Profile */}
            <section className="rounded-[20px] border border-[#E0BFB9] bg-white p-5">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="h-16 w-16 rounded-full object-cover ring-2 ring-[#EAE2DE]"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#A6331B] font-display text-2xl font-bold text-white">
                      {(profile.displayName?.charAt(0) || "T").toUpperCase()}
                    </span>
                  )}
                  <label
                    aria-label="Upload profile photo"
                    title="Change profile photo"
                    className="absolute -right-1 -bottom-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1B1C1A] text-white ring-2 ring-white hover:bg-[#A6331B]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handlePhotoFile(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-lg font-bold text-[#1B1C1A]">
                    {profile.displayName}
                  </h2>
                  <p className="font-mono-tabular text-xs text-[#58413C]">
                    {profile.phone}
                    {profile.homeCity ? ` · ${profile.homeCity}` : ""}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {profile.phoneVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#AEEECB] px-2 py-0.5 text-[11px] font-semibold text-[#316E52]">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </span>
                    ) : null}
                    {profile.avatarUrl ? (
                      <button
                        type="button"
                        onClick={() => updateProfile({ avatarUrl: undefined })}
                        className="text-[11px] font-semibold text-[#BA1A1A] hover:underline"
                      >
                        Remove photo
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal("VIEW")}
                  className="min-h-[42px] flex-1 rounded-full border border-[#E0BFB9] bg-[#FBF9F6] px-4 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
                >
                  View profile
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal("SETTINGS")}
                  className="min-h-[42px] flex-1 rounded-full bg-[#1B1C1A] px-4 text-xs font-semibold text-white hover:opacity-90"
                >
                  Edit profile
                </button>
              </div>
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
                    Masked status only — mandatory for stay & ride checkout.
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
                  {kycVerified ? `KYC ${profile.kycMaskedRef}` : "KYC pending"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono-tabular text-[11px] font-semibold ${
                    dlVerified
                      ? "bg-[#AEEECB] text-[#316E52]"
                      : "bg-[#F5F3F0] text-[#58413C]"
                  }`}
                >
                  <IdCard className="h-3.5 w-3.5" />
                  {dlVerified ? `DL ${profile.dlMaskedRef} (${profile.dlClass})` : "DL not linked"}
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

            {/* Account & Referrals */}
            <section className="rounded-[20px] border border-[#E0BFB9] bg-white px-5 py-2">
              <h3 className="pt-3 pb-1 font-display text-xs font-bold uppercase tracking-wider text-[#58413C]">
                Account & Referrals
              </h3>
              <div className="divide-y divide-[#EAE2DE]">
                <button
                  type="button"
                  onClick={() => navigate({ screen: "Messages" })}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <MessageSquare className="h-5 w-5 text-[#A6331B]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Messages</p>
                    <p className="text-xs text-[#58413C]">Chats with stay hosts & ride partners</p>
                  </div>
                  {threadCount > 0 ? (
                    <span className="rounded-full bg-[#A6331B] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-white">
                      {threadCount}
                    </span>
                  ) : null}
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthOr("VIEW")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <User className="h-5 w-5 text-[#1B1C1A]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">View profile</p>
                    <p className="text-xs text-[#58413C]">Public photo, badges & reviews</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthOr("SETTINGS")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <Settings className="h-5 w-5 text-[#1B1C1A]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Account settings</p>
                    <p className="text-xs text-[#58413C]">Name, email, emergency contact & alerts</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthOr("REFER_FRIEND")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <Gift className="h-5 w-5 text-[#A6331B]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Refer a friend</p>
                    <p className="text-xs text-[#58413C]">Earn ₹500 travel credit</p>
                  </div>
                  <span className="rounded-full bg-[#FDDBD4] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#A6331B]">
                    ₹500
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthOr("REFER_HOST")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <Home className="h-5 w-5 text-[#1B1C1A]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Refer a host</p>
                    <p className="text-xs text-[#58413C]">Invite a stay or yellow-plate partner</p>
                  </div>
                  <span className="rounded-full bg-[#FDE047] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#1B1C1A]">
                    ₹2,000
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>
              </div>
            </section>

            {/* Support & Legal */}
            <section className="rounded-[20px] border border-[#E0BFB9] bg-white px-5 py-2">
              <h3 className="pt-3 pb-1 font-display text-xs font-bold uppercase tracking-wider text-[#58413C]">
                Support & Legal
              </h3>
              <div className="divide-y divide-[#EAE2DE]">
                <button
                  type="button"
                  onClick={() => setActiveModal("HELP")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <HelpCircle className="h-5 w-5 text-[#00647D]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Get help</p>
                    <p className="text-xs text-[#58413C]">FAQs, 24×7 support & 112 SOS</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>

                <button
                  type="button"
                  onClick={() => openAuthOr("PRIVACY")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <Lock className="h-5 w-5 text-[#2C694E]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Privacy</p>
                    <p className="text-xs text-[#58413C]">Masked KYC, visibility & data export</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal("LEGAL")}
                  className="flex min-h-[56px] w-full items-center gap-3 text-left"
                >
                  <FileText className="h-5 w-5 text-[#1B1C1A]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1B1C1A]">Legal</p>
                    <p className="text-xs text-[#58413C]">Terms, refunds & GST compliance</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#58413C]" />
                </button>
              </div>
            </section>

            {/* Session & Destructive Reset */}
            <section className="space-y-2.5 rounded-[20px] border border-[#E0BFB9] bg-white p-5">
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#1B1C1A] bg-white px-5 text-sm font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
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

      {confirmSignOut ? (
        <ConfirmDialog
          title="Log out of Hopstay?"
          message="Your bookings, wishlist, and Partner listings stay safely saved on this device."
          confirmLabel="Log out"
          onCancel={() => setConfirmSignOut(false)}
          onConfirm={() => {
            setConfirmSignOut(false);
            signOut();
          }}
        />
      ) : null}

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

      {activeModal === "VIEW" && profile ? (
        <ViewProfileModal
          profile={profile}
          bookingsCount={bookingsCount}
          partnerCount={partnerCount}
          reviews={data.reviews}
          onPickPhoto={(dataUrl) => updateProfile({ avatarUrl: dataUrl })}
          onOpenSettings={() => setActiveModal("SETTINGS")}
          onClose={() => setActiveModal(null)}
        />
      ) : null}

      {activeModal === "SETTINGS" && profile ? (
        <AccountSettingsModal
          profile={profile}
          onSave={(patch) => updateProfile(patch)}
          onClose={() => setActiveModal(null)}
        />
      ) : null}

      {activeModal === "HELP" ? (
        <GetHelpModal onShowToast={showToast} onClose={() => setActiveModal(null)} />
      ) : null}

      {(activeModal === "REFER_FRIEND" || activeModal === "REFER_HOST") && profile ? (
        <ReferralModal
          mode={activeModal === "REFER_HOST" ? "HOST" : "FRIEND"}
          displayName={profile.displayName}
          onShowToast={showToast}
          onClose={() => setActiveModal(null)}
        />
      ) : null}

      {activeModal === "PRIVACY" && profile ? (
        <PrivacyModal
          profile={profile}
          onSavePrivacy={(privacyPrefs) => updateProfile({ privacyPrefs })}
          onExportData={handleExportData}
          onRequestDelete={() => setConfirmDelete(true)}
          onClose={() => setActiveModal(null)}
        />
      ) : null}

      {activeModal === "LEGAL" ? (
        <LegalModal onClose={() => setActiveModal(null)} />
      ) : null}
    </div>
  );
}
