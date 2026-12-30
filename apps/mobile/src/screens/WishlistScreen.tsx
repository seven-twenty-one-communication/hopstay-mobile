import React, { useMemo, useState } from 'react';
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
import { breakpoints, colors, maxWidths, radii, spacing } from '../theme/tokens';
import { formatPaiseInr } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { HsText } from '../components/Primitives';
import { StayCard } from '../components/Cards';

export function WishlistScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const hasRail = width >= breakpoints.rail;
  const {
    profile,
    openAuthPrompt,
    data,
    allStays,
    toggleWishlist,
    pushRoute,
    setActiveTab,
  } = useHopstay();

  const [cityFilter, setCityFilter] = useState('ALL');

  const savedStays = useMemo(
    () => allStays.filter((s) => data.wishlistIds.includes(s.id)),
    [allStays, data.wishlistIds]
  );

  const cities = useMemo(
    () => Array.from(new Set(savedStays.map((s) => s.cityName))),
    [savedStays]
  );

  const visibleStays =
    cityFilter === 'ALL' ? savedStays : savedStays.filter((s) => s.cityName === cityFilter);

  const lowestPaise =
    visibleStays.length > 0
      ? Math.min(...visibleStays.map((s) => s.nightlyPricePaise))
      : 0;

  const contentWidth = Math.min(width - (hasRail ? 88 : 0), maxWidths.narrow);
  const innerWidth = Math.max(260, contentWidth - spacing.lg * 2);
  const twoCol = width >= breakpoints.twoCol;
  const cardWidth = twoCol ? Math.floor((innerWidth - 16) / 2) : innerWidth;

  const handleShare = () => {
    const lines = visibleStays
      .map((s) => `• ${s.title} (${s.cityName}) — ${formatPaiseInr(s.nightlyPricePaise)}/night`)
      .join('\n');
    void Share.share({ message: `My Hopstay wishlist:\n${lines}` });
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <View>
            <HsText variant="display" style={{ fontSize: 26 }}>
              Wishlist
            </HsText>
            {savedStays.length > 0 ? (
              <HsText variant="caption" color={colors.muted}>
                {`${visibleStays.length} saved · Lowest from ${formatPaiseInr(lowestPaise)}/nt`}
              </HsText>
            ) : null}
          </View>
          {savedStays.length > 0 ? (
            <Pressable onPress={handleShare} style={styles.shareBtn}>
              <Ionicons name="share-outline" size={15} color={colors.ink} />
              <HsText variant="caption" style={{ fontWeight: '700' }}>
                Share
              </HsText>
            </Pressable>
          ) : (
            <HsText variant="mono" color={colors.muted}>
              0 saved
            </HsText>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: hasRail ? 32 : 96 },
        ]}
      >
        <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 14 }}>
          {!profile || profile.isGuest ? (
            <View style={styles.emptyCard}>
              <Ionicons name="heart-outline" size={34} color={colors.primary} />
              <HsText variant="heading">Sign in to save stays</HsText>
              <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
                Keep track of your favourite villas, havelis, and scooty-ready cabins across devices.
              </HsText>
              <Pressable onPress={() => openAuthPrompt()} style={styles.primaryBtn}>
                <HsText variant="label" color={colors.inkInverse}>
                  Sign in with +91
                </HsText>
              </Pressable>
            </View>
          ) : savedStays.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="heart-outline" size={34} color={colors.muted} />
              <HsText variant="heading">Nothing saved yet</HsText>
              <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
                Tap the heart on any stay photo to add it here.
              </HsText>
              <Pressable onPress={() => setActiveTab('EXPLORE')} style={styles.primaryBtn}>
                <HsText variant="label" color={colors.inkInverse}>
                  Explore stays
                </HsText>
              </Pressable>
            </View>
          ) : (
            <>
              {cities.length > 1 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {['ALL', ...cities].map((city) => {
                    const active = cityFilter === city;
                    return (
                      <Pressable
                        key={city}
                        onPress={() => setCityFilter(city)}
                        style={[styles.cityChip, active && styles.cityChipActive]}
                      >
                        <HsText variant="caption" color={active ? colors.inkInverse : colors.muted} style={{ fontWeight: '700' }}>
                          {city === 'ALL' ? 'All cities' : city}
                        </HsText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : null}

              <View style={{ flexDirection: twoCol ? 'row' : 'column', flexWrap: 'wrap', gap: 16 }}>
                {visibleStays.map((s) => (
                  <StayCard
                    key={s.id}
                    stay={s}
                    width={cardWidth}
                    wishlisted
                    onPress={() => pushRoute({ name: 'STAY_DETAIL', stayId: s.id })}
                    onToggleWishlist={() => toggleWishlist(s.id)}
                  />
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>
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
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.surface,
  },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  cityChip: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: radii.pill,
  },
});
