import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, maxWidths, radii, spacing } from '../theme/tokens';
import { CURATED_DESTINATIONS } from '../data/catalog';
import { formatPaiseInr } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { HsText } from '../components/Primitives';
import { GuideCard, StayCard, VehicleCard } from '../components/Cards';

export function DestinationScreen({ cityName }: { cityName: string }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { allStays, allVehicles, allGuides, goBack, pushRoute, toggleWishlist, isWishlisted } =
    useHopstay();

  const destination =
    CURATED_DESTINATIONS.find((d) => d.cityName.toLowerCase() === cityName.toLowerCase()) ||
    CURATED_DESTINATIONS[0];

  const cityStays = allStays.filter((s) => s.cityName.toLowerCase() === destination.cityName.toLowerCase());
  const cityRides = allVehicles.filter((v) => v.cityName.toLowerCase() === destination.cityName.toLowerCase());
  const cityGuides = allGuides.filter((g) => g.cityName.toLowerCase() === destination.cityName.toLowerCase());
  const spots = cityGuides.filter((g) => g.guideType === 'SPOT');
  const dining = cityGuides.filter((g) => g.guideType === 'DINING');
  const experiences = cityGuides.filter((g) => g.guideType === 'EXPERIENCE');

  const contentWidth = Math.min(width, maxWidths.wide);
  const innerWidth = Math.max(260, contentWidth - spacing.lg * 2);
  const twoCol = width >= breakpoints.twoCol;
  const cardWidth = twoCol ? Math.floor((innerWidth - 16) / 2) : innerWidth;

  const handleShare = async () => {
    try {
      await Share.share({
        title: `${destination.cityName} on Hopstay`,
        message: `Explore ${destination.cityName} with Hopstay — ${destination.tagline}. Stays from ${formatPaiseInr(destination.startingNightlyPaise)}/night · Best season: ${destination.bestSeason}.`,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 28) }}>
        {/* Hero */}
        <View style={styles.heroWrap}>
          <Image source={destination.heroImage} style={styles.heroImg} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.8)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroNav, { paddingTop: Math.max(insets.top, 12) }]}>
            <Pressable onPress={goBack} style={styles.roundBtn} accessibilityLabel="Go back" hitSlop={8}>
              <Ionicons name="arrow-back" size={20} color={colors.inkInverse} />
            </Pressable>
            <Pressable onPress={handleShare} style={styles.roundBtn} accessibilityLabel="Share destination guide" hitSlop={8} testID="dest_share_btn">
              <Ionicons name="share-outline" size={20} color={colors.inkInverse} />
            </Pressable>
          </View>
          <View style={styles.heroCopy}>
            <HsText variant="caption" color="rgba(255,255,255,0.85)">
              {`${destination.stateName} · Best season ${destination.bestSeason}`}
            </HsText>
            <HsText variant="display" color={colors.inkInverse}>
              {destination.cityName}
            </HsText>
            <HsText variant="body" color="rgba(255,255,255,0.92)">
              {destination.tagline}
            </HsText>
            <HsText variant="monoBold" color={colors.plateYellow} style={{ marginTop: 4 }}>
              {`Stays from ${formatPaiseInr(destination.startingNightlyPaise)} / night`}
            </HsText>
          </View>
        </View>

        <View style={[styles.body, { maxWidth: maxWidths.wide }]}>
          {/* Local Stays */}
          <View style={styles.section}>
            <HsText variant="heading" style={{ marginBottom: 12 }}>
              {`Stays in ${destination.cityName}`}
            </HsText>
            <View style={{ flexDirection: twoCol ? 'row' : 'column', flexWrap: 'wrap', gap: 18 }}>
              {cityStays.map((s) => (
                <StayCard
                  key={s.id}
                  stay={s}
                  width={cardWidth}
                  wishlisted={isWishlisted(s.id)}
                  onPress={() => pushRoute({ name: 'STAY_DETAIL', stayId: s.id })}
                  onToggleWishlist={() => toggleWishlist(s.id)}
                />
              ))}
            </View>
          </View>

          {/* Local Rides */}
          {cityRides.length > 0 ? (
            <View style={styles.section}>
              <HsText variant="heading" style={{ marginBottom: 12 }}>
                {`Rides in ${destination.cityName}`}
              </HsText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                {cityRides.map((v) => (
                  <VehicleCard
                    key={v.id}
                    vehicle={v}
                    width={260}
                    onPress={() =>
                      pushRoute({
                        name: 'RIDE_BOOKING',
                        preselectedVehicleId: v.id,
                        initialFilter: v.vehicleType === 'CAR' ? 'CAR' : 'TWO_WHEELER',
                      })
                    }
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {spots.length > 0 ? (
            <View style={styles.section}>
              <HsText variant="heading" style={{ marginBottom: 12 }}>
                Attractions & viewpoints
              </HsText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {spots.map((g) => (
                  <GuideCard key={g.id} guide={g} />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {dining.length > 0 ? (
            <View style={styles.section}>
              <HsText variant="heading" style={{ marginBottom: 12 }}>
                Local dining
              </HsText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {dining.map((g) => (
                  <GuideCard key={g.id} guide={g} />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {experiences.length > 0 ? (
            <View style={styles.section}>
              <HsText variant="heading" style={{ marginBottom: 12 }}>
                Curated experiences
              </HsText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {experiences.map((g) => (
                  <GuideCard key={g.id} guide={g} />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  heroWrap: {
    height: 300,
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroNav: {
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
    backgroundColor: 'rgba(27,28,26,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 20,
    gap: 3,
  },
  body: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  section: {
    marginTop: spacing.xl,
  },
});
