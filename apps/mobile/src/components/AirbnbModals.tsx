import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii, spacing } from '../theme/tokens';
import { PersistedAppData } from '../types/models';
import { formatPaiseInr, formatShortDate } from '../data/money';
import { HsText } from './Primitives';

export type SortOption = 'RECOMMENDED' | 'PRICE_ASC' | 'PRICE_DESC' | 'RATING_DESC';
export type PriceBucket = 'ANY' | 'UNDER_5K' | 'MID_5K_10K' | 'OVER_10K';

export interface ExploreFilterState {
  sortBy: SortOption;
  priceBucket: PriceBucket;
  minBedrooms: number;
  withHostRideOnly: boolean;
  amenities: string[];
  showTotalWithGst: boolean;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilterState = {
  sortBy: 'RECOMMENDED',
  priceBucket: 'ANY',
  minBedrooms: 0,
  withHostRideOnly: false,
  amenities: [],
  showTotalWithGst: false,
};

export function countActiveFilters(f: ExploreFilterState): number {
  let c = 0;
  if (f.sortBy !== 'RECOMMENDED') c += 1;
  if (f.priceBucket !== 'ANY') c += 1;
  if (f.minBedrooms > 0) c += 1;
  if (f.withHostRideOnly) c += 1;
  if (f.amenities.length > 0) c += f.amenities.length;
  return c;
}

function SheetShell({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.grabber} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading" style={{ fontSize: 18 }}>
                {title}
              </HsText>
              {subtitle ? (
                <HsText variant="caption" color={colors.muted}>
                  {subtitle}
                </HsText>
              ) : null}
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} accessibilityLabel={`Close ${title}`}>
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.body}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ==================== 1. EXPLORE FILTERS & SORT ==================== */
export function ExploreFiltersModal({
  visible,
  value,
  availableAmenities,
  resultCount,
  onApply,
  onClose,
}: {
  visible: boolean;
  value: ExploreFilterState;
  availableAmenities: string[];
  resultCount: number;
  onApply: (next: ExploreFilterState) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ExploreFilterState>(value);

  React.useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  const toggleAmenity = (amenity: string) => {
    setDraft((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  return (
    <SheetShell
      visible={visible}
      title="Filters & sort"
      subtitle="Fine-tune your Indian stay search"
      onClose={onClose}
    >
      <View style={styles.toggleCard}>
        <View style={{ flex: 1 }}>
          <HsText variant="label">Display total incl. GST</HsText>
          <HsText variant="caption" color={colors.muted}>
            Shows nightly rate with 12% / 18% GST included
          </HsText>
        </View>
        <Switch
          value={draft.showTotalWithGst}
          onValueChange={(v) => setDraft((p) => ({ ...p, showTotalWithGst: v }))}
          trackColor={{ false: colors.border, true: colors.secondary }}
        />
      </View>

      <HsText variant="subheading">Sort by</HsText>
      <View style={styles.gridTwo}>
        {([
          ['RECOMMENDED', 'Recommended'],
          ['PRICE_ASC', 'Price: Low → High'],
          ['PRICE_DESC', 'Price: High → Low'],
          ['RATING_DESC', 'Top rated'],
        ] as Array<[SortOption, string]>).map(([key, label]) => {
          const active = draft.sortBy === key;
          return (
            <Pressable
              key={key}
              onPress={() => setDraft((p) => ({ ...p, sortBy: key }))}
              style={[styles.choiceBtn, active && styles.choiceBtnActive]}
            >
              <HsText variant="caption" color={active ? colors.inkInverse : colors.ink} style={{ fontWeight: '700' }}>
                {label}
              </HsText>
            </Pressable>
          );
        })}
      </View>

      <HsText variant="subheading">Price per night</HsText>
      <View style={styles.chipWrap}>
        {([
          ['ANY', 'Any price'],
          ['UNDER_5K', 'Under ₹5,000'],
          ['MID_5K_10K', '₹5,000 – ₹10,000'],
          ['OVER_10K', '₹10,000+'],
        ] as Array<[PriceBucket, string]>).map(([key, label]) => {
          const active = draft.priceBucket === key;
          return (
            <Pressable
              key={key}
              onPress={() => setDraft((p) => ({ ...p, priceBucket: key }))}
              style={[styles.pillChip, active && styles.choiceBtnActive]}
            >
              <HsText variant="caption" color={active ? colors.inkInverse : colors.muted} style={{ fontWeight: '700' }}>
                {label}
              </HsText>
            </Pressable>
          );
        })}
      </View>

      <HsText variant="subheading">Bedrooms</HsText>
      <View style={styles.chipWrap}>
        {[0, 1, 2, 3, 4].map((count) => {
          const active = draft.minBedrooms === count;
          return (
            <Pressable
              key={count}
              onPress={() => setDraft((p) => ({ ...p, minBedrooms: count }))}
              style={[styles.pillChip, active && styles.choiceBtnActive]}
            >
              <HsText variant="monoBold" color={active ? colors.inkInverse : colors.muted} style={{ fontSize: 12 }}>
                {count === 0 ? 'Any' : `${count}+`}
              </HsText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.toggleCard}>
        <View style={{ flex: 1 }}>
          <HsText variant="label">Host ride at property only</HsText>
          <HsText variant="caption" color={colors.muted}>
            Filter stays with an attached scooty, bike, or car
          </HsText>
        </View>
        <Switch
          value={draft.withHostRideOnly}
          onValueChange={(v) => setDraft((p) => ({ ...p, withHostRideOnly: v }))}
          trackColor={{ false: colors.border, true: colors.secondary }}
        />
      </View>

      {availableAmenities.length > 0 ? (
        <>
          <HsText variant="subheading">Amenities</HsText>
          <View style={styles.chipWrap}>
            {availableAmenities.slice(0, 12).map((a) => {
              const active = draft.amenities.includes(a);
              return (
                <Pressable
                  key={a}
                  onPress={() => toggleAmenity(a)}
                  style={[styles.pillChip, active && styles.choiceBtnActive]}
                >
                  <HsText variant="caption" color={active ? colors.inkInverse : colors.muted} style={{ fontWeight: '600' }}>
                    {a}
                  </HsText>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}

      <View style={styles.footerRow}>
        <Pressable onPress={() => setDraft(DEFAULT_EXPLORE_FILTERS)} style={{ paddingHorizontal: 8 }}>
          <HsText variant="caption" color={colors.muted} style={{ textDecorationLine: 'underline', fontWeight: '700' }}>
            Clear all
          </HsText>
        </Pressable>
        <Pressable
          onPress={() => {
            onApply(draft);
            onClose();
          }}
          style={styles.primaryBtn}
        >
          <HsText variant="label" color={colors.inkInverse}>
            {`Apply filters (${resultCount} stays)`}
          </HsText>
        </Pressable>
      </View>
    </SheetShell>
  );
}

/* ==================== 2. NOTIFICATIONS ==================== */
export function NotificationsModal({
  visible,
  data,
  onOpenMessages,
  onOpenTrips,
  onOpenProfile,
  onClose,
}: {
  visible: boolean;
  data: PersistedAppData;
  onOpenMessages: () => void;
  onOpenTrips: () => void;
  onOpenProfile: () => void;
  onClose: () => void;
}) {
  const kycOk = data.profile?.kycStatus === 'VERIFIED_MASKED';
  const latestMsg = data.messages[data.messages.length - 1];
  const latestStay = data.bookings[0];
  const latestRide = data.vehicleEnquiries[0];

  const items: Array<{
    id: string;
    icon: 'chatbubble' | 'shield-checkmark' | 'pricetag' | 'briefcase';
    bg: string;
    fg: string;
    title: string;
    body: string;
    actionLabel: string;
    onAction: () => void;
  }> = [];

  if (latestMsg) {
    items.push({
      id: `msg_${latestMsg.id}`,
      icon: 'chatbubble',
      bg: colors.primarySoft,
      fg: colors.primary,
      title: `Message on ${latestMsg.subjectTitle}`,
      body: `${latestMsg.sender === 'PARTNER' ? 'Host reply: ' : 'You sent: '}${latestMsg.text}`,
      actionLabel: 'Open Messages',
      onAction: () => {
        onClose();
        onOpenMessages();
      },
    });
  }

  if (latestStay) {
    items.push({
      id: `stay_${latestStay.id}`,
      icon: 'briefcase',
      bg: colors.ink,
      fg: colors.inkInverse,
      title: `${latestStay.bookingRef} · ${latestStay.status}`,
      body: `${latestStay.stayTitle} (${formatShortDate(latestStay.checkIn)} → ${formatShortDate(latestStay.checkOut)})`,
      actionLabel: 'View pass',
      onAction: () => {
        onClose();
        onOpenTrips();
      },
    });
  }

  if (latestRide) {
    items.push({
      id: `ride_${latestRide.id}`,
      icon: 'briefcase',
      bg: colors.ink,
      fg: colors.inkInverse,
      title: `Ride OTP ${latestRide.handoverOtp} · ${latestRide.vehicleTitle}`,
      body: `Total ${formatPaiseInr(latestRide.totalAmountPaise)} · show OTP at pickup`,
      actionLabel: 'View ride',
      onAction: () => {
        onClose();
        onOpenTrips();
      },
    });
  }

  if (data.profile && !data.profile.isGuest && !kycOk) {
    items.push({
      id: 'kyc_reminder',
      icon: 'shield-checkmark',
      bg: colors.secondarySoft,
      fg: colors.secondarySoftInk,
      title: 'Complete DigiLocker KYC & DL',
      body: 'Verify once (masked only) for instant stay & yellow-plate ride checkout.',
      actionLabel: 'Verify now',
      onAction: () => {
        onClose();
        onOpenProfile();
      },
    });
  }

  items.push({
    id: 'promo_welcome',
    icon: 'pricetag',
    bg: colors.plateYellow,
    fg: colors.plateInk,
    title: 'Save with HOPSTAY10 & RIDE200',
    body: 'Use HOPSTAY10 for 10% off stays (up to ₹1,500) or RIDE200 for ₹200 off rides.',
    actionLabel: 'Got it',
    onAction: onClose,
  });

  return (
    <SheetShell visible={visible} title="Notifications" subtitle="Trips, messages & offers" onClose={onClose}>
      {items.map((item) => (
        <View key={item.id} style={styles.notifCard}>
          <View style={[styles.notifIcon, { backgroundColor: item.bg }]}>
            <Ionicons name={item.icon} size={17} color={item.fg} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <HsText variant="label">{item.title}</HsText>
            <HsText variant="caption" color={colors.muted}>
              {item.body}
            </HsText>
            <Pressable onPress={item.onAction} hitSlop={6} style={{ marginTop: 4, alignSelf: 'flex-start' }}>
              <HsText variant="caption" color={colors.primary} style={{ fontWeight: '700' }}>
                {item.actionLabel}
              </HsText>
            </Pressable>
          </View>
        </View>
      ))}
    </SheetShell>
  );
}

/* ==================== 3. ALL AMENITIES ==================== */
export function AmenitiesModal({
  visible,
  title,
  amenities,
  onClose,
}: {
  visible: boolean;
  title: string;
  amenities: string[];
  onClose: () => void;
}) {
  return (
    <SheetShell visible={visible} title="What this place offers" subtitle={title} onClose={onClose}>
      {amenities.map((a, idx) => (
        <View
          key={a}
          style={[
            styles.amenityRow,
            idx > 0 && { borderTopWidth: 1, borderTopColor: colors.borderSubtle },
          ]}
        >
          <Ionicons name="checkmark-circle-outline" size={18} color={colors.secondary} />
          <HsText variant="body">{a}</HsText>
        </View>
      ))}
    </SheetShell>
  );
}

/* ==================== 4. REPORT LISTING ==================== */
const REPORT_REASONS = [
  'Inaccurate photos or listing description',
  'Suspicious pricing or hidden fees',
  'Host asked for off-platform payment',
  'Safety or cleanliness concern',
  'Something else',
];

export function ReportListingModal({
  visible,
  stayTitle,
  onSubmit,
  onClose,
}: {
  visible: boolean;
  stayTitle: string;
  onSubmit: (reason: string, note: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  return (
    <SheetShell visible={visible} title="Report this listing" subtitle={stayTitle} onClose={onClose}>
      <View style={styles.warnBox}>
        <Ionicons name="flag-outline" size={16} color={colors.error} />
        <HsText variant="caption" color={colors.error} style={{ flex: 1 }}>
          Our Trust & Safety team reviews every report confidentially within 24 hours.
        </HsText>
      </View>

      <View style={{ gap: 8 }}>
        {REPORT_REASONS.map((r) => {
          const active = reason === r;
          return (
            <Pressable
              key={r}
              onPress={() => setReason(r)}
              style={[styles.reasonRow, active && styles.choiceBtnActive]}
            >
              <HsText variant="caption" color={active ? colors.inkInverse : colors.ink} style={{ flex: 1, fontWeight: '600' }}>
                {r}
              </HsText>
              {active ? <Ionicons name="checkmark" size={16} color={colors.inkInverse} /> : null}
            </Pressable>
          );
        })}
      </View>

      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Additional details (optional)..."
        placeholderTextColor={colors.muted}
        multiline
        style={styles.textArea}
      />

      <Pressable
        onPress={() => {
          onSubmit(reason, note.trim());
          setNote('');
          onClose();
        }}
        style={styles.dangerBtn}
      >
        <HsText variant="label" color={colors.inkInverse}>
          Submit report
        </HsText>
      </Pressable>
    </SheetShell>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,28,26,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.lg, gap: 14, paddingBottom: 32 },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.lg,
    padding: 12,
  },
  gridTwo: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceBtn: {
    width: '48%',
    minHeight: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  choiceBtnActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pillChip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    paddingTop: 14,
    marginTop: 6,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.canvas,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
  },
  notifIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amenityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  warnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorSoft,
    borderRadius: radii.md,
    padding: 12,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    minHeight: 42,
    backgroundColor: colors.surface,
  },
  textArea: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.canvas,
    padding: 12,
    minHeight: 74,
    textAlignVertical: 'top',
    fontFamily: fonts.body,
    color: colors.ink,
  },
  dangerBtn: {
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
