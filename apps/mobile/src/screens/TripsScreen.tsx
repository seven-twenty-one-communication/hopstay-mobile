import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, maxWidths, radii, spacing } from '../theme/tokens';
import { calculateStayRefundPaise, formatPaiseInr, formatShortDate } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { BookingRecord, VehicleEnquiryRecord } from '../types/models';
import { ConfirmModal, HsText, StatusPill, YellowPlateBadge } from '../components/Primitives';
import { ChatModal, ReviewModal, TaxInvoiceModal } from '../components/BookingModals';

export function TripsScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const hasRail = width >= breakpoints.rail;
  const {
    data,
    cancelStayBooking,
    cancelVehicleBooking,
    submitReview,
    sendChatMessage,
    setActiveTab,
    pushRoute,
  } = useHopstay();

  const [segment, setSegment] = useState<'UPCOMING' | 'PAST'>('UPCOMING');
  const [cancelTarget, setCancelTarget] = useState<{
    kind: 'STAY' | 'RIDE';
    id: string;
    label: string;
    refundMessage: string;
  } | null>(null);
  const [invoiceTarget, setInvoiceTarget] = useState<{
    stay?: BookingRecord;
    ride?: VehicleEnquiryRecord;
  } | null>(null);
  const [chatTarget, setChatTarget] = useState<{
    threadId: string;
    subjectTitle: string;
  } | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    kind: 'STAY' | 'RIDE';
    targetId: string;
    bookingId: string;
    title: string;
  } | null>(null);

  const stays = data.bookings.filter((b) =>
    segment === 'UPCOMING'
      ? b.status === 'CONFIRMED' || b.status === 'AWAITING_PAYMENT'
      : b.status === 'COMPLETED' || b.status === 'CANCELLED'
  );

  const rides = data.vehicleEnquiries.filter((r) =>
    segment === 'UPCOMING'
      ? r.status === 'PENDING' || r.status === 'CONFIRMED'
      : r.status === 'COMPLETED' || r.status === 'CANCELLED'
  );

  const isEmpty = stays.length === 0 && rides.length === 0;
  const activeMessages = chatTarget
    ? data.messages.filter((m) => m.threadId === chatTarget.threadId)
    : [];

  const threadCount = new Set(data.messages.map((m) => m.threadId)).size;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <HsText variant="display" style={{ fontSize: 26 }}>
              Trips
            </HsText>
            <Pressable
              onPress={() => pushRoute({ name: 'MESSAGES' })}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: radii.pill,
                paddingHorizontal: 12,
                paddingVertical: 7,
                backgroundColor: colors.surface,
              }}
              accessibilityLabel="Open host messages"
            >
              <Ionicons name="chatbubbles-outline" size={16} color={colors.primary} />
              <HsText variant="caption" style={{ fontWeight: '700' }}>
                Messages
              </HsText>
              {threadCount > 0 ? (
                <View
                  style={{
                    backgroundColor: colors.primary,
                    borderRadius: 10,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                  }}
                >
                  <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 10 }}>
                    {`${threadCount}`}
                  </HsText>
                </View>
              ) : null}
            </Pressable>
          </View>
          <View style={styles.segmentRow}>
            {(['UPCOMING', 'PAST'] as const).map((s) => {
              const active = segment === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSegment(s)}
                  style={[styles.segChip, active && styles.segChipActive]}
                >
                  <HsText variant="label" color={active ? colors.inkInverse : colors.muted}>
                    {s === 'UPCOMING' ? 'Upcoming' : 'Past & cancelled'}
                  </HsText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: hasRail ? 32 : 96 },
        ]}
      >
        <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 14 }}>
          {isEmpty ? (
            <View style={styles.emptyCard}>
              <Ionicons name="compass-outline" size={34} color={colors.muted} />
              <HsText variant="subheading">
                {segment === 'UPCOMING' ? 'No upcoming trips yet' : 'No past trips yet'}
              </HsText>
              <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
                Book a curated stay or yellow-plate scooty to see your dark travel passes here.
              </HsText>
              <Pressable onPress={() => setActiveTab('EXPLORE')} style={styles.exploreBtn}>
                <HsText variant="label" color={colors.inkInverse}>
                  Explore stays & rides
                </HsText>
              </Pressable>
            </View>
          ) : null}

          {/* Stay Dark Travel Passes */}
          {stays.map((b) => {
            const refundPreview = calculateStayRefundPaise(b.totalAmountPaise, b.checkIn);
            return (
              <View key={b.id} style={styles.darkPass}>
                <View style={styles.passHeader}>
                  <View style={styles.passKind}>
                    <Ionicons name="home-outline" size={14} color={colors.inkInverse} />
                    <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 11 }}>
                      {b.bookingRef}
                    </HsText>
                  </View>
                  <StatusPill status={b.status} />
                </View>
                <HsText variant="heading" color={colors.inkInverse}>
                  {b.stayTitle}
                </HsText>
                <HsText variant="mono" color="rgba(255,255,255,0.78)" style={{ fontSize: 12 }}>
                  {`${b.cityName} · ${formatShortDate(b.checkIn)} – ${formatShortDate(b.checkOut)} · ${b.nights}N · ${b.guests} guests`}
                </HsText>

                {/* Trust & Payment Chips */}
                <View style={styles.chipRow}>
                  {b.kycMaskedRef ? (
                    <View style={styles.metaChipGreen}>
                      <Ionicons name="shield-checkmark" size={12} color={colors.secondarySoft} />
                      <HsText variant="mono" color={colors.secondarySoft} style={{ fontSize: 10 }}>
                        {`KYC ${b.kycMaskedRef}`}
                      </HsText>
                    </View>
                  ) : null}
                  {b.paymentRef ? (
                    <View style={styles.metaChip}>
                      <HsText variant="mono" color="rgba(255,255,255,0.82)" style={{ fontSize: 10 }}>
                        {`${b.paymentMethod ?? 'UPI'} · ${b.paymentRef}`}
                      </HsText>
                    </View>
                  ) : null}
                  {b.promoCode ? (
                    <View style={styles.metaChip}>
                      <HsText variant="mono" color={colors.plateYellow} style={{ fontSize: 10 }}>
                        {`${b.promoCode} applied`}
                      </HsText>
                    </View>
                  ) : null}
                </View>

                {b.status === 'CANCELLED' && typeof b.refundAmountPaise === 'number' ? (
                  <View style={styles.refundBanner}>
                    <HsText variant="mono" color={colors.secondarySoft} style={{ fontSize: 11 }}>
                      {`Refund initiated: ${formatPaiseInr(b.refundAmountPaise)} (5–7 business days)`}
                    </HsText>
                  </View>
                ) : null}

                <View style={styles.passDivider} />
                <View style={styles.passFooter}>
                  <View>
                    <HsText variant="caption" color="rgba(255,255,255,0.6)">
                      Total incl. GST
                    </HsText>
                    <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 16 }}>
                      {formatPaiseInr(b.totalAmountPaise)}
                    </HsText>
                  </View>
                </View>

                <View style={styles.passActions}>
                  <Pressable
                    onPress={() => setInvoiceTarget({ stay: b })}
                    style={styles.passActionBtn}
                  >
                    <Ionicons name="receipt-outline" size={14} color={colors.inkInverse} />
                    <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                      Invoice
                    </HsText>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setChatTarget({
                        threadId: `booking_${b.id}`,
                        subjectTitle: `${b.stayTitle} (${b.bookingRef})`,
                      })
                    }
                    style={styles.passActionBtn}
                  >
                    <Ionicons name="chatbubble-outline" size={14} color={colors.inkInverse} />
                    <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                      Message
                    </HsText>
                  </Pressable>
                  {b.status === 'COMPLETED' && !b.reviewId ? (
                    <Pressable
                      onPress={() =>
                        setReviewTarget({
                          kind: 'STAY',
                          targetId: b.stayId,
                          bookingId: b.id,
                          title: b.stayTitle,
                        })
                      }
                      style={[styles.passActionBtn, styles.ratePassBtn]}
                    >
                      <Ionicons name="star" size={13} color={colors.plateInk} />
                      <HsText variant="caption" color={colors.plateInk} style={{ fontWeight: '700' }}>
                        Rate stay
                      </HsText>
                    </Pressable>
                  ) : null}
                  {b.status === 'CONFIRMED' || b.status === 'AWAITING_PAYMENT' ? (
                    <Pressable
                      onPress={() =>
                        setCancelTarget({
                          kind: 'STAY',
                          id: b.id,
                          label: b.bookingRef,
                          refundMessage: `Cancel ${b.bookingRef}? Estimated refund: ${formatPaiseInr(
                            refundPreview.refundPaise
                          )} (${refundPreview.label}).`,
                        })
                      }
                      style={styles.cancelPassBtn}
                    >
                      <HsText variant="caption" color={colors.errorSoft} style={{ fontWeight: '700' }}>
                        Cancel
                      </HsText>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })}

          {/* Ride Dark Travel Passes */}
          {rides.map((r) => (
            <View key={r.id} style={styles.darkPass}>
              <View style={styles.passHeader}>
                <View style={styles.passKind}>
                  <Ionicons
                    name={r.vehicleType === 'CAR' ? 'car-outline' : 'bicycle-outline'}
                    size={15}
                    color={colors.inkInverse}
                  />
                  <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 11 }}>
                    {r.bookingRef}
                  </HsText>
                </View>
                <StatusPill status={r.status} />
              </View>
              <HsText variant="heading" color={colors.inkInverse}>
                {r.vehicleTitle}
              </HsText>
              <HsText variant="caption" color="rgba(255,255,255,0.78)">
                {r.linkedStayTitle
                  ? `Host's ride · At ${r.linkedStayTitle}`
                  : `Local vendor · ${r.pickupHubLabel}`}
              </HsText>
              <View style={styles.rideMetaRow}>
                <YellowPlateBadge plate={r.registrationPlate} compact />
                <HsText variant="mono" color="rgba(255,255,255,0.78)" style={{ fontSize: 12 }}>
                  {`${formatShortDate(r.pickupDate)} → ${formatShortDate(r.returnDate)} (${r.days}d)`}
                </HsText>
              </View>

              {/* Trust & Payment Chips */}
              <View style={styles.chipRow}>
                {r.dlMaskedRef ? (
                  <View style={styles.metaChipGreen}>
                    <Ionicons name="shield-checkmark" size={12} color={colors.secondarySoft} />
                    <HsText variant="mono" color={colors.secondarySoft} style={{ fontSize: 10 }}>
                      {`DL ${r.dlMaskedRef}`}
                    </HsText>
                  </View>
                ) : null}
                {r.paymentRef ? (
                  <View style={styles.metaChip}>
                    <HsText variant="mono" color="rgba(255,255,255,0.82)" style={{ fontSize: 10 }}>
                      {`${r.paymentMethod ?? 'UPI'} · ${r.paymentRef}`}
                    </HsText>
                  </View>
                ) : null}
              </View>

              {(r.status === 'PENDING' || r.status === 'CONFIRMED') ? (
                <View style={styles.handoverOtpBar}>
                  <HsText variant="caption" color={colors.plateInk} style={{ fontWeight: '600' }}>
                    Ride Handover OTP
                  </HsText>
                  <HsText variant="monoBold" color={colors.plateInk} style={{ fontSize: 17, letterSpacing: 4 }}>
                    {r.handoverOtp}
                  </HsText>
                </View>
              ) : null}

              {r.status === 'CANCELLED' && typeof r.refundAmountPaise === 'number' ? (
                <View style={styles.refundBanner}>
                  <HsText variant="mono" color={colors.secondarySoft} style={{ fontSize: 11 }}>
                    {`Refund + deposit release: ${formatPaiseInr(r.refundAmountPaise)}`}
                  </HsText>
                </View>
              ) : null}

              <View style={styles.passDivider} />
              <View style={styles.passFooter}>
                <View>
                  <HsText variant="caption" color="rgba(255,255,255,0.6)">
                    Rental + deposit info
                  </HsText>
                  <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 16 }}>
                    {formatPaiseInr(r.totalAmountPaise)}
                  </HsText>
                </View>
              </View>

              <View style={styles.passActions}>
                <Pressable
                  onPress={() => setInvoiceTarget({ ride: r })}
                  style={styles.passActionBtn}
                >
                  <Ionicons name="receipt-outline" size={14} color={colors.inkInverse} />
                  <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                    Invoice
                  </HsText>
                </Pressable>
                <Pressable
                  onPress={() =>
                    setChatTarget({
                      threadId: `booking_${r.id}`,
                      subjectTitle: `${r.vehicleTitle} (${r.bookingRef})`,
                    })
                  }
                  style={styles.passActionBtn}
                >
                  <Ionicons name="chatbubble-outline" size={14} color={colors.inkInverse} />
                  <HsText variant="caption" color={colors.inkInverse} style={{ fontWeight: '700' }}>
                    Message
                  </HsText>
                </Pressable>
                {r.status === 'COMPLETED' && !r.reviewId ? (
                  <Pressable
                    onPress={() =>
                      setReviewTarget({
                        kind: 'RIDE',
                        targetId: r.vehicleId,
                        bookingId: r.id,
                        title: r.vehicleTitle,
                      })
                    }
                    style={[styles.passActionBtn, styles.ratePassBtn]}
                  >
                    <Ionicons name="star" size={13} color={colors.plateInk} />
                    <HsText variant="caption" color={colors.plateInk} style={{ fontWeight: '700' }}>
                      Rate ride
                    </HsText>
                  </Pressable>
                ) : null}
                {r.status === 'PENDING' || r.status === 'CONFIRMED' ? (
                  <Pressable
                    onPress={() =>
                      setCancelTarget({
                        kind: 'RIDE',
                        id: r.id,
                        label: r.bookingRef,
                        refundMessage: `Cancel ${r.bookingRef}? Full rental (${formatPaiseInr(
                          r.totalAmountPaise
                        )}) and security deposit (${formatPaiseInr(
                          r.securityDepositPaise
                        )}) will be refunded.`,
                      })
                    }
                    style={styles.cancelPassBtn}
                  >
                    <HsText variant="caption" color={colors.errorSoft} style={{ fontWeight: '700' }}>
                      Cancel
                    </HsText>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <ConfirmModal
        visible={Boolean(cancelTarget)}
        title="Cancel reservation?"
        message={cancelTarget?.refundMessage ?? `This will cancel ${cancelTarget?.label ?? 'this booking'} immediately.`}
        confirmLabel="Yes, cancel"
        destructive
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            if (cancelTarget.kind === 'STAY') cancelStayBooking(cancelTarget.id);
            else cancelVehicleBooking(cancelTarget.id);
          }
          setCancelTarget(null);
        }}
      />

      <TaxInvoiceModal
        visible={Boolean(invoiceTarget)}
        stayBooking={invoiceTarget?.stay}
        rideBooking={invoiceTarget?.ride}
        onClose={() => setInvoiceTarget(null)}
      />

      <ChatModal
        visible={Boolean(chatTarget)}
        subjectTitle={chatTarget?.subjectTitle ?? 'Messages'}
        viewerRole="TRAVELLER"
        messages={activeMessages}
        onSend={(text) => {
          if (!chatTarget) return;
          sendChatMessage({
            threadId: chatTarget.threadId,
            subjectTitle: chatTarget.subjectTitle,
            sender: 'TRAVELLER',
            text,
          });
        }}
        onClose={() => setChatTarget(null)}
      />

      <ReviewModal
        visible={Boolean(reviewTarget)}
        title={reviewTarget?.title ?? ''}
        onSubmit={(rating, comment) => {
          if (reviewTarget) {
            submitReview({
              targetType: reviewTarget.kind,
              targetId: reviewTarget.targetId,
              bookingId: reviewTarget.bookingId,
              rating,
              comment,
            });
          }
          setReviewTarget(null);
        }}
        onClose={() => setReviewTarget(null)}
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
  headerInner: { width: '100%', gap: 12 },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
  },
  segChipActive: { backgroundColor: colors.ink },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  exploreBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
  darkPass: {
    backgroundColor: colors.ink,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: 8,
  },
  passHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passKind: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  metaChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  metaChipGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(44,105,78,0.45)',
  },
  refundBanner: {
    backgroundColor: 'rgba(44,105,78,0.35)',
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  rideMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  handoverOtpBar: {
    marginTop: 4,
    backgroundColor: colors.plateYellow,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginVertical: 4,
  },
  passFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  passActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  ratePassBtn: {
    backgroundColor: colors.plateYellow,
  },
  cancelPassBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,218,214,0.4)',
  },
});
