import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, radii, spacing } from '../theme/tokens';
import { useHopstay } from '../state/HopstayContext';
import { TravellerTab } from '../types/models';
import { HsText, PhotoLightbox } from '../components/Primitives';
import { SearchFilterModal } from '../components/SearchFilterModal';
import { WelcomeAuthScreen } from '../screens/WelcomeAuthScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { DestinationScreen } from '../screens/DestinationScreen';
import { StayDetailScreen } from '../screens/StayDetailScreen';
import { RideBookingScreen } from '../screens/RideBookingScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { AskMeScreen } from '../screens/AskMeScreen';
import { WishlistScreen } from '../screens/WishlistScreen';
import { TripsScreen } from '../screens/TripsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MessagesScreen } from '../screens/MessagesScreen';
import { PartnerModeScreen } from '../screens/partner/PartnerModeScreen';

// Airbnb-style 5-tab bar (Ask Me stays directly accessible from Explore & Trips headers)
const TRAVELLER_TABS: Array<{
  id: TravellerTab;
  label: string;
  icon: string;
  activeIcon: string;
}> = [
  { id: 'EXPLORE', label: 'Explore', icon: 'compass-outline', activeIcon: 'compass' },
  { id: 'WISHLIST', label: 'Wishlist', icon: 'heart-outline', activeIcon: 'heart' },
  { id: 'TRIPS', label: 'Trips', icon: 'briefcase-outline', activeIcon: 'briefcase' },
  { id: 'MESSAGES', label: 'Messages', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
  { id: 'PROFILE', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

export function AppNavigator() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const {
    data,
    hydrated,
    profile,
    isPartnerMode,
    activeTab,
    setActiveTab,
    currentRoute,
    goBack,
    searchModalOpen,
    setSearchModalOpen,
    searchFilter,
    setSearchFilter,
    authPromptVisible,
    closeAuthPrompt,
    lightbox,
    closeLightbox,
    toastMessage,
  } = useHopstay();

  // Android hardware BackHandler across sub-screens, modals & Partner Mode
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      return goBack();
    });
    return () => sub.remove();
  }, [goBack]);

  if (!hydrated) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={colors.primary} />
        <HsText variant="heading" style={{ marginTop: 12 }}>
          Hopstay
        </HsText>
      </View>
    );
  }

  if (!profile) {
    return <WelcomeAuthScreen />;
  }

  const useSideRail = width >= breakpoints.rail;
  const showTravellerNav = !isPartnerMode && currentRoute.name === 'TABS';
  const messageCount = new Set(data.messages.map((m) => m.threadId)).size;

  const renderMainContent = () => {
    if (isPartnerMode) return <PartnerModeScreen />;

    switch (currentRoute.name) {
      case 'DESTINATION':
        return <DestinationScreen cityName={currentRoute.cityName} />;
      case 'STAY_DETAIL':
        return <StayDetailScreen stayId={currentRoute.stayId} />;
      case 'RIDE_BOOKING':
        return (
          <RideBookingScreen
            stayId={currentRoute.stayId}
            preselectedVehicleId={currentRoute.preselectedVehicleId}
            initialFilter={currentRoute.initialFilter}
          />
        );
      case 'CHECKOUT':
        return <CheckoutScreen stayId={currentRoute.stayId} />;
      case 'MESSAGES':
        return <MessagesScreen />;
      case 'TABS':
      default:
        if (activeTab === 'ASK_ME') return <AskMeScreen />;
        if (activeTab === 'WISHLIST') return <WishlistScreen />;
        if (activeTab === 'TRIPS') return <TripsScreen />;
        if (activeTab === 'MESSAGES') return <MessagesScreen asTab />;
        if (activeTab === 'PROFILE') return <ProfileScreen />;
        return <ExploreScreen />;
    }
  };

  return (
    <View style={[styles.shell, useSideRail && showTravellerNav && styles.shellRow]}>
      {/* Adaptive Side NavigationRail (>= 600dp tablets/iPads/foldables) */}
      {showTravellerNav && useSideRail ? (
        <View
          style={[
            styles.sideRail,
            { paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <View style={styles.railDot} />
          {TRAVELLER_TABS.map((t) => {
            const active = activeTab === t.id;
            const tint = active ? (t.id === 'ASK_ME' ? colors.ai : colors.primary) : colors.muted;
            return (
              <Pressable
                key={t.id}
                onPress={() => setActiveTab(t.id)}
                style={[styles.railItem, active && styles.railItemActive]}
                testID={`nav_${t.id.toLowerCase()}`}
              >
                <View style={{ position: 'relative' }}>
                  <Ionicons name={(active ? t.activeIcon : t.icon) as 'compass'} size={22} color={tint} />
                  {t.id === 'MESSAGES' && messageCount > 0 ? (
                    <View style={styles.tabBadge}>
                      <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 9 }}>
                        {`${messageCount}`}
                      </HsText>
                    </View>
                  ) : null}
                </View>
                <HsText variant="caption" color={tint} numberOfLines={1} style={{ fontSize: 11 }}>
                  {t.label}
                </HsText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={{ flex: 1 }}>{renderMainContent()}</View>

      {/* Fixed 5-Tab Bottom Bar (< 600dp phones) */}
      {showTravellerNav && !useSideRail ? (
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          {TRAVELLER_TABS.map((t) => {
            const active = activeTab === t.id;
            const tint = active ? colors.primary : colors.muted;
            return (
              <Pressable
                key={t.id}
                onPress={() => setActiveTab(t.id)}
                style={styles.bottomTab}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                testID={`nav_${t.id.toLowerCase()}`}
              >
                <View style={{ position: 'relative' }}>
                  <Ionicons name={(active ? t.activeIcon : t.icon) as 'compass'} size={22} color={tint} />
                  {t.id === 'MESSAGES' && messageCount > 0 ? (
                    <View style={styles.tabBadge}>
                      <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 9 }}>
                        {`${messageCount}`}
                      </HsText>
                    </View>
                  ) : null}
                </View>
                <HsText
                  variant="caption"
                  color={tint}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={{ fontSize: 11, fontWeight: active ? '700' : '500' }}
                >
                  {t.label}
                </HsText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Global Overlays */}
      <SearchFilterModal
        visible={searchModalOpen}
        initialFilter={searchFilter}
        onApply={setSearchFilter}
        onClose={() => setSearchModalOpen(false)}
      />

      <PhotoLightbox
        visible={lightbox.visible}
        photos={lightbox.photos}
        initialIndex={lightbox.initialIndex}
        title={lightbox.title}
        onClose={closeLightbox}
      />

      <Modal visible={authPromptVisible} animationType="slide" onRequestClose={closeAuthPrompt}>
        <WelcomeAuthScreen asModal onClose={closeAuthPrompt} />
      </Modal>

      {toastMessage ? (
        <View
          pointerEvents="none"
          style={[styles.toastWrap, { bottom: showTravellerNav && !useSideRail ? 76 + insets.bottom : 24 + insets.bottom }]}
        >
          <View style={styles.toast}>
            <HsText variant="label" color={colors.inkInverse} numberOfLines={2}>
              {toastMessage}
            </HsText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shell: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  shellRow: {
    flexDirection: 'row',
  },
  sideRail: {
    width: 84,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.borderSubtle,
    alignItems: 'center',
    gap: 14,
  },
  railDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    marginBottom: 8,
  },
  railItem: {
    width: 68,
    paddingVertical: 10,
    borderRadius: radii.md,
    alignItems: 'center',
    gap: 3,
  },
  railItemActive: {
    backgroundColor: colors.surfaceLow,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 8,
  },
  bottomTab: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 2,
  },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toastWrap: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
  },
  toast: {
    backgroundColor: colors.ink,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radii.pill,
  },
});
