import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing } from '../theme/tokens';
import {
  DestinationCatalog,
  GuideCatalogItem,
  StayCatalogItem,
  VehicleCatalogItem,
} from '../types/models';
import { resolveImageSource } from '../data/assets';
import { formatPaiseInr, formatRupeesInr } from '../data/money';
import { HsText, PhotoCarousel, YellowPlateBadge } from './Primitives';

export function StayCard({
  stay,
  width,
  wishlisted,
  onPress,
  onToggleWishlist,
  testID,
  showTotalWithGst = false,
}: {
  stay: StayCatalogItem;
  width: number;
  wishlisted: boolean;
  onPress: () => void;
  onToggleWishlist: () => void;
  testID?: string;
  showTotalWithGst?: boolean;
}) {
  const badgeLabel = stay.hasHostRide
    ? 'Ride at stay'
    : stay.isPartnerLive
      ? 'New partner'
      : undefined;
  const gstPercent = stay.nightlyPricePaise > 750000 ? 18 : 12;
  const displayedPaise = showTotalWithGst
    ? stay.nightlyPricePaise + Math.round((stay.nightlyPricePaise * gstPercent) / 100)
    : stay.nightlyPricePaise;

  return (
    <Pressable onPress={onPress} style={{ width }} testID={testID}>
      <PhotoCarousel
        photos={stay.photos}
        fallbackKey={(stay.coverKey as 'goa') || 'goa'}
        width={width}
        aspectRatio={4 / 3}
        badgeLabel={badgeLabel}
        badgeTone={stay.hasHostRide ? 'green' : 'dark'}
        wishlisted={wishlisted}
        onToggleWishlist={onToggleWishlist}
        onPressPhoto={onPress}
        testID={testID}
      />
      <View style={styles.stayMeta}>
        <View style={styles.stayTitleRow}>
          <HsText variant="subheading" numberOfLines={1} style={{ flex: 1 }}>
            {stay.title}
          </HsText>
          <View style={styles.ratingInline}>
            <Ionicons name="star" size={12} color={colors.ink} />
            <HsText variant="monoBold" style={{ fontSize: 12 }}>
              {stay.rating.toFixed(2)}
            </HsText>
          </View>
        </View>
        <HsText variant="caption" color={colors.muted} numberOfLines={1}>
          {`${stay.locality} · ${stay.bedrooms} BR · ${stay.maxGuests} guests`}
        </HsText>
        <View style={styles.priceRow}>
          <HsText variant="monoBold" style={{ fontSize: 14 }}>
            {formatPaiseInr(displayedPaise)}
          </HsText>
          <HsText variant="caption" color={colors.muted}>
            {showTotalWithGst ? ` / night incl. ${gstPercent}% GST` : ' / night'}
          </HsText>
        </View>
      </View>
    </Pressable>
  );
}

export function DestinationCard({
  destination,
  onPress,
}: {
  destination: DestinationCatalog;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.destCard} testID={`dest_${destination.cityName.toLowerCase()}`}>
      <Image source={destination.heroImage} style={styles.destImage} resizeMode="cover" />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.80)']}
        locations={[0.35, 0.62, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.destOverlay}>
        <HsText variant="subheading" color={colors.inkInverse} numberOfLines={1}>
          {destination.cityName}
        </HsText>
        <HsText variant="mono" color="rgba(255,255,255,0.9)" style={{ fontSize: 11 }}>
          {`From ${formatPaiseInr(destination.startingNightlyPaise)}`}
        </HsText>
      </View>
    </Pressable>
  );
}

export function GuideCard({
  guide,
  width = 216,
  onPress,
}: {
  guide: GuideCatalogItem;
  width?: number;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={{ width }}>
      <View style={[styles.guideImgWrap, { width, height: Math.round(width * 0.66) }]}>
        <Image
          source={resolveImageSource(guide.photo, (guide.coverKey as 'goa') || 'goa')}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
        />
        <View style={styles.guideCatPill}>
          <HsText variant="label" color={colors.inkInverse} numberOfLines={1} style={{ fontSize: 10 }}>
            {guide.categoryLabel}
          </HsText>
        </View>
      </View>
      <View style={{ paddingTop: 8, gap: 2 }}>
        <HsText variant="label" numberOfLines={1}>
          {guide.title}
        </HsText>
        <HsText variant="caption" color={colors.muted} numberOfLines={1}>
          {`${guide.cityName} · ${guide.timingLabel}`}
        </HsText>
        <HsText variant="monoBold" color={colors.ink} style={{ fontSize: 12 }}>
          {formatRupeesInr(guide.priceRupees)}
        </HsText>
      </View>
    </Pressable>
  );
}

export function VehicleCard({
  vehicle,
  width,
  onPress,
  testID,
}: {
  vehicle: VehicleCatalogItem;
  width?: number;
  onPress: () => void;
  testID?: string;
}) {
  const isHostLinked = Boolean(vehicle.linkedStayId);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.vehicleCard, width ? { width } : undefined]}
      testID={testID}
    >
      <View style={styles.vehicleImgWrap}>
        <Image
          source={resolveImageSource(vehicle.photos[0], (vehicle.coverKey as 'scooter') || 'scooter')}
          style={styles.vehicleImg}
          resizeMode="cover"
        />
        <View
          style={[
            styles.vehicleSourcePill,
            { backgroundColor: isHostLinked ? colors.secondary : colors.plateYellow },
          ]}
        >
          <HsText
            variant="label"
            color={isHostLinked ? colors.inkInverse : colors.plateInk}
            numberOfLines={1}
            style={{ fontSize: 10 }}
          >
            {isHostLinked ? "Host's ride · At stay" : 'Local vendor · Yellow-plate'}
          </HsText>
        </View>
      </View>
      <View style={{ paddingTop: 10, gap: 4 }}>
        <View style={styles.stayTitleRow}>
          <HsText variant="subheading" numberOfLines={1} style={{ flex: 1 }}>
            {vehicle.title}
          </HsText>
          <YellowPlateBadge plate={vehicle.registrationPlate} compact />
        </View>
        <HsText variant="caption" color={colors.muted} numberOfLines={1}>
          {`${vehicle.pickupHubLabel} · ${vehicle.cityName}`}
        </HsText>
        <View style={styles.vehicleBottomRow}>
          <View style={styles.priceRow}>
            <HsText variant="monoBold" style={{ fontSize: 14 }}>
              {formatPaiseInr(vehicle.dailyRatePaise)}
            </HsText>
            <HsText variant="caption" color={colors.muted}>
              {' / day'}
            </HsText>
          </View>
          <HsText variant="caption" color={colors.muted}>
            {vehicle.vehicleType === 'CAR' ? 'Self-drive' : `${vehicle.helmetsIncluded} helmets`}
          </HsText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stayMeta: {
    paddingTop: 10,
    gap: 2,
  },
  stayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  ratingInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  destCard: {
    width: 148,
    height: 178,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLow,
  },
  destImage: {
    width: '100%',
    height: '100%',
  },
  destOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    gap: 2,
  },
  guideImgWrap: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLow,
  },
  guideCatPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.glassDark,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  vehicleCard: {
    backgroundColor: colors.canvas,
  },
  vehicleImgWrap: {
    height: 152,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLow,
  },
  vehicleImg: {
    width: '100%',
    height: '100%',
  },
  vehicleSourcePill: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  vehicleBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    paddingBottom: spacing.xs,
  },
});
