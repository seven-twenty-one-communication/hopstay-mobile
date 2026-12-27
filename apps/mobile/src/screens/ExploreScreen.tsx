import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  breakpoints,
  colors,
  maxWidths,
  radii,
  shadows,
  spacing,
} from '../theme/tokens';
import { CATEGORY_OPTIONS, CURATED_DESTINATIONS } from '../data/catalog';
import { formatShortDate } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { ExploreMode } from '../types/models';
import { HsText } from '../components/Primitives';
import { DestinationCard, GuideCard, StayCard, VehicleCard } from '../components/Cards';

const QUICK_AI_PROMPTS = [
  'Stay in Goa with a scooty',
  'Yellow-plate rides under ₹500',
  'Heritage haveli in Jaipur',
];

export function ExploreScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    allStays,
    allVehicles,
    allGuides,
    exploreMode,
    setExploreMode,
    selectedCategory,
    setSelectedCategory,
    searchFilter,
    setSearchModalOpen,
    setActiveTab,
    pushRoute,
    toggleWishlist,
    isWishlisted,
    sendAskQuery,
  } = useHopstay();

  const [aiPreview, setAiPreview] = useState<string | null>(null);

  const hasRail = width >= breakpoints.rail;
  const contentMaxWidth = Math.min(width - (hasRail ? 88 : 0), maxWidths.wide);
  const horizontalPad = spacing.lg;
  const innerWidth = Math.max(260, contentMaxWidth - horizontalPad * 2);
  const twoCol = width >= breakpoints.twoCol;
  const cardWidth = twoCol ? Math.floor((innerWidth - 16) / 2) : innerWidth;

  const filteredStays = useMemo(() => {
    const cityQ = searchFilter.city.trim().toLowerCase();
    return allStays.filter((s) => {
      if (cityQ && !s.cityName.toLowerCase().includes(cityQ)) return false;
      if (s.maxGuests < searchFilter.guests) return false;
      if (selectedCategory !== 'ALL' && !s.categories.includes(selectedCategory)) return false;
      return true;
    });
  }, [allStays, searchFilter.city, searchFilter.guests, selectedCategory]);

  const filteredVehicles = useMemo(() => {
    const cityQ = searchFilter.city.trim().toLowerCase();
    return allVehicles.filter((v) => {
      if (cityQ && !v.cityName.toLowerCase().includes(cityQ)) return false;
      if (exploreMode === 'SCOOTIES') return v.vehicleType === 'SCOOTER' || v.vehicleType === 'BIKE';
      if (exploreMode === 'CARS') return v.vehicleType === 'CAR';
      return true;
    });
  }, [allVehicles, exploreMode, searchFilter.city]);

  const spots = useMemo(() => allGuides.filter((g) => g.guideType === 'SPOT'), [allGuides]);
  const dining = useMemo(() => allGuides.filter((g) => g.guideType === 'DINING'), [allGuides]);
  const experiences = useMemo(() => allGuides.filter((g) => g.guideType === 'EXPERIENCE'), [allGuides]);

  const searchSummary = `${searchFilter.city || 'Where to?'} · ${formatShortDate(searchFilter.checkIn)}–${formatShortDate(searchFilter.checkOut)} · ${searchFilter.guests} guests`;

  const chunkPairs = <T,>(items: T[]): T[][] => {
    const out: T[][] = [];
    for (let i = 0; i < items.length; i += 2) out.push(items.slice(i, i + 2));
    return out;
  };

  const handleQuickPrompt = (prompt: string) => {
    const reply = sendAskQuery(prompt);
    setAiPreview(reply.text);
  };

  return (
    <View style={styles.root}>
      {/* Elevated white top bar */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 8) }]}>
        <View style={[styles.topBarInner, { maxWidth: maxWidths.wide }]}>
          <View style={styles.wordmarkRow}>
            <View style={styles.logoDot} />
            <HsText variant="heading" style={{ fontSize: 21 }}>
              Hopstay
            </HsText>
          </View>
          <Pressable
            onPress={() => setActiveTab('ASK_ME')}
            style={styles.askPill}
            testID="explore_ask_me_pill"
            accessibilityLabel="Open Ask Me assistant"
          >
            <Ionicons name="sparkles" size={14} color={colors.inkInverse} />
            <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 12 }}>
              Ask Me
            </HsText>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: hasRail ? 32 : 96 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.centeredColumn, { maxWidth: maxWidths.wide }]}>
          {/* Floating search pill */}
          <Pressable
            onPress={() => setSearchModalOpen(true)}
            style={[styles.searchPill, shadows.pill]}
            testID="explore_search_pill"
            accessibilityLabel="Search destination, dates, and guests"
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <HsText variant="label" numberOfLines={1}>
                {searchFilter.city || 'Where to?'}
              </HsText>
              <HsText variant="caption" color={colors.muted} numberOfLines={1}>
                {searchSummary}
              </HsText>
            </View>
            <View style={styles.searchCircle}>
              <Ionicons name="search" size={18} color={colors.inkInverse} />
            </View>
          </Pressable>

          {/* Compact Stays | Scooties | Cars mode switcher */}
          <View style={styles.modeRow}>
            {([
              { id: 'STAYS', label: 'Stays', icon: 'home-outline' },
              { id: 'SCOOTIES', label: 'Scooties', icon: 'bicycle-outline' },
              { id: 'CARS', label: 'Cars', icon: 'car-outline' },
            ] as Array<{ id: ExploreMode; label: string; icon: string }>).map((m) => {
              const active = exploreMode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setExploreMode(m.id)}
                  style={[styles.modeChip, active && styles.modeChipActive]}
                  testID={`mode_${m.id.toLowerCase()}`}
                >
                  <Ionicons
                    name={m.icon as 'home-outline'}
                    size={16}
                    color={active ? colors.inkInverse : colors.muted}
                  />
                  <HsText
                    variant="label"
                    color={active ? colors.inkInverse : colors.ink}
                    numberOfLines={1}
                    style={{ fontSize: 13 }}
                  >
                    {m.label}
                  </HsText>
                </Pressable>
              );
            })}
          </View>

          {/* Horizontal Category Icon Rail */}
          {exploreMode === 'STAYS' ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRail}
            >
              {CATEGORY_OPTIONS.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setSelectedCategory(cat.id)}
                    style={[styles.categoryItem, active && styles.categoryItemActive]}
                    testID={`cat_${cat.id.toLowerCase()}`}
                  >
                    <Ionicons
                      name={cat.icon as 'apps-outline'}
                      size={20}
                      color={active ? colors.ink : colors.muted}
                    />
                    <HsText
                      variant="caption"
                      color={active ? colors.ink : colors.muted}
                      numberOfLines={1}
                      style={active ? { fontWeight: '700' } : undefined}
                    >
                      {cat.label}
                    </HsText>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {/* Dedicated Scooties / Cars Panel */}
          {exploreMode !== 'STAYS' ? (
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeader}>
                <View style={{ flex: 1 }}>
                  <HsText variant="heading">
                    {exploreMode === 'SCOOTIES' ? 'Scooties & bikes' : 'Self-drive cars'}
                  </HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Host on-site rides in green · Yellow-plate local vendors in yellow
                  </HsText>
                </View>
                <Pressable
                  onPress={() =>
                    pushRoute({
                      name: 'RIDE_BOOKING',
                      initialFilter: exploreMode === 'SCOOTIES' ? 'TWO_WHEELER' : 'CAR',
                    })
                  }
                >
                  <HsText variant="label" color={colors.primary}>
                    Book ride
                  </HsText>
                </Pressable>
              </View>

              {filteredVehicles.length === 0 ? (
                <View style={styles.emptyBox}>
                  <HsText variant="subheading">No rides match this filter</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Try clearing the city filter to see all Indian hubs.
                  </HsText>
                </View>
              ) : twoCol ? (
                <View style={{ gap: 20 }}>
                  {chunkPairs(filteredVehicles).map((pair, idx) => (
                    <View key={`vrow_${idx}`} style={styles.gridRow}>
                      {pair.map((v) => (
                        <VehicleCard
                          key={v.id}
                          vehicle={v}
                          width={cardWidth}
                          onPress={() =>
                            pushRoute({
                              name: 'RIDE_BOOKING',
                              preselectedVehicleId: v.id,
                              initialFilter: v.vehicleType === 'CAR' ? 'CAR' : 'TWO_WHEELER',
                            })
                          }
                        />
                      ))}
                      {pair.length === 1 ? <View style={{ width: cardWidth }} /> : null}
                    </View>
                  ))}
                </View>
              ) : (
                <View style={{ gap: 20 }}>
                  {filteredVehicles.map((v) => (
                    <VehicleCard
                      key={v.id}
                      vehicle={v}
                      onPress={() =>
                        pushRoute({
                          name: 'RIDE_BOOKING',
                          preselectedVehicleId: v.id,
                          initialFilter: v.vehicleType === 'CAR' ? 'CAR' : 'TWO_WHEELER',
                        })
                      }
                    />
                  ))}
                </View>
              )}
            </View>
          ) : (
            <>
              {/* Curated Stays Grid */}
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <HsText variant="heading">Curated stays</HsText>
                  <HsText variant="mono" color={colors.muted}>
                    {`${filteredStays.length} stays`}
                  </HsText>
                </View>

                {filteredStays.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <HsText variant="subheading">No stays match these filters</HsText>
                    <HsText variant="caption" color={colors.muted}>
                      Adjust category, guest count, or destination to explore live homes.
                    </HsText>
                    <Pressable
                      onPress={() => {
                        setSelectedCategory('ALL');
                        setSearchModalOpen(true);
                      }}
                      style={styles.resetChip}
                    >
                      <HsText variant="label" color={colors.primary}>
                        Adjust search
                      </HsText>
                    </Pressable>
                  </View>
                ) : twoCol ? (
                  <View style={{ gap: 24 }}>
                    {chunkPairs(filteredStays).map((pair, idx) => (
                      <View key={`srow_${idx}`} style={styles.gridRow}>
                        {pair.map((stay) => (
                          <StayCard
                            key={stay.id}
                            stay={stay}
                            width={cardWidth}
                            wishlisted={isWishlisted(stay.id)}
                            onPress={() => pushRoute({ name: 'STAY_DETAIL', stayId: stay.id })}
                            onToggleWishlist={() => toggleWishlist(stay.id)}
                            testID={`stay_card_${stay.id}`}
                          />
                        ))}
                        {pair.length === 1 ? <View style={{ width: cardWidth }} /> : null}
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={{ gap: 24 }}>
                    {filteredStays.map((stay) => (
                      <StayCard
                        key={stay.id}
                        stay={stay}
                        width={cardWidth}
                        wishlisted={isWishlisted(stay.id)}
                        onPress={() => pushRoute({ name: 'STAY_DETAIL', stayId: stay.id })}
                        onToggleWishlist={() => toggleWishlist(stay.id)}
                        testID={`stay_card_${stay.id}`}
                      />
                    ))}
                  </View>
                )}
              </View>

              {/* Explore Destinations Vertical Scrim Rail */}
              <View style={styles.sectionBlock}>
                <HsText variant="heading" style={{ marginBottom: 12 }}>
                  Explore destinations
                </HsText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12 }}
                >
                  {CURATED_DESTINATIONS.map((dest) => (
                    <DestinationCard
                      key={dest.id}
                      destination={dest}
                      onPress={() => pushRoute({ name: 'DESTINATION', cityName: dest.cityName })}
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Ask Hopstay AI Calm Teal Banner */}
              <View style={styles.aiBanner}>
                <View style={styles.aiTopRow}>
                  <View style={styles.aiIconBadge}>
                    <Ionicons name="sparkles" size={18} color={colors.inkInverse} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <HsText variant="subheading" color={colors.inkInverse}>
                      Ask Hopstay AI
                    </HsText>
                    <HsText variant="caption" color="rgba(255,255,255,0.84)">
                      Grounded strictly in live stays, yellow-plate rides & guides.
                    </HsText>
                  </View>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, marginTop: 12 }}
                >
                  {QUICK_AI_PROMPTS.map((p) => (
                    <Pressable
                      key={p}
                      onPress={() => handleQuickPrompt(p)}
                      style={styles.aiPromptChip}
                    >
                      <HsText variant="caption" color={colors.inkInverse} numberOfLines={1}>
                        {p}
                      </HsText>
                    </Pressable>
                  ))}
                </ScrollView>

                {aiPreview ? (
                  <Pressable
                    onPress={() => setActiveTab('ASK_ME')}
                    style={styles.aiPreviewBox}
                  >
                    <HsText variant="caption" color={colors.inkInverse} style={{ flex: 1 }}>
                      {aiPreview}
                    </HsText>
                    <HsText variant="label" color={colors.inkInverse} style={{ textDecorationLine: 'underline' }}>
                      Open chat
                    </HsText>
                  </Pressable>
                ) : null}
              </View>

              {/* Must Visit */}
              <View style={styles.sectionBlock}>
                <HsText variant="heading" style={{ marginBottom: 12 }}>
                  Must visit
                </HsText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                  {spots.map((g) => (
                    <GuideCard
                      key={g.id}
                      guide={g}
                      onPress={() => pushRoute({ name: 'DESTINATION', cityName: g.cityName })}
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Must Try Dining */}
              <View style={styles.sectionBlock}>
                <HsText variant="heading" style={{ marginBottom: 12 }}>
                  Must try dining
                </HsText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                  {dining.map((g) => (
                    <GuideCard
                      key={g.id}
                      guide={g}
                      onPress={() => pushRoute({ name: 'DESTINATION', cityName: g.cityName })}
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Curated Experiences */}
              <View style={styles.sectionBlock}>
                <HsText variant="heading" style={{ marginBottom: 12 }}>
                  Curated experiences
                </HsText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                  {experiences.map((g) => (
                    <GuideCard
                      key={g.id}
                      guide={g}
                      onPress={() => pushRoute({ name: 'DESTINATION', cityName: g.cityName })}
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Nearby Rides */}
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <HsText variant="heading">Nearby rides</HsText>
                  <Pressable onPress={() => pushRoute({ name: 'RIDE_BOOKING', initialFilter: 'ALL' })}>
                    <HsText variant="label" color={colors.primary}>
                      View all
                    </HsText>
                  </Pressable>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                  {allVehicles.slice(0, 6).map((v) => (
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
            </>
          )}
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
  topBar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingHorizontal: spacing.lg,
    paddingBottom: 10,
    alignItems: 'center',
  },
  topBarInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  askPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.ai,
    paddingHorizontal: 14,
    minHeight: 38,
    borderRadius: radii.pill,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  centeredColumn: {
    width: '100%',
    paddingHorizontal: spacing.lg,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingLeft: 18,
    paddingRight: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    minHeight: 56,
  },
  searchCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.md,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
  },
  modeChipActive: {
    backgroundColor: colors.ink,
  },
  categoryRail: {
    gap: 18,
    paddingTop: spacing.md,
    paddingBottom: 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  categoryItem: {
    alignItems: 'center',
    gap: 4,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    minWidth: 56,
  },
  categoryItemActive: {
    borderBottomColor: colors.ink,
  },
  sectionBlock: {
    marginTop: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  emptyBox: {
    backgroundColor: colors.surfaceLow,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  resetChip: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  aiBanner: {
    marginTop: spacing.xxl,
    backgroundColor: colors.ai,
    borderRadius: radii.xl,
    padding: spacing.lg,
  },
  aiTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiPromptChip: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  aiPreviewBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: 'rgba(0,0,0,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
