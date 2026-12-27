import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, maxWidths, radii, shadows, spacing } from '../theme/tokens';
import {
  addDaysIso,
  calculateRidePricing,
  formatPaiseInr,
  formatShortDate,
  todayIsoDate,
} from '../data/money';
import { resolveImageSource } from '../data/assets';
import { useHopstay } from '../state/HopstayContext';
import { VehicleEnquiryRecord } from '../types/models';
import { HsText, YellowPlateBadge } from '../components/Primitives';

export function RideBookingScreen({
  stayId,
  preselectedVehicleId,
  initialFilter = 'ALL',
}: {
  stayId?: string;
  preselectedVehicleId?: string;
  initialFilter?: 'ALL' | 'TWO_WHEELER' | 'CAR';
}) {
  const insets = useSafeAreaInsets();
  const {
    allVehicles,
    goBack,
    createVehicleBooking,
    setActiveTab,
    profile,
    openAuthPrompt,
  } = useHopstay();

  const [filter, setFilter] = useState<'ALL' | 'TWO_WHEELER' | 'CAR'>(initialFilter);
  const [selectedId, setSelectedId] = useState<string | undefined>(preselectedVehicleId);
  const [pickupDate, setPickupDate] = useState(addDaysIso(todayIsoDate(), 1));
  const [days, setDays] = useState(2);
  const [bookedPass, setBookedPass] = useState<VehicleEnquiryRecord | null>(null);

  const visibleVehicles = useMemo(() => {
    return allVehicles.filter((v) => {
      if (filter === 'TWO_WHEELER') return v.vehicleType === 'SCOOTER' || v.vehicleType === 'BIKE';
      if (filter === 'CAR') return v.vehicleType === 'CAR';
      return true;
    });
  }, [allVehicles, filter]);

  const selectedVehicle =
    visibleVehicles.find((v) => v.id === selectedId) ||
    allVehicles.find((v) => v.id === selectedId) ||
    visibleVehicles[0];

  const pricing = selectedVehicle
    ? calculateRidePricing(selectedVehicle.dailyRatePaise, selectedVehicle.securityDepositPaise, days)
    : null;

  const dateChoices = [0, 1, 2, 3, 5, 7].map((off) => addDaysIso(todayIsoDate(), off));

  const handleBookRide = () => {
    if (!selectedVehicle) return;
    if (!profile || profile.isGuest) {
      openAuthPrompt();
      return;
    }
    const created = createVehicleBooking({
      vehicle: selectedVehicle,
      pickupDate,
      days,
    });
    if (created) setBookedPass(created);
  };

  if (bookedPass) {
    return (
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 16) }]}>
        <ScrollView contentContainerStyle={styles.confirmWrap}>
          <View style={styles.passCard}>
            <View style={styles.passTop}>
              <Ionicons name="checkmark-circle" size={26} color={colors.secondarySoft} />
              <HsText variant="monoBold" color={colors.secondarySoft}>
                {bookedPass.bookingRef}
              </HsText>
            </View>
            <HsText variant="display" color={colors.inkInverse} style={{ fontSize: 24 }}>
              Ride requested!
            </HsText>
            <HsText variant="body" color="rgba(255,255,255,0.82)">
              {bookedPass.vehicleTitle}
            </HsText>
            <HsText variant="caption" color="rgba(255,255,255,0.7)">
              {`${formatShortDate(bookedPass.pickupDate)} → ${formatShortDate(bookedPass.returnDate)} (${bookedPass.days} days) · ${bookedPass.pickupHubLabel}`}
            </HsText>
            <View style={styles.otpPassBox}>
              <HsText variant="caption" color={colors.plateInk}>
                Ride Handover OTP (show at pickup)
              </HsText>
              <HsText variant="monoBold" color={colors.plateInk} style={{ fontSize: 26, letterSpacing: 6 }}>
                {bookedPass.handoverOtp}
              </HsText>
            </View>
            <View style={styles.passTotalRow}>
              <HsText variant="caption" color="rgba(255,255,255,0.72)">
                Estimated rental
              </HsText>
              <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 18 }}>
                {formatPaiseInr(bookedPass.totalAmountPaise)}
              </HsText>
            </View>
          </View>

          <Pressable
            onPress={() => {
              setActiveTab('TRIPS');
              goBack();
            }}
            style={styles.primaryBtn}
          >
            <HsText variant="label" color={colors.inkInverse}>
              View in Trips
            </HsText>
          </Pressable>
          <Pressable onPress={goBack} style={styles.secondaryBtn}>
            <HsText variant="label" color={colors.ink}>
              Back to Explore
            </HsText>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <Pressable onPress={goBack} style={styles.backBtn} accessibilityLabel="Go back" hitSlop={8}>
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <HsText variant="heading" style={{ flex: 1 }}>
            Book a ride
          </HsText>
          {stayId ? (
            <HsText variant="caption" color={colors.secondary}>
              Stay-linked
            </HsText>
          ) : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollBody, { paddingBottom: 120 }]}>
        <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 16 }}>
          {/* Filter chips */}
          <View style={styles.filterRow}>
            {([
              { id: 'ALL', label: 'All vehicles' },
              { id: 'TWO_WHEELER', label: 'Scooties & bikes' },
              { id: 'CAR', label: 'Self-drive cars' },
            ] as const).map((f) => {
              const active = filter === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => setFilter(f.id)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <HsText variant="caption" color={active ? colors.inkInverse : colors.ink}>
                    {f.label}
                  </HsText>
                </Pressable>
              );
            })}
          </View>

          {/* Selectable Vehicles */}
          <View style={{ gap: 10 }}>
            {visibleVehicles.map((v) => {
              const active = selectedVehicle?.id === v.id;
              const isHost = Boolean(v.linkedStayId);
              return (
                <Pressable
                  key={v.id}
                  onPress={() => setSelectedId(v.id)}
                  style={[styles.vehicleRow, active && styles.vehicleRowActive]}
                >
                  <Image
                    source={resolveImageSource(v.photos[0], (v.coverKey as 'scooter') || 'scooter')}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1, gap: 3 }}>
                    <HsText variant="subheading" numberOfLines={1}>
                      {v.title}
                    </HsText>
                    <HsText
                      variant="caption"
                      color={isHost ? colors.secondary : colors.muted}
                      numberOfLines={1}
                    >
                      {isHost ? `Host's ride · ${v.linkedStayTitle || 'At stay'}` : `Local vendor · ${v.cityName}`}
                    </HsText>
                    <View style={styles.inlineMeta}>
                      <YellowPlateBadge plate={v.registrationPlate} compact />
                      <HsText variant="monoBold" style={{ fontSize: 13 }}>
                        {`${formatPaiseInr(v.dailyRatePaise)}/day`}
                      </HsText>
                    </View>
                  </View>
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={active ? colors.primary : colors.border}
                  />
                </Pressable>
              );
            })}
          </View>

          {/* Pickup date & Duration */}
          <View style={styles.card}>
            <HsText variant="label" style={{ marginBottom: 8 }}>
              Pickup date
            </HsText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {dateChoices.map((d) => {
                const active = pickupDate === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setPickupDate(d)}
                    style={[styles.dateChip, active && styles.filterChipActive]}
                  >
                    <HsText variant="mono" color={active ? colors.inkInverse : colors.ink} style={{ fontSize: 12 }}>
                      {formatShortDate(d)}
                    </HsText>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={[styles.betweenRow, { marginTop: 16 }]}>
              <View>
                <HsText variant="label">Rental duration</HsText>
                <HsText variant="caption" color={colors.muted}>
                  {`Return on ${formatShortDate(addDaysIso(pickupDate, days))}`}
                </HsText>
              </View>
              <View style={styles.stepper}>
                <Pressable onPress={() => setDays((d) => Math.max(1, d - 1))} style={styles.stepBtn}>
                  <Ionicons name="remove" size={18} color={colors.ink} />
                </Pressable>
                <HsText variant="monoBold" style={{ minWidth: 36, textAlign: 'center' }}>
                  {`${days}d`}
                </HsText>
                <Pressable onPress={() => setDays((d) => Math.min(30, d + 1))} style={styles.stepBtn}>
                  <Ionicons name="add" size={18} color={colors.ink} />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Live paise breakdown */}
          {selectedVehicle && pricing ? (
            <View style={styles.card}>
              <HsText variant="subheading" style={{ marginBottom: 10 }}>
                Price summary
              </HsText>
              <View style={styles.betweenRow}>
                <HsText variant="body" color={colors.muted}>
                  {`${formatPaiseInr(selectedVehicle.dailyRatePaise)} × ${pricing.days} day(s)`}
                </HsText>
                <HsText variant="mono">{formatPaiseInr(pricing.rentalAmountPaise)}</HsText>
              </View>
              <View style={[styles.betweenRow, { marginTop: 6 }]}>
                <HsText variant="body" color={colors.muted}>
                  Refundable security deposit
                </HsText>
                <HsText variant="mono">{formatPaiseInr(pricing.securityDepositPaise)}</HsText>
              </View>
              <View style={styles.divider} />
              <View style={styles.betweenRow}>
                <HsText variant="subheading">Payable rental total</HsText>
                <HsText variant="monoBold" style={{ fontSize: 17 }}>
                  {formatPaiseInr(pricing.totalAmountPaise)}
                </HsText>
              </View>
              <HsText variant="caption" color={colors.muted} style={{ marginTop: 8 }}>
                {`Pickup hub: ${selectedVehicle.pickupHubLabel} · ${selectedVehicle.fuelPolicy}`}
              </HsText>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Sticky Footer */}
      {selectedVehicle && pricing ? (
        <View style={[styles.stickyBar, shadows.pill, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <View style={[styles.stickyInner, { maxWidth: maxWidths.narrow }]}>
            <View>
              <HsText variant="monoBold" style={{ fontSize: 17 }}>
                {formatPaiseInr(pricing.totalAmountPaise)}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                {`+ ${formatPaiseInr(pricing.securityDepositPaise)} deposit`}
              </HsText>
            </View>
            <Pressable
              onPress={handleBookRide}
              style={styles.bookBtn}
              testID="ride_confirm_btn"
            >
              <HsText variant="label" color={colors.inkInverse}>
                {profile && !profile.isGuest ? 'Request ride' : 'Sign in to book'}
              </HsText>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
  },
  filterChipActive: {
    backgroundColor: colors.ink,
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
  },
  vehicleRowActive: {
    borderColor: colors.primary,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLow,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLow,
  },
  betweenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginVertical: 12,
  },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 12,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  stickyInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookBtn: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmWrap: {
    padding: spacing.lg,
    alignItems: 'center',
    gap: 14,
  },
  passCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.ink,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: 10,
  },
  passTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  otpPassBox: {
    marginTop: 8,
    backgroundColor: colors.plateYellow,
    borderRadius: radii.md,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  passTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
    paddingTop: 10,
  },
  primaryBtn: {
    width: '100%',
    maxWidth: 460,
    minHeight: 50,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    width: '100%',
    maxWidth: 460,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
