import React, { useState } from 'react';
import {
  Image,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextProps,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii, shadows, spacing } from '../theme/tokens';
import { BookingStatus, EnquiryStatus, ImageRef, ListingStatus } from '../types/models';
import { BundledImageKey, resolveImageSource } from '../data/assets';

interface HsTextProps extends TextProps {
  variant?: 'display' | 'heading' | 'subheading' | 'body' | 'label' | 'mono' | 'monoBold' | 'caption';
  color?: string;
}

export function HsText({ variant = 'body', color = colors.ink, style, ...rest }: HsTextProps) {
  const variantStyle = textVariants[variant];
  return <Text {...rest} style={[variantStyle, { color }, style]} />;
}

const textVariants = StyleSheet.create({
  display: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 33, letterSpacing: -0.5 },
  heading: { fontFamily: fonts.heading, fontSize: 20, lineHeight: 25, letterSpacing: -0.35 },
  subheading: { fontFamily: fonts.headingSemi, fontSize: 16, lineHeight: 21, letterSpacing: -0.2 },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
  mono: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
  monoBold: { fontFamily: fonts.monoBold, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
});

export function YellowPlateBadge({ plate, compact = false }: { plate: string; compact?: boolean }) {
  return (
    <View style={[styles.plateBadge, compact && styles.plateBadgeCompact]}>
      <HsText
        variant="monoBold"
        color={colors.plateInk}
        numberOfLines={1}
        style={{ fontSize: compact ? 10 : 11, letterSpacing: 0.4 }}
      >
        {plate}
      </HsText>
    </View>
  );
}

export function StatusPill({ status }: { status: BookingStatus | EnquiryStatus | ListingStatus }) {
  let bg: string = colors.warningBg;
  let fg: string = colors.warningInk;
  let label = status.replace('_', ' ');

  if (status === 'CONFIRMED' || status === 'COMPLETED' || status === 'LIVE') {
    bg = colors.secondarySoft;
    fg = colors.secondarySoftInk;
  } else if (status === 'CANCELLED') {
    bg = colors.errorSoft;
    fg = colors.error;
  } else if (status === 'PAUSED') {
    bg = colors.surfaceLow;
    fg = colors.muted;
  } else if (status === 'PENDING_REVIEW') {
    label = 'IN REVIEW';
  }

  return (
    <View style={[styles.statusPill, { backgroundColor: bg }]}>
      <HsText variant="monoBold" color={fg} numberOfLines={1} style={{ fontSize: 10, letterSpacing: 0.3 }}>
        {label}
      </HsText>
    </View>
  );
}

interface PhotoCarouselProps {
  photos: ImageRef[];
  fallbackKey?: BundledImageKey;
  aspectRatio?: number;
  width: number;
  badgeLabel?: string;
  badgeTone?: 'dark' | 'green' | 'yellow';
  wishlisted?: boolean;
  onToggleWishlist?: () => void;
  onPressPhoto?: (index: number) => void;
  borderRadius?: number;
  testID?: string;
}

