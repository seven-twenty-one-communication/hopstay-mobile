import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, maxWidths, radii, shadows, spacing } from '../theme/tokens';
import { CITIES } from '../data/catalog';
import { addDaysIso, diffDaysIso, formatShortDate, todayIsoDate } from '../data/money';
import { SearchFilterState } from '../types/models';
import { HsText } from './Primitives';

export function SearchFilterModal({
  visible,
  initialFilter,
  onApply,
  onClose,
}: {
  visible: boolean;
  initialFilter: SearchFilterState;
  onApply: (next: SearchFilterState) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [cityInput, setCityInput] = useState(initialFilter.city);
  const [checkIn, setCheckIn] = useState(initialFilter.checkIn);
  const [checkOut, setCheckOut] = useState(initialFilter.checkOut);
  const [guests, setGuests] = useState(initialFilter.guests);

  const suggestions = useMemo(() => {
    const q = cityInput.trim().toLowerCase();
    if (!q) return [...CITIES];
    return CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [cityInput]);

  const nights = diffDaysIso(checkIn, checkOut);
  const baseDate = todayIsoDate();
  const dateChips = [1, 2, 3, 5, 7, 10, 14].map((offset) => addDaysIso(baseDate, offset));

  const handleClear = () => {
    const start = addDaysIso(todayIsoDate(), 3);
    setCityInput('');
    setCheckIn(start);
    setCheckOut(addDaysIso(start, 2));
    setGuests(2);
  };

  const handleApply = () => {
    onApply({ city: cityInput.trim(), checkIn, checkOut, guests });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, shadows.pill, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <HsText variant="heading">Search stays & rides</HsText>
            <Pressable onPress={onClose} accessibilityLabel="Close search filters" hitSlop={8} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {/* City autocomplete (100% internal, zero Google Places API calls) */}
            <View style={styles.sectionCard}>
              <HsText variant="label" style={{ marginBottom: 8 }}>
                Where to?
              </HsText>
              <View style={styles.inputRow}>
                <Ionicons name="search-outline" size={18} color={colors.muted} />
                <TextInput
                  value={cityInput}
                  onChangeText={setCityInput}
                  placeholder="Goa, Manali, Jaipur, Udaipur, Coorg"
                  placeholderTextColor={colors.muted}
                  style={styles.textInput}
                  testID="search_city_input"
                />
                {cityInput.length > 0 ? (
                  <Pressable onPress={() => setCityInput('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={18} color={colors.muted} />
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.chipWrap}>
                <Pressable
                  onPress={() => setCityInput('')}
                  style={[styles.chip, cityInput === '' && styles.chipActive]}
                >
                  <HsText variant="caption" color={cityInput === '' ? colors.inkInverse : colors.ink}>
                    All cities
                  </HsText>
                </Pressable>
                {suggestions.map((c) => {
                  const active = cityInput.toLowerCase() === c.toLowerCase();
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setCityInput(c)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <HsText variant="caption" color={active ? colors.inkInverse : colors.ink}>
                        {c}
                      </HsText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Date range picker */}
            <View style={styles.sectionCard}>
              <View style={styles.betweenRow}>
                <HsText variant="label">Check-in & length</HsText>
                <HsText variant="mono" color={colors.primary}>
                  {`${formatShortDate(checkIn)} – ${formatShortDate(checkOut)} (${nights}N)`}
                </HsText>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 10 }}>
                {dateChips.map((d) => {
                  const active = checkIn === d;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => {
                        setCheckIn(d);
                        setCheckOut(addDaysIso(d, Math.max(1, nights)));
                      }}
                      style={[styles.dateChip, active && styles.chipActive]}
                    >
                      <HsText variant="mono" color={active ? colors.inkInverse : colors.ink} style={{ fontSize: 12 }}>
                        {formatShortDate(d)}
                      </HsText>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={[styles.betweenRow, { marginTop: 14 }]}>
                <HsText variant="caption" color={colors.muted}>
                  Nights
                </HsText>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => setCheckOut(addDaysIso(checkIn, Math.max(1, nights - 1)))}
                    style={styles.stepBtn}
                    accessibilityLabel="Decrease nights"
                  >
                    <Ionicons name="remove" size={18} color={colors.ink} />
                  </Pressable>
                  <HsText variant="monoBold" style={{ minWidth: 28, textAlign: 'center' }}>
                    {nights}
                  </HsText>
                  <Pressable
                    onPress={() => setCheckOut(addDaysIso(checkIn, Math.min(14, nights + 1)))}
                    style={styles.stepBtn}
                    accessibilityLabel="Increase nights"
                  >
                    <Ionicons name="add" size={18} color={colors.ink} />
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Guests stepper */}
            <View style={styles.sectionCard}>
              <View style={styles.betweenRow}>
                <View>
                  <HsText variant="label">Guests</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Adults & children staying together
                  </HsText>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => setGuests((g) => Math.max(1, g - 1))}
                    style={styles.stepBtn}
                    accessibilityLabel="Decrease guests"
                  >
                    <Ionicons name="remove" size={18} color={colors.ink} />
                  </Pressable>
                  <HsText variant="monoBold" style={{ minWidth: 28, textAlign: 'center' }}>
                    {guests}
                  </HsText>
                  <Pressable
                    onPress={() => setGuests((g) => Math.min(12, g + 1))}
                    style={styles.stepBtn}
                    accessibilityLabel="Increase guests"
                  >
                    <Ionicons name="add" size={18} color={colors.ink} />
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={handleClear} style={styles.clearBtn}>
              <HsText variant="label" color={colors.muted} style={{ textDecorationLine: 'underline' }}>
                Clear all
              </HsText>
            </Pressable>
            <Pressable onPress={handleApply} style={styles.applyBtn} testID="search_apply_btn">
              <Ionicons name="search" size={16} color={colors.inkInverse} />
              <HsText variant="label" color={colors.inkInverse}>
                Search
              </HsText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27,28,26,0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: maxWidths.narrow,
    maxHeight: '88%',
    backgroundColor: colors.canvas,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: 12,
    paddingBottom: 16,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    minHeight: 46,
    backgroundColor: colors.canvas,
  },
  textInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 10,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLow,
  },
  chipActive: {
    backgroundColor: colors.ink,
  },
  betweenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  clearBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    minHeight: 46,
    borderRadius: radii.pill,
  },
});
