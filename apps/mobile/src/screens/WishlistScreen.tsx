import React from 'react';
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

  const savedStays = allStays.filter((s) => data.wishlistIds.includes(s.id));
  const contentWidth = Math.min(width - (hasRail ? 88 : 0), maxWidths.narrow);
  const innerWidth = Math.max(260, contentWidth - spacing.lg * 2);
  const twoCol = width >= breakpoints.twoCol;
  const cardWidth = twoCol ? Math.floor((innerWidth - 16) / 2) : innerWidth;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          <HsText variant="display" style={{ fontSize: 26 }}>
            Wishlist
          </HsText>
          <HsText variant="mono" color={colors.muted}>
            {`${savedStays.length} saved`}
          </HsText>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: hasRail ? 32 : 96 },
        ]}
      >
        <View style={{ width: '100%', maxWidth: maxWidths.narrow }}>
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
            <View style={{ flexDirection: twoCol ? 'row' : 'column', flexWrap: 'wrap', gap: 16 }}>
              {savedStays.map((s) => (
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
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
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
