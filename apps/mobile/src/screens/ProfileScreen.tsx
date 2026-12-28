import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, fonts, maxWidths, radii, spacing } from '../theme/tokens';
import { useHopstay } from '../state/HopstayContext';
import { ConfirmModal, HsText } from '../components/Primitives';
import { DigiLockerKycModal } from '../components/BookingModals';

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const hasRail = width >= breakpoints.rail;
  const {
    profile,
    data,
    openAuthPrompt,
    updateDisplayName,
    verifyMaskedKyc,
    verifyDrivingLicence,
    enterPartnerMode,
    signOut,
    deleteAccountAndReset,
  } = useHopstay();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile?.displayName ?? '');
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const partnerCount =
    data.hostListings.length + data.partnerVehicles.length + data.partnerGuides.length;
  const bookingCount = data.bookings.length + data.vehicleEnquiries.length;

  const initial = (profile?.displayName || 'H').slice(0, 1).toUpperCase();

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <HsText variant="display" style={{ fontSize: 26 }}>
            Profile
          </HsText>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: hasRail ? 32 : 96 },
        ]}
      >
        <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 16 }}>
          {/* Identity Card */}
          <View style={styles.identityCard}>
            <View style={styles.avatar}>
              <HsText variant="display" color={colors.inkInverse} style={{ fontSize: 24 }}>
                {initial}
              </HsText>
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              {editingName ? (
                <View style={styles.editNameRow}>
                  <TextInput
                    value={nameDraft}
                    onChangeText={setNameDraft}
                    style={styles.nameInput}
                    autoFocus
                  />
                  <Pressable
                    onPress={() => {
                      updateDisplayName(nameDraft);
                      setEditingName(false);
                    }}
                    style={styles.saveNameBtn}
                  >
                    <HsText variant="caption" color={colors.inkInverse}>
                      Save
                    </HsText>
                  </Pressable>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <HsText variant="heading" numberOfLines={1}>
                    {profile?.displayName || 'Guest Explorer'}
                  </HsText>
                  {profile && !profile.isGuest ? (
                    <Pressable
                      onPress={() => {
                        setNameDraft(profile.displayName);
                        setEditingName(true);
                      }}
                      hitSlop={8}
                      accessibilityLabel="Edit display name"
                    >
                      <Ionicons name="pencil-outline" size={16} color={colors.muted} />
                    </Pressable>
                  ) : null}
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons
                  name={profile && !profile.isGuest ? 'checkmark-circle' : 'person-outline'}
                  size={15}
                  color={profile && !profile.isGuest ? colors.secondary : colors.muted}
                />
                <HsText variant="mono" color={colors.muted} style={{ fontSize: 12 }}>
                  {profile && !profile.isGuest ? profile.phone : 'Guest mode · Sign in to book'}
                </HsText>
              </View>
            </View>
          </View>

          {!profile || profile.isGuest ? (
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
                  if (!profile || profile.isGuest) openAuthPrompt();
                  else setKycModalOpen(true);
                }}
                style={styles.verifyBtn}
              >
                <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                  {profile?.kycStatus === 'VERIFIED_MASKED' && profile?.dlVerified ? 'Update' : 'Verify'}
                </HsText>
              </Pressable>
            </View>

            <View style={styles.kycStatusRow}>
              <View
                style={[
                  styles.kycPill,
                  profile?.kycStatus === 'VERIFIED_MASKED' ? styles.kycPillOk : styles.kycPillPending,
                ]}
              >
                <Ionicons
                  name={profile?.kycStatus === 'VERIFIED_MASKED' ? 'checkmark-circle' : 'time-outline'}
                  size={13}
                  color={profile?.kycStatus === 'VERIFIED_MASKED' ? colors.secondarySoftInk : colors.muted}
                />
                <HsText
                  variant="mono"
                  color={profile?.kycStatus === 'VERIFIED_MASKED' ? colors.secondarySoftInk : colors.muted}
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
              onPress={() => enterPartnerMode(data.partnerFocus === 'UNSET' ? 'UNSET' : data.partnerFocus, 'STAYS')}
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

          {/* Account Actions */}
          <View style={styles.card}>
            <Pressable onPress={() => setConfirmSignOut(true)} style={styles.menuRow}>
              <Ionicons name="log-out-outline" size={20} color={colors.ink} />
              <HsText variant="label" style={{ flex: 1 }}>
                Sign out
              </HsText>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
            <View style={styles.divider} />
            <Pressable onPress={() => setConfirmReset(true)} style={styles.menuRow}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
              <HsText variant="label" color={colors.error} style={{ flex: 1 }}>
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

      <ConfirmModal
        visible={confirmSignOut}
        title="Sign out of Hopstay?"
        message="Your saved bookings and Partner listings remain stored locally on this device."
        confirmLabel="Sign out"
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
  headerInner: { width: '100%' },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 10,
    minHeight: 38,
    fontFamily: fonts.body,
    color: colors.ink,
    backgroundColor: colors.canvas,
  },
  saveNameBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    minHeight: 38,
    borderRadius: radii.md,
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
    minHeight: 46,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginVertical: 10,
  },
});