export function PhotoCarousel({
  photos,
  fallbackKey = 'goa',
  aspectRatio = 4 / 3,
  width,
  badgeLabel,
  badgeTone = 'dark',
  wishlisted,
  onToggleWishlist,
  onPressPhoto,
  borderRadius = radii.lg,
  testID,
}: PhotoCarouselProps) {
  const [index, setIndex] = useState(0);
  const safePhotos = photos.length > 0 ? photos : [fallbackKey];
  const height = Math.round(width / aspectRatio);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const nextIdx = Math.round(x / Math.max(1, width));
    if (nextIdx !== index) setIndex(nextIdx);
  };

  const badgeBg =
    badgeTone === 'green'
      ? colors.secondary
      : badgeTone === 'yellow'
        ? colors.plateYellow
        : colors.glassDark;
  const badgeFg = badgeTone === 'yellow' ? colors.plateInk : colors.inkInverse;

  return (
    <View style={{ width, height, borderRadius, overflow: 'hidden', backgroundColor: colors.surfaceLow }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        nestedScrollEnabled
      >
        {safePhotos.map((photo, idx) => (
          <Pressable
            key={`slide_${idx}`}
            onPress={() => onPressPhoto?.(idx)}
            style={{ width, height }}
            testID={testID ? `${testID}_photo_${idx}` : undefined}
          >
            <Image
              source={resolveImageSource(photo, fallbackKey)}
              style={{ width, height }}
              resizeMode="cover"
            />
          </Pressable>
        ))}
      </ScrollView>

      {badgeLabel ? (
        <View style={[styles.singleBadge, { backgroundColor: badgeBg }]} pointerEvents="none">
          <HsText variant="label" color={badgeFg} numberOfLines={1} style={{ fontSize: 11 }}>
            {badgeLabel}
          </HsText>
        </View>
      ) : null}

      {onToggleWishlist ? (
        <Pressable
          onPress={onToggleWishlist}
          accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          accessibilityRole="button"
          hitSlop={8}
          style={styles.heartBtn}
          testID={testID ? `${testID}_heart` : undefined}
        >
          <Ionicons
            name={wishlisted ? 'heart' : 'heart-outline'}
            size={19}
            color={wishlisted ? colors.primary : colors.inkInverse}
          />
        </Pressable>
      ) : null}

      {safePhotos.length > 1 ? (
        <View style={styles.dotsRow} pointerEvents="none">
          {safePhotos.slice(0, 6).map((_, idx) => (
            <View
              key={`dot_${idx}`}
              style={[
                styles.dot,
                idx === index ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function PhotoLightbox({
  visible,
  photos,
  initialIndex,
  title,
  onClose,
}: {
  visible: boolean;
  photos: ImageRef[];
  initialIndex: number;
  title?: string;
  onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [idx, setIdx] = useState(initialIndex);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="fade" transparent={false} onRequestClose={onClose}>
      <View style={[styles.lightboxRoot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.lightboxHeader}>
          <HsText variant="subheading" color={colors.inkInverse} numberOfLines={1} style={{ flex: 1 }}>
            {title || 'Full-resolution preview'}
          </HsText>
          <HsText variant="mono" color="rgba(255,255,255,0.75)" style={{ marginRight: 12 }}>
            {`${idx + 1}/${Math.max(1, photos.length)}`}
          </HsText>
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close full-screen photo"
            style={styles.lightboxClose}
            hitSlop={8}
          >
            <Ionicons name="close" size={24} color={colors.inkInverse} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          pagingEnabled
          contentOffset={{ x: initialIndex * width, y: 0 }}
          onMomentumScrollEnd={(e) => {
            setIdx(Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width)));
          }}
          showsHorizontalScrollIndicator={false}
        >
          {photos.map((photo, i) => (
            <ScrollView
              key={`lb_${i}`}
              style={{ width, height: height - insets.top - insets.bottom - 72 }}
              contentContainerStyle={styles.lightboxZoomWrap}
              maximumZoomScale={4}
              minimumZoomScale={1}
              centerContent
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
            >
              <Image
                source={resolveImageSource(photo)}
                style={{ width, height: height - insets.top - insets.bottom - 90 }}
                resizeMode="contain"
              />
            </ScrollView>
          ))}
        </ScrollView>
        {Platform.OS === 'android' ? (
          <HsText variant="caption" color="rgba(255,255,255,0.6)" style={{ textAlign: 'center', paddingBottom: 8 }}>
            Full original resolution · Swipe to browse photos
          </HsText>
        ) : (
          <HsText variant="caption" color="rgba(255,255,255,0.6)" style={{ textAlign: 'center', paddingBottom: 8 }}>
            Pinch to zoom · Full original resolution
          </HsText>
        )}
      </View>
    </Modal>
  );
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable style={[styles.confirmCard, shadows.pill]} onPress={() => {}}>
          <HsText variant="heading" style={{ marginBottom: 8 }}>
            {title}
          </HsText>
          <HsText variant="body" color={colors.muted} style={{ marginBottom: 20 }}>
            {message}
          </HsText>
          <View style={styles.confirmActions}>
            <Pressable
              onPress={onCancel}
              style={styles.cancelBtn}
              android_ripple={{ color: colors.surfaceLow }}
            >
              <HsText variant="label" color={colors.ink}>
                Cancel
              </HsText>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              style={[
                styles.confirmBtn,
                { backgroundColor: destructive ? colors.error : colors.primary },
              ]}
              android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            >
              <HsText variant="label" color={colors.inkInverse}>
                {confirmLabel}
              </HsText>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  plateBadge: {
    backgroundColor: colors.plateYellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(27,28,26,0.25)',
    alignSelf: 'flex-start',
  },
  plateBadgeCompact: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  singleBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    maxWidth: '68%',
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(27,28,26,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    borderRadius: 4,
  },
  dotActive: {
    width: 14,
    height: 6,
    backgroundColor: '#FFFFFF',
  },
  dotInactive: {
    width: 6,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.58)',
  },
  lightboxRoot: {
    flex: 1,
    backgroundColor: '#0E0F0E',
  },
  lightboxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  lightboxClose: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxZoomWrap: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,28,26,0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
