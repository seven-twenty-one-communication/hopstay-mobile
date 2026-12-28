import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, maxWidths, radii, shadows, spacing } from '../theme/tokens';
import {
  addDaysIso,
  calculateStayPricing,
  diffDaysIso,
  evaluateStayPromo,
  formatPaiseInr,
  formatShortDate,
} from '../data/money';
import { resolveImageSource } from '../data/assets';
import { useHopstay } from '../state/HopstayContext';
import { BookingRecord, PaymentMethod } from '../types/models';
import { HsText } from '../components/Primitives';
import {
  DigiLockerKycModal,
  PaymentModal,
  TaxInvoiceModal,
} from '../components/BookingModals';

export function CheckoutScreen({ stayId }: { stayId: string }) {
  const insets = useSafeAreaInsets();
  const {
    allStays,
    searchFilter,
    goBack,
    isStayDateConflict,
    createStayBooking,
    profile,
    openAuthPrompt,
    verifyMaskedKyc,
    setActiveTab,
  } = useHopstay();

  const stay = allStays.find((s) => s.id === stayId);
  const [checkIn, setCheckIn] = useState(searchFilter.checkIn);
  const [checkOut, setCheckOut] = useState(searchFilter.checkOut);
  const [guests, setGuests] = useState(Math.min(searchFilter.guests, stay?.maxGuests ?? 4));
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showKycModal, setShowKycModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);

  if (!stay) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <HsText variant="heading">Stay unavailable</HsText>
        <Pressable onPress={goBack} style={styles.primaryBtn}>
          <HsText variant="label" color={colors.inkInverse}>Go back</HsText>
        </Pressable>
      </View>
    );
  }

  const nights = diffDaysIso(checkIn, checkOut);
  const breakdown = calculateStayPricing(stay.nightlyPricePaise, stay.cleaningFeePaise, nights);
  const isKycDone = profile?.kycStatus === 'VERIFIED_MASKED';
  const conflict = isStayDateConflict(stay.id, checkIn, checkOut);
  const activePromo = appliedPromoCode
    ? evaluateStayPromo(appliedPromoCode, breakdown.baseAmountPaise, breakdown.nights)
    : null;
  const discountPaise = activePromo?.valid ? activePromo.discountPaise : 0;
  const payablePaise = Math.max(0, breakdown.totalAmountPaise - discountPaise);

  const handleApplyPromo = (raw?: string) => {
    const code = (raw ?? promoInput).trim().toUpperCase();
    if (!code) {
      setAppliedPromoCode(null);
      setPromoFeedback(null);
      return;
    }
    const res = evaluateStayPromo(code, breakdown.baseAmountPaise, breakdown.nights);
    if (res.valid && res.code) {
      setPromoInput(res.code);
      setAppliedPromoCode(res.code);
      setPromoFeedback({ ok: true, text: res.message });
    } else {
      setAppliedPromoCode(null);
      setPromoFeedback({ ok: false, text: res.message });
    }
  };

  const handleProceed = () => {
    if (!profile || profile.isGuest) {
      openAuthPrompt();
      return;
    }
    if (conflict.conflict) return;
    if (!isKycDone) {
      setShowKycModal(true);
      return;
    }
    setShowPayModal(true);
  };

  const handlePaid = (method: PaymentMethod) => {
    setShowPayModal(false);
    const created = createStayBooking({
      stay,
      checkIn,
      checkOut,
      guests,
      kycVerified: true,
      promoCode: activePromo?.valid ? activePromo.code : null,
      discountPaise,
      paymentMethod: method,
    });
    if (created) setConfirmed(created);
  };

  if (confirmed) {
    return (
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 20) }]}>
        <ScrollView contentContainerStyle={styles.confirmWrap}>
          <View style={styles.passCard}>
            <View style={styles.betweenRow}>
              <Ionicons name="checkmark-circle" size={26} color={colors.secondarySoft} />
              <HsText variant="monoBold" color={colors.secondarySoft}>
                {confirmed.bookingRef}
              </HsText>
            </View>
            <HsText variant="display" color={colors.inkInverse} style={{ fontSize: 24 }}>
              Booking confirmed
            </HsText>
            <HsText variant="body" color="rgba(255,255,255,0.88)">
              {confirmed.stayTitle}
            </HsText>
            <HsText variant="mono" color="rgba(255,255,255,0.75)">
              {`${formatShortDate(confirmed.checkIn)} – ${formatShortDate(confirmed.checkOut)} · ${confirmed.nights}N · ${confirmed.guests} guests`}
            </HsText>
            <View style={styles.passDivider} />
            <View style={styles.betweenRow}>
              <HsText variant="caption" color="rgba(255,255,255,0.72)">
                Total paid (incl. GST)
              </HsText>
              <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 18 }}>
                {formatPaiseInr(confirmed.totalAmountPaise)}
              </HsText>
            </View>
            {confirmed.paymentRef ? (
              <HsText variant="mono" color={colors.secondarySoft} style={{ fontSize: 11 }}>
                {`Paid via ${confirmed.paymentMethod ?? 'UPI'} · ${confirmed.paymentRef}`}
              </HsText>
            ) : null}
          </View>

          <Pressable onPress={() => setShowInvoice(true)} style={styles.secondaryBtn}>
            <HsText variant="label" color={colors.ink}>
              View GST Tax Invoice
            </HsText>
          </Pressable>
          <Pressable
            onPress={() => {
              setActiveTab('TRIPS');
              goBack();
            }}
            style={styles.primaryBtn}
          >
            <HsText variant="label" color={colors.inkInverse}>
              Open my Trips
            </HsText>
          </Pressable>
          <Pressable onPress={goBack} style={styles.secondaryBtn}>
            <HsText variant="label" color={colors.ink}>
              Return to stay
            </HsText>
          </Pressable>
        </ScrollView>

        <TaxInvoiceModal
          visible={showInvoice}
          stayBooking={confirmed}
          onClose={() => setShowInvoice(false)}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <Pressable onPress={goBack} style={styles.backBtn} accessibilityLabel="Go back" hitSlop={8}>
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <HsText variant="heading">Confirm & pay</HsText>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={[styles.scrollBody, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
          <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 14 }}>
            {/* Stay summary */}
            <View style={styles.summaryRow}>
              <Image
                source={resolveImageSource(stay.photos[0], (stay.coverKey as 'goa') || 'goa')}
                style={styles.summaryImg}
                resizeMode="cover"
              />
              <View style={{ flex: 1, gap: 3 }}>
                <HsText variant="caption" color={colors.muted}>
                  {`${stay.propertyType} · ${stay.cityName}`}
                </HsText>
                <HsText variant="subheading" numberOfLines={2}>
                  {stay.title}
                </HsText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="star" size={12} color={colors.ink} />
                  <HsText variant="monoBold" style={{ fontSize: 12 }}>
                    {stay.rating.toFixed(2)}
                  </HsText>
                </View>
              </View>
            </View>

            {/* Dates & Guests */}
            <View style={styles.card}>
              <HsText variant="subheading" style={{ marginBottom: 12 }}>
                Your trip
              </HsText>
              <View style={styles.betweenRow}>
                <View>
                  <HsText variant="label">Dates</HsText>
                  <HsText variant="mono" color={colors.muted}>
                    {`${formatShortDate(checkIn)} – ${formatShortDate(checkOut)}`}
                  </HsText>
                </View>
                <View style={styles.stepper}>
                  <Pressable onPress={() => setCheckOut(addDaysIso(checkIn, Math.max(1, nights - 1)))} style={styles.stepBtn}>
                    <Ionicons name="remove" size={17} color={colors.ink} />
                  </Pressable>
                  <HsText variant="monoBold" style={{ minWidth: 32, textAlign: 'center' }}>
                    {`${nights}N`}
                  </HsText>
                  <Pressable onPress={() => setCheckOut(addDaysIso(checkIn, Math.min(14, nights + 1)))} style={styles.stepBtn}>
                    <Ionicons name="add" size={17} color={colors.ink} />
                  </Pressable>
                </View>
              </View>
              <View style={[styles.betweenRow, { marginTop: 14 }]}>
                <HsText variant="label">Guests</HsText>
                <View style={styles.stepper}>
                  <Pressable onPress={() => setGuests((g) => Math.max(1, g - 1))} style={styles.stepBtn}>
                    <Ionicons name="remove" size={17} color={colors.ink} />
                  </Pressable>
                  <HsText variant="monoBold" style={{ minWidth: 32, textAlign: 'center' }}>
                    {guests}
                  </HsText>
                  <Pressable onPress={() => setGuests((g) => Math.min(stay.maxGuests, g + 1))} style={styles.stepBtn}>
                    <Ionicons name="add" size={17} color={colors.ink} />
                  </Pressable>
                </View>
              </View>
              <Pressable onPress={() => setCheckIn(addDaysIso(checkIn, 1))} style={{ marginTop: 10 }}>
                <HsText variant="caption" color={colors.primary}>
                  Shift check-in +1 day
                </HsText>
              </Pressable>
              {conflict.conflict ? (
                <View style={{ marginTop: 10, padding: 10, borderRadius: radii.md, backgroundColor: colors.errorSoft }}>
                  <HsText variant="caption" color={colors.error}>
                    {conflict.reason}
                  </HsText>
                </View>
              ) : null}
            </View>

            {/* Mandatory DigiLocker KYC Gate */}
            <View style={styles.card}>
              <View style={styles.betweenRow}>
                <View style={{ flex: 1 }}>
                  <HsText variant="subheading">DigiLocker KYC required</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Mandatory before stay confirmation · masked status only.
                  </HsText>
                </View>
                <Pressable
                  onPress={() => {
                    if (!profile || profile.isGuest) {
                      openAuthPrompt();
                      return;
                    }
                    setShowKycModal(true);
                  }}
                  style={[styles.kycBtn, isKycDone && { backgroundColor: colors.secondary }]}
                >
                  <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 12 }}>
                    {isKycDone ? 'Verified' : 'Verify now'}
                  </HsText>
                </Pressable>
              </View>
              {isKycDone && profile?.kycMaskedRef ? (
                <HsText variant="mono" color={colors.secondary} style={{ marginTop: 8 }}>
                  {`Ref: ${profile.kycMaskedRef}`}
                </HsText>
              ) : null}
            </View>

            {/* Promo code card */}
            <View style={styles.card}>
              <HsText variant="subheading" style={{ marginBottom: 8 }}>
                Promo code
              </HsText>
              <View style={styles.kycRow}>
                <TextInput
                  value={promoInput}
                  onChangeText={(v) => setPromoInput(v.toUpperCase())}
                  placeholder="HOPFIRST or STAYWEEK"
                  placeholderTextColor={colors.muted}
                  autoCapitalize="characters"
                  style={styles.kycInput}
                />
                <Pressable
                  onPress={() => handleApplyPromo()}
                  style={[styles.kycBtn, { backgroundColor: colors.ink }]}
                >
                  <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 12 }}>
                    Apply
                  </HsText>
                </Pressable>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {(['HOPFIRST', 'STAYWEEK'] as const).map((code) => (
                  <Pressable
                    key={code}
                    onPress={() => handleApplyPromo(code)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: radii.pill,
                      backgroundColor: activePromo?.code === code ? colors.secondarySoft : colors.surfaceLow,
                    }}
                  >
                    <HsText variant="monoBold" color={activePromo?.code === code ? colors.secondarySoftInk : colors.muted} style={{ fontSize: 11 }}>
                      {code}
                    </HsText>
                  </Pressable>
                ))}
              </View>
              {promoFeedback ? (
                <HsText variant="caption" color={promoFeedback.ok ? colors.secondary : colors.error} style={{ marginTop: 6 }}>
                  {promoFeedback.text}
                </HsText>
              ) : null}
            </View>

            {/* Itemized Paise Breakdown */}
            <View style={styles.card}>
              <HsText variant="subheading" style={{ marginBottom: 10 }}>
                Price details (INR)
              </HsText>
              <View style={styles.feeRow}>
                <HsText variant="body" color={colors.muted}>
                  {`${formatPaiseInr(stay.nightlyPricePaise)} × ${breakdown.nights} night(s)`}
                </HsText>
                <HsText variant="mono">{formatPaiseInr(breakdown.baseAmountPaise)}</HsText>
              </View>
              <View style={styles.feeRow}>
                <HsText variant="body" color={colors.muted}>
                  Cleaning fee
                </HsText>
                <HsText variant="mono">{formatPaiseInr(breakdown.cleaningFeePaise)}</HsText>
              </View>
              <View style={styles.feeRow}>
                <HsText variant="body" color={colors.muted}>
                  Hopstay service fee (5%)
                </HsText>
                <HsText variant="mono">{formatPaiseInr(breakdown.serviceFeePaise)}</HsText>
              </View>
              <View style={styles.feeRow}>
                <HsText variant="body" color={colors.muted}>
                  {`GST (${breakdown.gstSlabPercent}% slab)`}
                </HsText>
                <HsText variant="mono">{formatPaiseInr(breakdown.gstPaise)}</HsText>
              </View>
              {discountPaise > 0 ? (
                <View style={styles.feeRow}>
                  <HsText variant="body" color={colors.secondary}>
                    {`Promo (${activePromo?.code})`}
                  </HsText>
                  <HsText variant="mono" color={colors.secondary}>
                    {`-${formatPaiseInr(discountPaise)}`}
                  </HsText>
                </View>
              ) : null}
              <View style={styles.divider} />
              <View style={styles.betweenRow}>
                <HsText variant="subheading">Total (INR)</HsText>
                <HsText variant="monoBold" style={{ fontSize: 18 }}>
                  {formatPaiseInr(payablePaise)}
                </HsText>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.stickyBar, shadows.pill, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={[styles.stickyInner, { maxWidth: maxWidths.narrow }]}>
          <View>
            <HsText variant="monoBold" style={{ fontSize: 18 }}>
              {formatPaiseInr(payablePaise)}
            </HsText>
            <HsText variant="caption" color={colors.muted}>
              {isKycDone ? 'All taxes included' : 'DigiLocker KYC next'}
            </HsText>
          </View>
          <Pressable
            onPress={handleProceed}
            disabled={conflict.conflict}
            style={[styles.confirmBtn, conflict.conflict && { opacity: 0.45 }]}
            testID="checkout_confirm_btn"
          >
            <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 15 }}>
              {profile && !profile.isGuest
                ? isKycDone
                  ? 'Proceed to Pay'
                  : 'Verify & Pay'
                : 'Sign in to book'}
            </HsText>
          </Pressable>
        </View>
      </View>

      <DigiLockerKycModal
        visible={showKycModal}
        requireDrivingLicence={false}
        initialKycVerified={isKycDone}
        onClose={() => setShowKycModal(false)}
        onComplete={({ docType, last4, kycMaskedRef }) => {
          verifyMaskedKyc(last4, docType, kycMaskedRef);
          setShowKycModal(false);
          setShowPayModal(true);
        }}
      />

      <PaymentModal
        visible={showPayModal}
        title={stay.title}
        subtitle={`${formatShortDate(checkIn)} – ${formatShortDate(checkOut)} · ${guests} guests`}
        amountPaise={payablePaise}
        onClose={() => setShowPayModal(false)}
        onPaid={handlePaid}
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
    paddingBottom: 12,
    alignItems: 'center',
  },
  headerInner: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  summaryImg: { width: 88, height: 76, borderRadius: radii.md, backgroundColor: colors.surfaceLow },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  betweenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kycDonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  kycRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  kycInput: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: colors.canvas,
  },
  kycBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radii.md,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: { height: 1, backgroundColor: colors.borderSubtle, marginVertical: 10 },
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
  stickyInner: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  confirmBtn: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmWrap: { padding: spacing.lg, alignItems: 'center', gap: 14 },
  passCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.ink,
    borderRadius: radii.xl,
    padding: spacing.xl,
    gap: 8,
  },
  passDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.16)', marginVertical: 8 },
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
