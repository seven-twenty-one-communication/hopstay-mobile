import React, { useState } from "react";
import {
  AlertTriangle,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Gift,
  HelpCircle,
  Home,
  IdCard,
  Lock,
  Mail,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { ReviewRecord, UserNotificationPrefs, UserPrivacyPrefs, UserProfile } from "../models/types";
import { formatPaiseInr, formatPassDate } from "../utils/money";

function ModalFrame({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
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
        className="animate-slide-up flex max-h-[88vh] w-full max-w-[480px] flex-col rounded-t-[24px] bg-white @min-[640px]:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#E0BFB9] @min-[640px]:hidden" />
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE2DE] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#1B1C1A]">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-[#58413C]">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[#F5F3F0]"
          >
            <X className="h-5 w-5 text-[#1B1C1A]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

/* ==================== 1. VIEW PUBLIC PROFILE MODAL ==================== */
export function ViewProfileModal({
  profile,
  bookingsCount,
  partnerCount,
  reviews,
  onPickPhoto,
  onOpenSettings,
  onClose,
}: {
  profile: UserProfile;
  bookingsCount: number;
  partnerCount: number;
  reviews: ReviewRecord[];
  onPickPhoto: (dataUrl: string) => void;
  onOpenSettings: () => void;
  onClose: () => void;
}) {
  const initial = (profile.displayName || "H").charAt(0).toUpperCase();
  const joinedLabel = profile.joinedAt ? formatPassDate(profile.joinedAt) : "2026";
  const kycOk = profile.kycStatus === "VERIFIED_MASKED";

  const handleFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onPickPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <ModalFrame title="Public profile" subtitle="How hosts & guests see you" onClose={onClose}>
      <div className="space-y-5">
        <div className="flex flex-col items-center rounded-[20px] border border-[#EAE2DE] bg-[#FBF9F6] p-6 text-center">
          <div className="relative">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-24 w-24 rounded-full object-cover ring-4 ring-white shadow-hop-sm"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#A6331B] font-display text-3xl font-bold text-white ring-4 ring-white shadow-hop-sm">
                {initial}
              </div>
            )}
            <label
              aria-label="Change profile photo"
              className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#1B1C1A] text-white shadow-hop-sm hover:bg-[#A6331B]"
            >
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleFile(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <h3 className="mt-3 font-display text-xl font-bold text-[#1B1C1A]">
            {profile.displayName}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-[#58413C]">
            <MapPin className="h-3.5 w-3.5" />
            {profile.homeCity || "India"} · Joined {joinedLabel}
          </p>
          {profile.bio ? (
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#58413C]">{profile.bio}</p>
          ) : (
            <p className="mt-3 text-xs italic text-[#8C716B]">
              Add a short bio in Account settings so hosts get to know you.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="mt-4 min-h-[38px] rounded-full border border-[#E0BFB9] bg-white px-4 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
          >
            Edit profile
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-[14px] border border-[#EAE2DE] bg-white p-3">
            <p className="font-mono-tabular text-lg font-bold text-[#1B1C1A]">{bookingsCount}</p>
            <p className="text-[11px] text-[#58413C]">Trips</p>
          </div>
          <div className="rounded-[14px] border border-[#EAE2DE] bg-white p-3">
            <p className="font-mono-tabular text-lg font-bold text-[#1B1C1A]">{reviews.length}</p>
            <p className="text-[11px] text-[#58413C]">Reviews</p>
          </div>
          <div className="rounded-[14px] border border-[#EAE2DE] bg-white p-3">
            <p className="font-mono-tabular text-lg font-bold text-[#1B1C1A]">{partnerCount}</p>
            <p className="text-[11px] text-[#58413C]">Listings</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-display text-sm font-bold text-[#1B1C1A]">Confirmed information</h4>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#AEEECB] px-3 py-1 text-[11px] font-semibold text-[#316E52]">
              <Check className="h-3.5 w-3.5" />
              Phone verified
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                kycOk ? "bg-[#AEEECB] text-[#316E52]" : "bg-[#F5F3F0] text-[#58413C]"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {kycOk ? "DigiLocker KYC" : "KYC pending"}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                profile.dlVerified ? "bg-[#AEEECB] text-[#316E52]" : "bg-[#F5F3F0] text-[#58413C]"
              }`}
            >
              <IdCard className="h-3.5 w-3.5" />
              {profile.dlVerified ? `DL (${profile.dlClass})` : "DL not linked"}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-display text-sm font-bold text-[#1B1C1A]">Your reviews</h4>
          {reviews.length === 0 ? (
            <p className="rounded-[12px] bg-[#F5F3F0] p-3.5 text-xs text-[#58413C]">
              Reviews you leave after completed stays and rides appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {reviews.slice(0, 4).map((rev) => (
                <div key={rev.id} className="rounded-[12px] border border-[#EAE2DE] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1B1C1A]">{rev.targetType}</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-bold">
                      <Star className="h-3 w-3 fill-[#FDE047] text-[#1B1C1A]" />
                      {rev.rating}.0
                    </span>
                  </div>
                  {rev.comment ? <p className="mt-1 text-[#58413C]">{rev.comment}</p> : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}

/* ==================== 2. ACCOUNT SETTINGS MODAL ==================== */
export function AccountSettingsModal({
  profile,
  onSave,
  onClose,
}: {
  profile: UserProfile;
  onSave: (patch: {
    displayName: string;
    email: string;
    homeCity: string;
    bio: string;
    emergencyContact: string;
    notificationPrefs: UserNotificationPrefs;
  }) => void;
  onClose: () => void;
}) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(profile.email || "");
  const [homeCity, setHomeCity] = useState(profile.homeCity || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [emergencyContact, setEmergencyContact] = useState(profile.emergencyContact || "");
  const [notif, setNotif] = useState<UserNotificationPrefs>(
    profile.notificationPrefs ?? {
      bookingUpdates: true,
      messages: true,
      promotions: false,
    },
  );

  const toggleNotif = (key: keyof UserNotificationPrefs) =>
    setNotif((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <ModalFrame title="Account settings" subtitle="Personal info & notifications" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (displayName.trim().length < 2) return;
          onSave({
            displayName: displayName.trim(),
            email: email.trim(),
            homeCity: homeCity.trim(),
            bio: bio.trim(),
            emergencyContact: emergencyContact.trim(),
            notificationPrefs: notif,
          });
          onClose();
        }}
        className="space-y-4"
      >
        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#1B1C1A]">Full name</span>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#1B1C1A]">Email address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 @min-[480px]:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#1B1C1A]">Home city</span>
            <input
              type="text"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              placeholder="Mumbai, Bengaluru..."
              className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#1B1C1A]">Emergency contact</span>
            <input
              type="tel"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="+91 98765 00000"
              className="h-11 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-3 font-mono-tabular text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#1B1C1A]">Short bio</span>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell hosts a little about your travel style..."
            className="w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] p-3 text-sm text-[#1B1C1A] outline-none focus:border-[#A6331B]"
          />
        </label>

        <div className="space-y-2.5 border-t border-[#EAE2DE] pt-3">
          <p className="font-display text-sm font-bold text-[#1B1C1A]">Notifications</p>
          {(
            [
              ["bookingUpdates", "Booking & OTP updates", "Confirmations, refunds & handover alerts"],
              ["messages", "Host & partner messages", "Direct chat replies from stays or riders"],
              ["promotions", "Deals & travel credits", "Seasonal promo codes & referral bonuses"],
            ] as const
          ).map(([key, label, desc]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleNotif(key)}
              className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#EAE2DE] bg-[#FBF9F6] px-3.5 py-2.5 text-left"
            >
              <div>
                <p className="text-xs font-semibold text-[#1B1C1A]">{label}</p>
                <p className="text-[11px] text-[#58413C]">{desc}</p>
              </div>
              <span
                className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  notif[key] ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white" />
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-[12px] bg-[#F5F3F0] px-3.5 py-2.5 text-[11px] text-[#58413C]">
          Region: <strong className="text-[#1B1C1A]">India · English (en-IN)</strong> · Currency:{" "}
          <strong className="font-mono-tabular text-[#1B1C1A]">INR (₹)</strong> · Timezone:{" "}
          <strong className="font-mono-tabular text-[#1B1C1A]">IST</strong>
        </div>

        <button
          type="submit"
          className="min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white hover:bg-[#C84B31]"
        >
          Save settings
        </button>
      </form>
    </ModalFrame>
  );
}

/* ==================== 3. GET HELP MODAL ==================== */
const FAQS = [
  {
    q: "Why is DigiLocker KYC required at booking?",
    a: "Indian hospitality and commercial self-drive rental guidelines require identity verification. Hopstay stores only your masked verification status — never raw Aadhaar numbers or document scans.",
  },
  {
    q: "How does Ride Handover OTP work?",
    a: "After confirming a scooty, bike, or self-drive car, a 4-digit yellow OTP badge appears on your Trips pass. Share it with the host or vendor during pickup inspection to start your trip.",
  },
  {
    q: "What is the cancellation & refund policy?",
    a: "Stays refunded 100% if cancelled 48+ hours before check-in, or 50% within 48 hours. Rides receive a full rental refund plus 100% deposit release before handover.",
  },
  {
    q: "Where can I download my GST tax invoice?",
    a: "Open the Trips tab and tap Invoice on any confirmed or completed stay or ride booking to print or save a PDF with CGST/SGST split.",
  },
];

export function GetHelpModal({
  onShowToast,
  onClose,
}: {
  onShowToast: (msg: string, tone?: "default" | "success" | "error") => void;
  onClose: () => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <ModalFrame title="Get help" subtitle="24×7 support & FAQs" onClose={onClose}>
      <div className="space-y-4">
        <div className="rounded-[16px] bg-[#FFDAD6] p-4 text-[#BA1A1A]">
          <div className="flex items-center gap-2 font-display text-sm font-bold">
            <AlertTriangle className="h-4 w-4" />
            <span>Emergency assistance (India)</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed">
            For immediate safety emergencies during a stay or ride, call national emergency helpline{" "}
            <strong className="font-mono-tabular">112</strong> (Police, Ambulance & Fire).
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#1B1C1A]">
            <HelpCircle className="h-4 w-4 text-[#00647D]" />
            Frequently asked questions
          </h3>
          <div className="divide-y divide-[#EAE2DE] rounded-[14px] border border-[#EAE2DE]">
            {FAQS.map((item, idx) => {
              const open = openIdx === idx;
              return (
                <div key={item.q} className="p-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#1B1C1A]"
                  >
                    <span>{item.q}</span>
                    {open ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#58413C]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#58413C]" />
                    )}
                  </button>
                  {open ? (
                    <p className="mt-2 text-xs leading-relaxed text-[#58413C]">{item.a}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText("support@hopstay.in");
              onShowToast("Copied support@hopstay.in", "success");
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E0BFB9] bg-white px-3 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
          >
            <Mail className="h-4 w-4 text-[#A6331B]" />
            Email support
          </button>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText("+91 80000 11223");
              onShowToast("Support hotline copied", "success");
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#1B1C1A] px-3 text-xs font-semibold text-white"
          >
            <Phone className="h-4 w-4" />
            Call hotline
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

/* ==================== 4. REFER A FRIEND / REFER A HOST MODAL ==================== */
export function ReferralModal({
  mode,
  displayName,
  onShowToast,
  onClose,
}: {
  mode: "FRIEND" | "HOST";
  displayName: string;
  onShowToast: (msg: string, tone?: "default" | "success" | "error") => void;
  onClose: () => void;
}) {
  const isHost = mode === "HOST";
  const slug = (displayName || "HOP").replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase() || "HOP";
  const code = isHost ? `HOST-${slug}2K` : `HOP-${slug}500`;
  const rewardPaise = isHost ? 200000 : 50000;
  const shareText = isHost
    ? `List your stay or yellow-plate ride on Hopstay using my partner referral code ${code} and we both earn ${formatPaiseInr(rewardPaise)} after your first completed booking.`
    : `Join Hopstay for curated Indian stays & yellow-plate rides! Use code ${code} for ${formatPaiseInr(rewardPaise)} off your first trip.`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      onShowToast("Referral code copied!", "success");
    } catch {
      onShowToast(code);
    }
  };

  const shareInvite = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: isHost ? "Host on Hopstay" : "Travel with Hopstay",
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        onShowToast("Invite link copied to clipboard", "success");
      }
    } catch {
      // cancelled
    }
  };

  return (
    <ModalFrame
      title={isHost ? "Refer a host" : "Refer a friend"}
      subtitle={isHost ? "Grow stays & yellow-plate rides" : "Share Hopstay travel credits"}
      onClose={onClose}
    >
      <div className="space-y-4 text-center">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
            isHost ? "bg-[#FDE047] text-[#1B1C1A]" : "bg-[#FDDBD4] text-[#A6331B]"
          }`}
        >
          {isHost ? <Home className="h-7 w-7" /> : <Gift className="h-7 w-7" />}
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-[#1B1C1A]">
            Earn {formatPaiseInr(rewardPaise)} {isHost ? "per partner" : "travel credit"}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#58413C]">
            {isHost
              ? "Invite a villa owner, homestay host, or commercial yellow-plate vehicle partner. Your bonus credits automatically after their first completed booking."
              : "Invite friends to book stays or rides on Hopstay. They get ₹500 off their first stay, and you earn ₹500 credit once they check in."}
          </p>
        </div>

        <div className="rounded-[16px] border border-dashed border-[#A6331B] bg-[#FBF9F6] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#58413C]">
            Your referral code
          </p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold tracking-wider text-[#1B1C1A]">
            {code}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[#E0BFB9] bg-white px-4 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
          >
            <Copy className="h-4 w-4" />
            Copy code
          </button>
          <button
            type="button"
            onClick={() => void shareInvite()}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-[#A6331B] px-4 text-xs font-semibold text-white hover:bg-[#C84B31]"
          >
            <Share2 className="h-4 w-4" />
            Share invite
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

/* ==================== 5. PRIVACY MODAL ==================== */
export function PrivacyModal({
  profile,
  onSavePrivacy,
  onExportData,
  onRequestDelete,
  onClose,
}: {
  profile: UserProfile;
  onSavePrivacy: (prefs: UserPrivacyPrefs) => void;
  onExportData: () => void;
  onRequestDelete: () => void;
  onClose: () => void;
}) {
  const [prefs, setPrefs] = useState<UserPrivacyPrefs>(
    profile.privacyPrefs ?? {
      showPublicReviews: true,
      shareTripCityOnly: true,
      marketingEmails: false,
    },
  );

  const toggle = (key: keyof UserPrivacyPrefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    onSavePrivacy(next);
  };

  return (
    <ModalFrame title="Privacy & data" subtitle="Your identity & visibility controls" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-[14px] bg-[#AEEECB]/55 p-3.5 text-[#316E52]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-xs leading-relaxed">
            Hopstay stores only masked DigiLocker verification status (`VERIFIED_MASKED`). Raw
            Aadhaar, PAN, and document scans are never stored or shared with hosts.
          </p>
        </div>

        <div className="space-y-2.5">
          {(
            [
              ["showPublicReviews", "Show reviews on public profile", "Allow guests & hosts to see your ratings"],
              ["shareTripCityOnly", "Show city only before confirmation", "Hide exact phone/contact pre-booking"],
              ["marketingEmails", "Personalized recommendations", "Occasional destination & offer alerts"],
            ] as const
          ).map(([key, label, desc]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggle(key)}
              className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#EAE2DE] bg-[#FBF9F6] px-3.5 py-3 text-left"
            >
              <div>
                <p className="text-xs font-semibold text-[#1B1C1A]">{label}</p>
                <p className="text-[11px] text-[#58413C]">{desc}</p>
              </div>
              <span
                className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  prefs[key] ? "justify-end bg-[#2C694E]" : "justify-start bg-[#E0BFB9]"
                }`}
              >
                <span className="h-5 w-5 rounded-full bg-white" />
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onExportData}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#E0BFB9] bg-white px-4 text-xs font-semibold text-[#1B1C1A] hover:bg-[#F5F3F0]"
        >
          <Download className="h-4 w-4" />
          Download my data (JSON)
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onRequestDelete();
          }}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#FFDAD6] px-4 text-xs font-semibold text-[#BA1A1A] hover:opacity-90"
        >
          <Trash2 className="h-4 w-4" />
          Delete account & reset data
        </button>
      </div>
    </ModalFrame>
  );
}

/* ==================== 6. LEGAL MODAL ==================== */
const LEGAL_SECTIONS = {
  TERMS: {
    label: "Terms",
    title: "Terms of Service",
    body: [
      "Hopstay connects travellers with verified stay hosts and licensed commercial yellow-plate vehicle rental partners across India.",
      "All pricing, fees, promo discounts, taxes, and deposits are computed strictly in Indian Rupees (integer paise).",
      "Guests agree to complete mandatory DigiLocker identity verification prior to confirming bookings, and valid Driving Licence verification before renting self-drive vehicles.",
    ],
  },
  PRIVACY: {
    label: "Privacy",
    title: "Privacy Policy",
    body: [
      "We follow data minimization under India's DPDP Act: only masked KYC/DL verification references are retained alongside your account.",
      "Pre-booking chat messages protect user privacy by restricting off-platform contact exchange until a reservation is confirmed.",
      "You may export or permanently delete your local account data anytime from Profile → Privacy.",
    ],
  },
  CANCELLATION: {
    label: "Refunds",
    title: "Cancellation & Refund Policy",
    body: [
      "Stays cancelled 48+ hours before check-in receive a 100% refund; cancellations within 48 hours receive a 50% refund.",
      "Self-drive rides cancelled before Handover OTP verification receive a full rental refund plus 100% refundable security deposit release.",
      "Refunds are processed back to the original payment method within 5–7 business days.",
    ],
  },
  COMPLIANCE: {
    label: "Compliance",
    title: "GST & Rental Compliance",
    body: [
      "Stay GST slabs follow Indian tax rules: 12% for nightly tariff ≤ ₹7,500 (SAC 996311) and 18% above ₹7,500.",
      "Self-drive rentals (SAC 996601) must carry valid commercial yellow registration plates under the Rent-a-Cab / Rent-a-Motorcycle scheme.",
      "Refundable vehicle security deposits are tracked separately as non-taxable liabilities.",
    ],
  },
} as const;

export function LegalModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<keyof typeof LEGAL_SECTIONS>("TERMS");
  const current = LEGAL_SECTIONS[tab];

  return (
    <ModalFrame title="Legal" subtitle="Hopstay Hospitality Pvt. Ltd. · India" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-1 rounded-full bg-[#F5F3F0] p-1">
          {(Object.keys(LEGAL_SECTIONS) as Array<keyof typeof LEGAL_SECTIONS>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`min-h-[34px] rounded-full px-1 text-[11px] font-semibold transition-colors ${
                tab === key ? "bg-[#1B1C1A] text-white" : "text-[#58413C]"
              }`}
            >
              {LEGAL_SECTIONS[key].label}
            </button>
          ))}
        </div>

        <div className="space-y-3 rounded-[16px] border border-[#EAE2DE] bg-[#FBF9F6] p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#A6331B]" />
            <h3 className="font-display text-sm font-bold text-[#1B1C1A]">{current.title}</h3>
          </div>
          {current.body.map((para) => (
            <p key={para} className="text-xs leading-relaxed text-[#58413C]">
              {para}
            </p>
          ))}
          <p className="pt-2 font-mono-tabular text-[10px] text-[#8C716B]">
            Last updated: December 2026 · Version 1.0
          </p>
        </div>
      </div>
    </ModalFrame>
  );
}
