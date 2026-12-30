import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, maxWidths, radii, shadows, spacing } from '../theme/tokens';
import { formatPaiseInr, formatShortDate } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { HsText, PhotoCarousel } from '../components/Primitives';
import { VehicleCard } from '../components/Cards';
import { ChatModal } from '../components/BookingModals';
import { AmenitiesModal, ReportListingModal } from '../components/AirbnbModals';

export function StayDetailScreen({ stayId }: { stayId: string }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    data,
    profile,
    openAuthPrompt,
    allStays,
    allVehicles,
    goBack,
    pushRoute,
    toggleWishlist,
    isWishlisted,
    openLightbox,
    sendChatMessage,
    recordViewedStay,
    showToast,
  } = useHopstay();
  const [showChat, setShowChat] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const stay = allStays.find((s) => s.id === stayId);

  useEffect(() => {
    if (stay) recordViewedStay(stay.id);
  }, [stay?.id, recordViewedStay]);
  if (!stay) {
    return (
      <View style={[styles.missingWrap, { paddingTop: insets.top }]}>
        <HsText variant="heading">Stay unavailable</HsText>
        <Pressable onPress={goBack} style={styles.backFallbackBtn}>
          <HsText variant="label" color={colors.inkInverse}>
            Go back
          </HsText>
        </Pressable>
      </View>
    );
  }

  const hostRides = allVehicles.filter((v) => v.linkedStayId === stay.id);
  const nearbyLocalRides = allVehicles.filter(
    (v) => v.linkedStayId !== stay.id && v.cityName.toLowerCase() === stay.cityName.toLowerCase()
  );
  const stayReviews = data.reviews.filter((r) => r.targetType === 'STAY' && r.targetId === stay.id);
  const threadId = `stay_${stay.id}`;
  const threadMessages = data.messages.filter((m) => m.threadId === threadId);

  const galleryWidth = Math.min(width, maxWidths.wide);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Full-bleed swipeable gallery opening full-resolution zoom lightbox */}
        <View style={{ alignItems: 'center', backgroundColor: colors.canvas }}>
          <View style={{ width: galleryWidth, position: 'relative' }}>
            <PhotoCarousel
              photos={stay.photos}
              fallbackKey={(stay.coverKey as 'goa') || 'goa'}
              width={galleryWidth}
              aspectRatio={4 / 3}
              borderRadius={0}
              onPressPhoto={(idx) => openLightbox(stay.photos, idx, stay.title)}
            />
            <View style={[styles.floatingNav, { top: Math.max(insets.top, 12) }]}>
              <Pressable
                onPress={goBack}
                style={styles.roundBtn}
                accessibilityLabel="Go back"
                hitSlop={8}
              >
                <Ionicons name="arrow-back" size={20} color={colors.inkInverse} />
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  onPress={() => {
                    void Share.share({
                      message: `Check out ${stay.title} in ${stay.cityName} on Hopstay — from ${formatPaiseInr(stay.nightlyPricePaise)}/night.`,
                    });
                  }}
                  style={styles.roundBtn}
                  accessibilityLabel="Share listing"
                  hitSlop={8}
                >
                  <Ionicons name="share-outline" size={19} color={colors.inkInverse} />
                </Pressable>
                <Pressable
                  onPress={() => toggleWishlist(stay.id)}
                  style={styles.roundBtn}
                  accessibilityLabel={isWishlisted(stay.id) ? 'Remove from wishlist' : 'Save to wishlist'}
                  hitSlop={8}
                  testID="stay_detail_heart"
                >
                  <Ionicons
                    name={isWishlisted(stay.id) ? 'heart' : 'heart-outline'}
                    size={20}
                    color={isWishlisted(stay.id) ? colors.primary : colors.inkInverse}
                  />
                </Pressable>
              </View>
            </View>
            <Pressable
              onPress={() => openLightbox(stay.photos, 0, stay.title)}
              style={styles.zoomHint}
            >
              <Ionicons name="expand-outline" size={14} color={colors.inkInverse} />
              <HsText variant="caption" color={colors.inkInverse}>
                {`${stay.photos.length} photos · Tap to zoom`}
              </HsText>
            </Pressable>
          </View>
        </View>

        <View style={[styles.body, { maxWidth: maxWidths.wide }]}>
          {/* Header & Specs */}
          <View style={styles.titleBlock}>
            <View style={styles.badgeRow}>
              {stay.verified ? (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={13} color={colors.secondarySoftInk} />
                  <HsText variant="caption" color={colors.secondarySoftInk} style={{ fontWeight: '700' }}>
                    Verified stay
                  </HsText>
                </View>
              ) : null}
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color={colors.ink} />
                <HsText variant="monoBold">{stay.rating.toFixed(2)}</HsText>
                <HsText variant="caption" color={colors.muted}>
                  {`(${stay.reviewCount})`}
                </HsText>
              </View>
            </View>
            <HsText variant="display" style={{ fontSize: 24, lineHeight: 29 }}>
              {stay.title}
            </HsText>
            <HsText variant="body" color={colors.muted}>
              {`${stay.propertyType} · ${stay.locality} · Hosted by ${stay.hostName}`}
            </HsText>
            <View style={styles.specBar}>
              <HsText variant="mono">{`${stay.bedrooms} Bedrooms`}</HsText>
              <HsText variant="caption" color={colors.border}>·</HsText>
              <HsText variant="mono">{`${stay.bathrooms} Bathrooms`}</HsText>
              <HsText variant="caption" color={colors.border}>·</HsText>
              <HsText variant="mono">{`Up to ${stay.maxGuests} Guests`}</HsText>
            </View>
          </View>

          <View style={styles.divider} />

          <HsText variant="body" color={colors.ink}>
            {stay.description}
          </HsText>
          <View
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: radii.lg,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
              gap: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: colors.ink,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <HsText variant="heading" color={colors.inkInverse} style={{ fontSize: 18 }}>
                  {(stay.hostName || stay.cityName).slice(0, 1).toUpperCase()}
                </HsText>
              </View>
              <View style={{ flex: 1 }}>
                <HsText variant="label" numberOfLines={1}>
                  {`Hosted by ${stay.hostName || 'Verified Host'}`}
                </HsText>
                <HsText variant="caption" color={colors.muted}>
                  Verified host · Typically replies within 1 hour
                </HsText>
              </View>
            </View>
            <Pressable
              onPress={() => (profile && !profile.isGuest ? setShowChat(true) : openAuthPrompt())}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                minHeight: 42,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: colors.ink,
                backgroundColor: colors.surface,
              }}
            >
              <Ionicons name="chatbubble-outline" size={16} color={colors.primary} />
              <HsText variant="label" color={colors.ink}>
                Message host
              </HsText>
            </Pressable>
          </View>

          <View style={styles.divider} />

          {/* Amenities */}
          <View style={styles.sectionHeader}>
            <HsText variant="heading">Amenities</HsText>
            <Pressable onPress={() => setShowAllAmenities(true)} hitSlop={8}>
              <HsText variant="caption" color={colors.primary} style={{ fontWeight: '700' }}>
                {`Show all ${stay.amenities.length}`}
              </HsText>
            </Pressable>
          </View>
          <View style={styles.chipWrap}>
            {stay.amenities.slice(0, 6).map((a) => (
              <View key={a} style={styles.amenityChip}>
                <Ionicons name="checkmark-circle-outline" size={15} color={colors.secondary} />
                <HsText variant="caption" color={colors.ink}>
                  {a}
                </HsText>
              </View>
            ))}
          </View>
          {/* Live availability preview */}
          {(() => {
            const blockedDates = (data.blockedDatesByStay[stay.id] ?? []).slice().sort();
            return (
              <View style={[styles.cancelPolicyBox, { marginTop: 12, backgroundColor: colors.surfaceLow }]}>
                <Ionicons name="calendar-outline" size={17} color={colors.ink} />
                <HsText variant="caption" color={colors.muted} style={{ flex: 1 }}>
                  {blockedDates.length === 0
                    ? 'All upcoming dates currently available · Free cancellation 48h prior.'
                    : `Host-blocked dates: ${blockedDates.slice(0, 4).map(formatShortDate).join(', ')}${blockedDates.length > 4 ? ` +${blockedDates.length - 4} more` : ''}`}
                </HsText>
              </View>
            );
          })()}

          <View style={styles.divider} />

          {/* Section 1: Host's rides at this stay */}
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading">Host's rides at this stay</HsText>
              <HsText variant="caption" color={colors.muted}>
                Handover directly at the property gate
              </HsText>
            </View>
            <View style={styles.atStayPill}>
              <HsText variant="caption" color={colors.inkInverse} style={{ fontSize: 10, fontWeight: '700' }}>
                At property
              </HsText>
            </View>
          </View>
          {hostRides.length === 0 ? (
            <View style={styles.emptyRideCard}>
              <HsText variant="caption" color={colors.muted}>
                No host vehicle attached to this stay yet. Explore nearby yellow-plate rentals below.
              </HsText>
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              {hostRides.map((v) => (
                <VehicleCard
                  key={v.id}
                  vehicle={v}
                  onPress={() =>
                    pushRoute({
                      name: 'RIDE_BOOKING',
                      stayId: stay.id,
                      preselectedVehicleId: v.id,
                    })
                  }
                />
              ))}
            </View>
          )}

          {/* Section 2: Nearby local yellow-plate rides */}
          {nearbyLocalRides.length > 0 ? (
            <View style={{ marginTop: spacing.xl }}>
              <View style={styles.sectionHeader}>
                <View style={{ flex: 1 }}>
                  <HsText variant="heading">Nearby local rides</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Standalone yellow-plate vendors around {stay.cityName}
                  </HsText>
                </View>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                {nearbyLocalRides.map((v) => (
                  <VehicleCard
                    key={v.id}
                    vehicle={v}
                    width={260}
                    onPress={() =>
                      pushRoute({
                        name: 'RIDE_BOOKING',
                        stayId: stay.id,
                        preselectedVehicleId: v.id,
                      })
                    }
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.divider} />

          {/* Guest reviews */}
          <View style={styles.sectionHeader}>
            <HsText variant="heading">Guest reviews</HsText>
            <HsText variant="monoBold">{`${stay.rating.toFixed(1)} (${stay.reviewCount})`}</HsText>
          </View>
          {stayReviews.length === 0 ? (
            <View style={styles.emptyRideCard}>
              <HsText variant="caption" color={colors.muted}>
                Completed guests can rate & review this stay from Trips.
              </HsText>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {stayReviews.map((rev) => (
                <View key={rev.id} style={[styles.emptyRideCard, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSubtle }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <HsText variant="label">{rev.reviewerName}</HsText>
                    <HsText variant="monoBold">{`★ ${rev.rating}.0`}</HsText>
                  </View>
                  {rev.comment ? (
                    <HsText variant="caption" color={colors.muted} style={{ marginTop: 4 }}>
                      {rev.comment}
                    </HsText>
                  ) : null}
                  <HsText variant="mono" color={colors.muted} style={{ fontSize: 10, marginTop: 4 }}>
                    {formatShortDate(rev.createdAt.slice(0, 10))}
                  </HsText>
                </View>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {/* House rules & Cancellation */}
          <HsText variant="heading" style={{ marginBottom: 8 }}>
            House rules & cancellation
          </HsText>
          {stay.houseRules.map((rule) => (
            <View key={rule} style={styles.ruleRow}>
              <Ionicons name="ellipse" size={6} color={colors.muted} style={{ marginTop: 7 }} />
              <HsText variant="body" color={colors.muted} style={{ flex: 1 }}>
                {rule}
              </HsText>
            </View>
          ))}
          <View style={styles.cancelPolicyBox}>
            <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
            <HsText variant="caption" color={colors.ink} style={{ flex: 1 }}>
              {stay.cancellationPolicy}
            </HsText>
          </View>

          <Pressable
            onPress={() => setShowReport(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              marginTop: 16,
              paddingVertical: 10,
            }}
          >
            <Ionicons name="flag-outline" size={15} color={colors.muted} />
            <HsText variant="caption" color={colors.muted} style={{ textDecorationLine: 'underline', fontWeight: '700' }}>
              Report this listing
            </HsText>
          </Pressable>
        </View>
      </ScrollView>

      <ChatModal
        visible={showChat}
        subjectTitle={stay.title}
        viewerRole="TRAVELLER"
        messages={threadMessages}
        onClose={() => setShowChat(false)}
        onSend={(text) =>
          sendChatMessage({
            threadId,
            subjectTitle: stay.title,
            sender: 'TRAVELLER',
            text,
          })
        }
      />

      <AmenitiesModal
        visible={showAllAmenities}
        title={stay.title}
        amenities={stay.amenities}
        onClose={() => setShowAllAmenities(false)}
      />

      <ReportListingModal
        visible={showReport}
        stayTitle={stay.title}
        onSubmit={(reason) => showToast(`Reported: ${reason}. Team notified.`)}
        onClose={() => setShowReport(false)}
      />

      {/* Sticky Bottom Reserve Bar */}
      <View
        style={[
          styles.stickyBar,
          shadows.pill,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <View style={[styles.stickyInner, { maxWidth: maxWidths.wide }]}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <HsText variant="monoBold" style={{ fontSize: 18 }}>
                {formatPaiseInr(stay.nightlyPricePaise)}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                {' / night'}
              </HsText>
            </View>
            <HsText variant="caption" color={colors.muted}>
              + taxes & 5% service fee
            </HsText>
          </View>
          <Pressable
            onPress={() => pushRoute({ name: 'CHECKOUT', stayId: stay.id })}
            style={styles.reserveBtn}
            android_ripple={{ color: colors.primaryPressed }}
            testID="stay_reserve_btn"
          >
            <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 15 }}>
              Reserve
            </HsText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  missingWrap: {
    flex: 1,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  backFallbackBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
  floatingNav: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(27,28,26,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomHint: {
    position: 'absolute',
    right: 12,
    bottom: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(27,28,26,0.58)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  body: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  titleBlock: {
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  specBar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginVertical: spacing.lg,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 10,
  },
  atStayPill: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  emptyRideCard: {
    backgroundColor: colors.surfaceLow,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  ruleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },
  cancelPolicyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    backgroundColor: colors.primarySoft,
    padding: 12,
    borderRadius: radii.md,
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
  reserveBtn: {
    minHeight: 48,
    paddingHorizontal: 28,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
