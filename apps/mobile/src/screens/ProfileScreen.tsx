import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, maxWidths, radii, spacing } from '../theme/tokens';
import { useHopstay } from '../state/HopstayContext';
import { ConfirmModal, HsText } from '../components/Primitives';
import { DigiLockerKycModal } from '../components/BookingModals';
import {
  AccountSettingsModal,
  GetHelpModal,
  LegalModal,
  PrivacyModal,
  ReferralModal,
  ViewProfileModal,
} from '../components/ProfileModals';

type ActiveProfileModal =
  | null
  | 'VIEW'
  | 'SETTINGS'
  | 'HELP'
  | 'REFER_FRIEND'
  | 'REFER_HOST'
  | 'PRIVACY'
  | 'LEGAL';

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const hasRail = width >= breakpoints.rail;
  const {
    profile,
    data,
    openAuthPrompt,
    updateProfile,
    verifyMaskedKyc,
    verifyDrivingLicence,
    enterPartnerMode,
    signOut,
    deleteAccountAndReset,
    pushRoute,
    showToast,
  } = useHopstay();

  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveProfileModal>(null);

  const isSignedIn = Boolean(profile && !profile.isGuest);
  const partnerCount =
    data.hostListings.length + data.partnerVehicles.length + data.partnerGuides.length;
  const bookingCount = data.bookings.length + data.vehicleEnquiries.length;
  const threadCount = new Set(data.messages.map((m) => m.threadId)).size;
  const initial = (profile?.displayName || 'H').slice(0, 1).toUpperCase();

  const pickProfilePhoto = async () => {
    if (!isSignedIn) {
      openAuthPrompt();
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 1, // Preserve full original resolution
      exif: false,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    updateProfile({ avatarUrl: result.assets[0].uri });
  };

  const openAuthOr = (modal: Exclude<ActiveProfileModal, null>) => {
    if (!isSignedIn) {
      openAuthPrompt();
      return;
    }
    setActiveModal(modal);
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <HsText variant="display" style={{ fontSize: 26 }}>
            Profile
          </HsText>
          {isSignedIn ? (
            <Pressable
              onPress={() => setConfirmSignOut(true)}
              style={styles.headerLogoutBtn}
              accessibilityLabel="Log out"
            >
              <Ionicons name="log-out-outline" size={16} color={colors.ink} />
              <HsText variant="caption" style={{ fontWeight: '700' }}>
                Log out
              </HsText>
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: hasRail ? 32 : 96 },
        ]}
      >
        <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 16 }}>
          {/* Identity Card with Full-Res Profile Photo Upload */}
          <View style={styles.identityCard}>
            <View style={styles.identityTopRow}>
              <Pressable
                onPress={() => void pickProfilePhoto()}
                style={styles.avatarWrap}
                accessibilityLabel="Change profile photo"
              >
                {profile?.avatarUrl ? (
                  <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImg} />
                ) : (
                  <View style={styles.avatar}>
                    <HsText variant="display" color={colors.inkInverse} style={{ fontSize: 24 }}>
                      {initial}
                    </HsText>
                  </View>
                )}
                <View style={styles.cameraBadge}>
                  <Ionicons name="camera" size={13} color={colors.inkInverse} />
                </View>
              </Pressable>

              <View style={{ flex: 1, gap: 3 }}>
                <HsText variant="heading" numberOfLines={1}>
                  {profile?.displayName || 'Guest Explorer'}
                </HsText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons
                    name={isSignedIn ? 'checkmark-circle' : 'person-outline'}
                    size={15}
                    color={isSignedIn ? colors.secondary : colors.muted}
                  />
                  <HsText variant="mono" color={colors.muted} style={{ fontSize: 12 }}>
                    {isSignedIn
                      ? `${profile?.phone}${profile?.homeCity ? ` · ${profile.homeCity}` : ''}`
                      : 'Guest mode · Sign in to book'}
                  </HsText>
                </View>
                {profile?.avatarUrl && isSignedIn ? (
                  <Pressable
                    onPress={() => updateProfile({ avatarUrl: undefined })}
                    hitSlop={8}
                    style={{ alignSelf: 'flex-start', marginTop: 2 }}
                  >
                    <HsText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>
                      Remove photo
                    </HsText>
                  </Pressable>
                ) : null}
              </View>
            </View>

            {isSignedIn ? (
              <View style={styles.identityActions}>
                <Pressable
                  onPress={() => setActiveModal('VIEW')}
                  style={styles.outlineActionBtn}
                >
                  <HsText variant="caption" style={{ fontWeight: '700' }}>
                    View profile
                  </HsText>
                </Pressable>
                <Pressable
                  onPress={() => setActiveModal('SETTINGS')}
                  style={styles.darkActionBtn}
                >
                  <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                    Edit profile
                  </HsText>
                </Pressable>
              </View>
            ) : null}
          </View>

          {!isSignedIn ? (
            <Pressable onPress={() => openAuthPrompt()} style={styles.signInBanner}>
              <View style={{ flex: 1 }}>
                <HsText variant="subheading" color={colors.inkInverse}>
                  Sign in with Indian +91 OTP
                </HsText>
                <HsText variant="caption" color="rgba(255,255,255,0.82)">
                  Unlock bookings, wishlist sync, and Partner mode.
                </HsText>
              </View>
              <Ionicons name="arrow-forward" size={20} color={colors.inkInverse} />
            </Pressable>
          ) : null}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statTile}>
              <HsText variant="monoBold" style={{ fontSize: 20 }}>
                {data.wishlistIds.length}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                Saved
              </HsText>
            </View>
            <View style={styles.statTile}>
              <HsText variant="monoBold" style={{ fontSize: 20 }}>
                {bookingCount}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                Bookings
              </HsText>
            </View>
            <View style={styles.statTile}>
              <HsText variant="monoBold" style={{ fontSize: 20 }}>
                {partnerCount}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                Partner listings
              </HsText>
            </View>
          </View>

          {/* DigiLocker KYC & Driving Licence */}
          <View style={styles.card}>
            <View style={styles.kycHeader}>
              <View style={styles.kycIcon}>
                <Ionicons name="shield-checkmark" size={18} color={colors.secondary} />
              </View>
              <View style={{ flex: 1 }}>
                <HsText variant="subheading">DigiLocker KYC & DL</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Masked verification only · zero raw Aadhaar stored
                </HsText>
              </View>
              <Pressable
                onPress={() => {
                  if (!isSignedIn) openAuthPrompt();
                  else setKycModalOpen(true);
                }}
                style={styles.verifyBtn}
              >
                <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                  {profile?.kycStatus === 'VERIFIED_MASKED' && profile?.dlVerified
                    ? 'Update'
                    : 'Verify'}
                </HsText>
              </Pressable>
            </View>

            <View style={styles.kycStatusRow}>
              <View
                style={[
                  styles.kycPill,
                  profile?.kycStatus === 'VERIFIED_MASKED'
                    ? styles.kycPillOk
                    : styles.kycPillPending,
                ]}
              >
                <Ionicons
                  name={
                    profile?.kycStatus === 'VERIFIED_MASKED'
                      ? 'checkmark-circle'
                      : 'time-outline'
                  }
                  size={13}
                  color={
                    profile?.kycStatus === 'VERIFIED_MASKED'
                      ? colors.secondarySoftInk
                      : colors.muted
                  }
                />
                <HsText
                  variant="mono"
                  color={
                    profile?.kycStatus === 'VERIFIED_MASKED'
                      ? colors.secondarySoftInk
                      : colors.muted
                  }
                  style={{ fontSize: 11 }}
                >
                  {profile?.kycStatus === 'VERIFIED_MASKED'
                    ? `KYC ${profile.kycMaskedRef ?? 'Verified'}`
                    : 'KYC Pending'}
                </HsText>
              </View>

              <View
                style={[
                  styles.kycPill,
                  profile?.dlVerified ? styles.kycPillOk : styles.kycPillPending,
                ]}
              >
                <Ionicons
                  name={profile?.dlVerified ? 'checkmark-circle' : 'car-outline'}
                  size={13}
                  color={profile?.dlVerified ? colors.secondarySoftInk : colors.muted}
                />
                <HsText
                  variant="mono"
                  color={profile?.dlVerified ? colors.secondarySoftInk : colors.muted}
                  style={{ fontSize: 11 }}
                >
                  {profile?.dlVerified
                    ? `DL ${profile.dlMaskedRef ?? 'Verified'} (${profile.dlClass ?? 'BOTH'})`
                    : 'DL Not added'}
                </HsText>
              </View>
            </View>
          </View>

          {/* Dual Mode Switcher */}
          <View style={styles.card}>
            <HsText variant="subheading" style={{ marginBottom: 10 }}>
              Switch mode
            </HsText>

            <Pressable
              onPress={() =>
                enterPartnerMode(
                  data.partnerFocus === 'UNSET' ? 'UNSET' : data.partnerFocus,
                  'STAYS'
                )
              }
              style={styles.menuRow}
              testID="profile_partner_mode_btn"
            >
              <View style={[styles.menuIcon, { backgroundColor: colors.ink }]}>
                <Ionicons name="home-outline" size={18} color={colors.inkInverse} />
              </View>
              <View style={{ flex: 1 }}>
                <HsText variant="label">Partner mode · Host a stay</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Manage stays, attached rides, guides & bookings
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={() => enterPartnerMode('RIDES', 'RIDES')}
              style={styles.menuRow}
              testID="profile_vehicle_partner_btn"
            >
              <View style={[styles.menuIcon, { backgroundColor: colors.plateYellow }]}>
                <Ionicons name="bicycle-outline" size={18} color={colors.plateInk} />
              </View>
              <View style={{ flex: 1 }}>
                <HsText variant="label">Vehicle partner · Yellow-plate</HsText>
                <HsText variant="caption" color={colors.muted}>
                  List standalone scooties, bikes & self-drive cars
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          </View>

          {/* Account & Referrals */}
          <View style={styles.card}>
            <HsText
              variant="caption"
              color={colors.muted}
              style={{ fontWeight: '700', letterSpacing: 0.6, marginBottom: 6 }}
            >
              ACCOUNT & REFERRALS
            </HsText>

            <Pressable onPress={() => pushRoute({ name: 'MESSAGES' })} style={styles.menuRow}>
              <Ionicons name="chatbubbles-outline" size={21} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Messages</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Chats with stay hosts & ride partners
                </HsText>
              </View>
              {threadCount > 0 ? (
                <View style={styles.rewardPillSoft}>
                  <HsText variant="monoBold" color={colors.primary} style={{ fontSize: 11 }}>
                    {`${threadCount}`}
                  </HsText>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable onPress={() => openAuthOr('VIEW')} style={styles.menuRow}>
              <Ionicons name="person-circle-outline" size={21} color={colors.ink} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">View profile</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Public photo, badges & reviews
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable onPress={() => openAuthOr('SETTINGS')} style={styles.menuRow}>
              <Ionicons name="settings-outline" size={21} color={colors.ink} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Account settings</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Name, email, emergency contact & alerts
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable onPress={() => openAuthOr('REFER_FRIEND')} style={styles.menuRow}>
              <Ionicons name="gift-outline" size={21} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Refer a friend</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Earn ₹500 travel credit
                </HsText>
              </View>
              <View style={styles.rewardPillSoft}>
                <HsText variant="monoBold" color={colors.primary} style={{ fontSize: 11 }}>
                  ₹500
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable onPress={() => openAuthOr('REFER_HOST')} style={styles.menuRow}>
              <Ionicons name="home-outline" size={21} color={colors.ink} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Refer a host</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Invite a stay or yellow-plate partner
                </HsText>
              </View>
              <View style={styles.rewardPillYellow}>
                <HsText variant="monoBold" color={colors.plateInk} style={{ fontSize: 11 }}>
                  ₹2,000
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          </View>

          {/* Support & Legal */}
          <View style={styles.card}>
            <HsText
              variant="caption"
              color={colors.muted}
              style={{ fontWeight: '700', letterSpacing: 0.6, marginBottom: 6 }}
            >
              SUPPORT & LEGAL
            </HsText>

            <Pressable onPress={() => setActiveModal('HELP')} style={styles.menuRow}>
              <Ionicons name="help-circle-outline" size={21} color={colors.ai} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Get help</HsText>
                <HsText variant="caption" color={colors.muted}>
                  FAQs, 24×7 support & 112 SOS
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable onPress={() => openAuthOr('PRIVACY')} style={styles.menuRow}>
              <Ionicons name="lock-closed-outline" size={21} color={colors.secondary} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Privacy</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Masked KYC & visibility controls
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable onPress={() => setActiveModal('LEGAL')} style={styles.menuRow}>
              <Ionicons name="document-text-outline" size={21} color={colors.ink} />
              <View style={{ flex: 1 }}>
                <HsText variant="label">Legal</HsText>
                <HsText variant="caption" color={colors.muted}>
                  Terms, refunds & GST compliance
                </HsText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          </View>

          {/* Session Actions */}
          <View style={[styles.card, { gap: 10 }]}>
            {isSignedIn ? (
              <Pressable
                onPress={() => setConfirmSignOut(true)}
                style={styles.logoutBtn}
              >
                <Ionicons name="log-out-outline" size={18} color={colors.ink} />
                <HsText variant="label">Log out</HsText>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => setConfirmReset(true)}
              style={styles.deleteBtn}
            >
              <Ionicons name="trash-outline" size={18} color={colors.error} />
              <HsText variant="label" color={colors.error}>
                Delete account & reset data
              </HsText>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <DigiLockerKycModal
        visible={kycModalOpen}
        requireDrivingLicence
        requiredVehicleClass="BOTH"
        initialKycVerified={profile?.kycStatus === 'VERIFIED_MASKED'}
        initialDlVerified={Boolean(profile?.dlVerified)}
        onComplete={(res) => {
          verifyMaskedKyc(res.last4, res.docType, res.kycMaskedRef);
          if (res.dlMaskedRef && res.dlClass) {
            verifyDrivingLicence(res.dlMaskedRef, res.dlClass);
          }
          setKycModalOpen(false);
        }}
        onClose={() => setKycModalOpen(false)}
      />

      <ViewProfileModal
        visible={activeModal === 'VIEW'}
        profile={profile}
        bookingsCount={bookingCount}
        partnerCount={partnerCount}
        reviews={data.reviews}
        onChangePhoto={() => void pickProfilePhoto()}
        onOpenSettings={() => setActiveModal('SETTINGS')}
        onClose={() => setActiveModal(null)}
      />

      <AccountSettingsModal
        visible={activeModal === 'SETTINGS'}
        profile={profile}
        onSave={(patch) => updateProfile(patch)}
        onClose={() => setActiveModal(null)}
      />

      <GetHelpModal
        visible={activeModal === 'HELP'}
        onToast={showToast}
        onClose={() => setActiveModal(null)}
      />

      <ReferralModal
        visible={activeModal === 'REFER_FRIEND' || activeModal === 'REFER_HOST'}
        mode={activeModal === 'REFER_HOST' ? 'HOST' : 'FRIEND'}
        displayName={profile?.displayName ?? 'Hopstay'}
        onClose={() => setActiveModal(null)}
      />

      <PrivacyModal
        visible={activeModal === 'PRIVACY'}
        profile={profile}
        onSavePrivacy={(privacyPrefs) => updateProfile({ privacyPrefs })}
        onRequestDelete={() => setConfirmReset(true)}
        onClose={() => setActiveModal(null)}
      />

      <LegalModal
        visible={activeModal === 'LEGAL'}
        onClose={() => setActiveModal(null)}
      />

      <ConfirmModal
        visible={confirmSignOut}
        title="Log out of Hopstay?"
        message="Your saved bookings and Partner listings remain stored locally on this device."
        confirmLabel="Log out"
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={() => {
          setConfirmSignOut(false);
          signOut();
        }}
      />

      <ConfirmModal
        visible={confirmReset}
        title="Delete account & reset?"
        message="This permanently removes all local bookings, wishlists, partner stays, vehicles, and guides from AsyncStorage."
        confirmLabel="Reset everything"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          void deleteAccountAndReset();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  identityCard: {
    gap: 14,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  identityTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  identityActions: { flexDirection: 'row', gap: 10 },
  outlineActionBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkActionBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: spacing.lg,
  },
  statsRow: { flexDirection: 'row', gap: 10 },
  statTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  kycHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  kycIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  kycStatusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  kycPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  kycPillOk: { backgroundColor: colors.secondarySoft },
  kycPillPending: { backgroundColor: colors.surfaceLow },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardPillSoft: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  rewardPillYellow: {
    backgroundColor: colors.plateYellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginVertical: 10,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.errorSoft,
  },
});
