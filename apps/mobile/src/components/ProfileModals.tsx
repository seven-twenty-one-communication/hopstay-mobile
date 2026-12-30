import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii, spacing } from '../theme/tokens';
import {
  ReviewRecord,
  UserNotificationPrefs,
  UserPrivacyPrefs,
  UserProfile,
} from '../types/models';
import { formatPaiseInr, formatShortDate } from '../data/money';
import { HsText } from './Primitives';

function SheetShell({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.grabber} />
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading" style={{ fontSize: 18 }}>
                {title}
              </HsText>
              {subtitle ? (
                <HsText variant="caption" color={colors.muted}>
                  {subtitle}
                </HsText>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel={`Close ${title}`}
            >
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetBody}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ==================== 1. VIEW PUBLIC PROFILE ==================== */
export function ViewProfileModal({
  visible,
  profile,
  bookingsCount,
  partnerCount,
  reviews,
  onChangePhoto,
  onOpenSettings,
  onClose,
}: {
  visible: boolean;
  profile: UserProfile | null;
  bookingsCount: number;
  partnerCount: number;
  reviews: ReviewRecord[];
  onChangePhoto: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
}) {
  if (!profile) return null;
  const initial = (profile.displayName || 'H').slice(0, 1).toUpperCase();
  const kycOk = profile.kycStatus === 'VERIFIED_MASKED';

  return (
    <SheetShell
      visible={visible}
      title="Public profile"
      subtitle="How hosts & guests see you"
      onClose={onClose}
    >
      <View style={styles.profileHero}>
        <View style={styles.avatarWrap}>
          {profile.avatarUrl ? (
            <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImg} />
          ) : (
            <View style={styles.avatarFallback}>
              <HsText variant="display" color={colors.inkInverse} style={{ fontSize: 32 }}>
                {initial}
              </HsText>
            </View>
          )}
          <Pressable
            onPress={onChangePhoto}
            style={styles.camBadge}
            accessibilityLabel="Change profile photo"
          >
            <Ionicons name="camera" size={14} color={colors.inkInverse} />
          </Pressable>
        </View>
        <HsText variant="heading" style={{ marginTop: 10 }}>
          {profile.displayName}
        </HsText>
        <HsText variant="caption" color={colors.muted}>
          {profile.homeCity || 'India'} · Joined {profile.joinedAt ? formatShortDate(profile.joinedAt) : '2026'}
        </HsText>
        <HsText
          variant="caption"
          color={colors.muted}
          style={{ marginTop: 8, textAlign: 'center', fontStyle: profile.bio ? 'normal' : 'italic' }}
        >
          {profile.bio || 'Add a short bio in Account settings so hosts get to know you.'}
        </HsText>
        <Pressable
          onPress={() => {
            onClose();
            onOpenSettings();
          }}
          style={styles.outlinePillBtn}
        >
          <HsText variant="caption" style={{ fontWeight: '700' }}>
            Edit profile
          </HsText>
        </Pressable>
      </View>

      <View style={styles.statGrid}>
        <View style={styles.statCard}>
          <HsText variant="monoBold">{bookingsCount}</HsText>
          <HsText variant="caption" color={colors.muted}>Trips</HsText>
        </View>
        <View style={styles.statCard}>
          <HsText variant="monoBold">{reviews.length}</HsText>
          <HsText variant="caption" color={colors.muted}>Reviews</HsText>
        </View>
        <View style={styles.statCard}>
          <HsText variant="monoBold">{partnerCount}</HsText>
          <HsText variant="caption" color={colors.muted}>Listings</HsText>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <HsText variant="subheading">Confirmed information</HsText>
        <View style={styles.badgeWrap}>
          <View style={[styles.badge, styles.badgeOk]}>
            <Ionicons name="checkmark" size={13} color={colors.secondarySoftInk} />
            <HsText variant="caption" color={colors.secondarySoftInk} style={{ fontWeight: '700' }}>
              Phone verified
            </HsText>
          </View>
          <View style={[styles.badge, kycOk ? styles.badgeOk : styles.badgeNeutral]}>
            <Ionicons
              name="shield-checkmark"
              size={13}
              color={kycOk ? colors.secondarySoftInk : colors.muted}
            />
            <HsText
              variant="caption"
              color={kycOk ? colors.secondarySoftInk : colors.muted}
              style={{ fontWeight: '700' }}
            >
              {kycOk ? 'DigiLocker KYC' : 'KYC pending'}
            </HsText>
          </View>
          <View style={[styles.badge, profile.dlVerified ? styles.badgeOk : styles.badgeNeutral]}>
            <Ionicons
              name="card-outline"
              size={13}
              color={profile.dlVerified ? colors.secondarySoftInk : colors.muted}
            />
            <HsText
              variant="caption"
              color={profile.dlVerified ? colors.secondarySoftInk : colors.muted}
              style={{ fontWeight: '700' }}
            >
              {profile.dlVerified ? `DL (${profile.dlClass ?? 'BOTH'})` : 'DL not linked'}
            </HsText>
          </View>
        </View>
      </View>
    </SheetShell>
  );
}

/* ==================== 2. ACCOUNT SETTINGS ==================== */
export function AccountSettingsModal({
  visible,
  profile,
  onSave,
  onClose,
}: {
  visible: boolean;
  profile: UserProfile | null;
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
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [homeCity, setHomeCity] = useState(profile?.homeCity ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [emergencyContact, setEmergencyContact] = useState(profile?.emergencyContact ?? '');
  const [notif, setNotif] = useState<UserNotificationPrefs>(
    profile?.notificationPrefs ?? {
      bookingUpdates: true,
      messages: true,
      promotions: false,
    }
  );

  React.useEffect(() => {
    if (visible && profile) {
      setDisplayName(profile.displayName);
      setEmail(profile.email ?? '');
      setHomeCity(profile.homeCity ?? '');
      setBio(profile.bio ?? '');
      setEmergencyContact(profile.emergencyContact ?? '');
      setNotif(
        profile.notificationPrefs ?? {
          bookingUpdates: true,
          messages: true,
          promotions: false,
        }
      );
    }
  }, [visible, profile]);

  return (
    <SheetShell
      visible={visible}
      title="Account settings"
      subtitle="Personal info & notifications"
      onClose={onClose}
    >
      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <HsText variant="caption" style={{ fontWeight: '700' }}>Full name</HsText>
          <TextInput value={displayName} onChangeText={setDisplayName} style={styles.input} />
        </View>
        <View style={{ gap: 4 }}>
          <HsText variant="caption" style={{ fontWeight: '700' }}>Email address</HsText>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>
        <View style={{ gap: 4 }}>
          <HsText variant="caption" style={{ fontWeight: '700' }}>Home city</HsText>
          <TextInput
            value={homeCity}
            onChangeText={setHomeCity}
            placeholder="Mumbai, Bengaluru..."
            style={styles.input}
          />
        </View>
        <View style={{ gap: 4 }}>
          <HsText variant="caption" style={{ fontWeight: '700' }}>Emergency contact</HsText>
          <TextInput
            value={emergencyContact}
            onChangeText={setEmergencyContact}
            placeholder="+91 98765 00000"
            keyboardType="phone-pad"
            style={styles.input}
          />
        </View>
        <View style={{ gap: 4 }}>
          <HsText variant="caption" style={{ fontWeight: '700' }}>Short bio</HsText>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Tell hosts about your travel style..."
            multiline
            style={[styles.input, { minHeight: 74, textAlignVertical: 'top', paddingTop: 10 }]}
          />
        </View>

        <HsText variant="subheading" style={{ marginTop: 6 }}>
          Notifications
        </HsText>
        {(
          [
            ['bookingUpdates', 'Booking & OTP updates'],
            ['messages', 'Host & partner messages'],
            ['promotions', 'Deals & travel credits'],
          ] as const
        ).map(([key, label]) => (
          <View key={key} style={styles.toggleRow}>
            <HsText variant="label" style={{ flex: 1 }}>
              {label}
            </HsText>
            <Switch
              value={notif[key]}
              onValueChange={(v) => setNotif((p) => ({ ...p, [key]: v }))}
              trackColor={{ false: colors.border, true: colors.secondary }}
            />
          </View>
        ))}

        <View style={styles.infoBox}>
          <HsText variant="caption" color={colors.muted}>
            Region: India (en-IN) · Currency: INR (₹) · Timezone: IST
          </HsText>
        </View>

        <Pressable
          onPress={() => {
            if (!displayName.trim()) return;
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
          style={styles.primaryBtn}
        >
          <HsText variant="label" color={colors.inkInverse}>
            Save settings
          </HsText>
        </Pressable>
      </View>
    </SheetShell>
  );
}

/* ==================== 3. GET HELP ==================== */
const FAQS = [
  {
    q: 'Why is DigiLocker KYC required at booking?',
    a: 'Indian hospitality and commercial self-drive rental guidelines require identity verification. Hopstay stores masked status only — never raw Aadhaar or scans.',
  },
  {
    q: 'How does Ride Handover OTP work?',
    a: 'A 4-digit yellow Handover OTP appears on your Trips pass after booking. Share it with the partner at pickup inspection to start the ride.',
  },
  {
    q: 'What is the cancellation & refund policy?',
    a: 'Stays cancelled 48+ hrs before check-in get 100% refund; within 48 hrs get 50%. Rides cancelled before handover get full rental refund + deposit release.',
  },
];

export function GetHelpModal({
  visible,
  onToast,
  onClose,
}: {
  visible: boolean;
  onToast: (msg: string) => void;
  onClose: () => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <SheetShell visible={visible} title="Get help" subtitle="24×7 support & FAQs" onClose={onClose}>
      <View style={{ gap: 14 }}>
        <View style={styles.sosBox}>
          <HsText variant="label" color={colors.error}>
            Emergency assistance (India)
          </HsText>
          <HsText variant="caption" color={colors.error} style={{ marginTop: 4 }}>
            For immediate emergencies during a stay or ride, call national helpline 112.
          </HsText>
        </View>

        <HsText variant="subheading">Frequently asked questions</HsText>
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <Pressable
              key={item.q}
              onPress={() => setOpenIdx(open ? null : idx)}
              style={styles.faqCard}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <HsText variant="label" style={{ flex: 1 }}>
                  {item.q}
                </HsText>
                <Ionicons
                  name={open ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.muted}
                />
              </View>
              {open ? (
                <HsText variant="caption" color={colors.muted} style={{ marginTop: 6 }}>
                  {item.a}
                </HsText>
              ) : null}
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => onToast('Support email: support@hopstay.in')}
          style={styles.outlinePillBtn}
        >
          <HsText variant="label">Contact support@hopstay.in</HsText>
        </Pressable>
      </View>
    </SheetShell>
  );
}

/* ==================== 4. REFER A FRIEND / HOST ==================== */
export function ReferralModal({
  visible,
  mode,
  displayName,
  onClose,
}: {
  visible: boolean;
  mode: 'FRIEND' | 'HOST';
  displayName: string;
  onClose: () => void;
}) {
  const isHost = mode === 'HOST';
  const slug = (displayName || 'HOP').replace(/[^a-zA-Z0-9]/g, '').slice(0, 5).toUpperCase() || 'HOP';
  const code = isHost ? `HOST-${slug}2K` : `HOP-${slug}500`;
  const rewardPaise = isHost ? 200000 : 50000;
  const shareMessage = isHost
    ? `List your stay or yellow-plate ride on Hopstay using my partner referral code ${code} and earn ${formatPaiseInr(rewardPaise)} after your first completed booking.`
    : `Join Hopstay for curated Indian stays & yellow-plate rides! Use code ${code} for ${formatPaiseInr(rewardPaise)} off your first trip.`;

  return (
    <SheetShell
      visible={visible}
      title={isHost ? 'Refer a host' : 'Refer a friend'}
      subtitle={isHost ? 'Grow stays & yellow-plate rides' : 'Share Hopstay travel credits'}
      onClose={onClose}
    >
      <View style={{ alignItems: 'center', gap: 14 }}>
        <View
          style={[
            styles.refIconCircle,
            { backgroundColor: isHost ? colors.plateYellow : colors.primarySoft },
          ]}
        >
          <Ionicons
            name={isHost ? 'home' : 'gift'}
            size={28}
            color={isHost ? colors.plateInk : colors.primary}
          />
        </View>
        <HsText variant="heading" style={{ textAlign: 'center' }}>
          Earn {formatPaiseInr(rewardPaise)} {isHost ? 'per partner' : 'travel credit'}
        </HsText>
        <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
          {isHost
            ? 'Invite a stay host or yellow-plate vehicle partner. Your bonus credits after their first completed booking.'
            : 'Invite friends to Hopstay. They get ₹500 off their first stay, and you earn ₹500 once they check in.'}
        </HsText>
        <View style={styles.codeBox}>
          <HsText variant="caption" color={colors.muted}>
            Your referral code
          </HsText>
          <HsText variant="monoBold" style={{ fontSize: 22, marginTop: 4 }}>
            {code}
          </HsText>
        </View>
        <Pressable
          onPress={() => {
            void Share.share({ message: shareMessage });
          }}
          style={[styles.primaryBtn, { width: '100%' }]}
        >
          <HsText variant="label" color={colors.inkInverse}>
            Share invite
          </HsText>
        </Pressable>
      </View>
    </SheetShell>
  );
}

/* ==================== 5. PRIVACY ==================== */
export function PrivacyModal({
  visible,
  profile,
  onSavePrivacy,
  onRequestDelete,
  onClose,
}: {
  visible: boolean;
  profile: UserProfile | null;
  onSavePrivacy: (prefs: UserPrivacyPrefs) => void;
  onRequestDelete: () => void;
  onClose: () => void;
}) {
  const [prefs, setPrefs] = useState<UserPrivacyPrefs>(
    profile?.privacyPrefs ?? {
      showPublicReviews: true,
      shareTripCityOnly: true,
      marketingEmails: false,
    }
  );

  const toggle = (key: keyof UserPrivacyPrefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    onSavePrivacy(next);
  };

  return (
    <SheetShell
      visible={visible}
      title="Privacy & data"
      subtitle="Identity & visibility controls"
      onClose={onClose}
    >
      <View style={{ gap: 12 }}>
        <View style={styles.privacyBanner}>
          <Ionicons name="lock-closed" size={16} color={colors.secondarySoftInk} />
          <HsText variant="caption" color={colors.secondarySoftInk} style={{ flex: 1 }}>
            Only masked DigiLocker verification status is stored — never raw Aadhaar, PAN, or scans.
          </HsText>
        </View>

        {(
          [
            ['showPublicReviews', 'Show reviews on public profile'],
            ['shareTripCityOnly', 'Hide contact details before confirmation'],
            ['marketingEmails', 'Personalized recommendations'],
          ] as const
        ).map(([key, label]) => (
          <View key={key} style={styles.toggleRow}>
            <HsText variant="label" style={{ flex: 1 }}>
              {label}
            </HsText>
            <Switch
              value={prefs[key]}
              onValueChange={() => toggle(key)}
              trackColor={{ false: colors.border, true: colors.secondary }}
            />
          </View>
        ))}

        <Pressable
          onPress={() => {
            onClose();
            onRequestDelete();
          }}
          style={styles.dangerBtn}
        >
          <HsText variant="label" color={colors.error}>
            Delete account & reset data
          </HsText>
        </Pressable>
      </View>
    </SheetShell>
  );
}

/* ==================== 6. LEGAL ==================== */
const LEGAL_TABS = {
  TERMS: {
    label: 'Terms',
    body: 'Hopstay connects travellers with verified stay hosts and licensed commercial yellow-plate vehicle partners across India. All prices and fees are calculated in integer paise (INR).',
  },
  PRIVACY: {
    label: 'Privacy',
    body: 'Only masked DigiLocker KYC and Driving Licence references are stored under DPDP data minimization rules. You may delete your account data anytime from Profile → Privacy.',
  },
  REFUNDS: {
    label: 'Refunds',
    body: 'Stays cancelled 48+ hrs before check-in get 100% refund; within 48 hrs get 50%. Rides cancelled before Handover OTP receive full rental refund + 100% deposit release.',
  },
  GST: {
    label: 'Compliance',
    body: 'Stays use SAC 996311 (12% GST ≤ ₹7,500, 18% > ₹7,500). Commercial yellow-plate rentals use SAC 996601; refundable security deposits are tax-exempt.',
  },
} as const;

export function LegalModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<keyof typeof LEGAL_TABS>('TERMS');
  return (
    <SheetShell
      visible={visible}
      title="Legal"
      subtitle="Hopstay Hospitality Pvt. Ltd. · India"
      onClose={onClose}
    >
      <View style={{ gap: 14 }}>
        <View style={styles.tabRow}>
          {(Object.keys(LEGAL_TABS) as Array<keyof typeof LEGAL_TABS>).map((key) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              style={[styles.tabPill, tab === key ? styles.tabPillActive : null]}
            >
              <HsText
                variant="caption"
                color={tab === key ? colors.inkInverse : colors.muted}
                style={{ fontWeight: '700' }}
              >
                {LEGAL_TABS[key].label}
              </HsText>
            </Pressable>
          ))}
        </View>
        <View style={styles.infoBox}>
          <HsText variant="caption" color={colors.muted} style={{ lineHeight: 20 }}>
            {LEGAL_TABS[tab].body}
          </HsText>
          <HsText variant="mono" color={colors.muted} style={{ fontSize: 10, marginTop: 10 }}>
            Updated December 2026 · v1.0
          </HsText>
        </View>
      </View>
    </SheetShell>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,28,26,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: { padding: spacing.lg, gap: 14, paddingBottom: 32 },
  profileHero: {
    alignItems: 'center',
    backgroundColor: colors.canvas,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  avatarWrap: { position: 'relative' },
  avatarImg: { width: 88, height: 88, borderRadius: 44 },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  outlinePillBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statGrid: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    paddingVertical: 12,
    alignItems: 'center',
  },
  badgeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  badgeOk: { backgroundColor: colors.secondarySoft },
  badgeNeutral: { backgroundColor: colors.surfaceLow },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.canvas,
    paddingHorizontal: 12,
    minHeight: 44,
    fontFamily: fonts.body,
    color: colors.ink,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.canvas,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoBox: {
    backgroundColor: colors.surfaceLow,
    borderRadius: radii.md,
    padding: 12,
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtn: {
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  sosBox: {
    backgroundColor: colors.errorSoft,
    borderRadius: radii.lg,
    padding: 14,
  },
  faqCard: {
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    padding: 12,
    backgroundColor: colors.canvas,
  },
  refIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeBox: {
    width: '100%',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    borderRadius: radii.lg,
    backgroundColor: colors.canvas,
    padding: 16,
    alignItems: 'center',
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.secondarySoft,
    borderRadius: radii.md,
    padding: 12,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceLow,
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  tabPillActive: { backgroundColor: colors.ink },
});
