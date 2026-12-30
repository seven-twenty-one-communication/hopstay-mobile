import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { breakpoints, colors, fonts, maxWidths, radii, spacing } from '../theme/tokens';
import { formatShortDate } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { HsText } from '../components/Primitives';
import { ChatModal } from '../components/BookingModals';

interface ThreadSummary {
  threadId: string;
  subjectTitle: string;
  kind: 'STAY' | 'RIDE';
  lastText: string;
  lastAt: string;
  count: number;
}

export function MessagesScreen({ asTab = false }: { asTab?: boolean }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const hasRail = width >= breakpoints.rail;
  const {
    data,
    profile,
    openAuthPrompt,
    goBack,
    sendChatMessage,
    setActiveTab,
  } = useHopstay();

  const [filter, setFilter] = useState<'ALL' | 'STAY' | 'RIDE'>('ALL');
  const [query, setQuery] = useState('');
  const [chatTarget, setChatTarget] = useState<{
    threadId: string;
    subjectTitle: string;
  } | null>(null);

  const isSignedIn = Boolean(profile && !profile.isGuest);

  const threads = useMemo<ThreadSummary[]>(() => {
    const map = new Map<string, ThreadSummary>();
    const inferKind = (threadId: string): 'STAY' | 'RIDE' => {
      if (threadId.startsWith('ride_') || threadId.startsWith('vehicle_')) return 'RIDE';
      if (threadId.startsWith('booking_')) {
        const id = threadId.replace('booking_', '');
        if (data.vehicleEnquiries.some((v) => v.id === id)) return 'RIDE';
      }
      return 'STAY';
    };

    for (const msg of data.messages) {
      const existing = map.get(msg.threadId);
      if (!existing) {
        map.set(msg.threadId, {
          threadId: msg.threadId,
          subjectTitle: msg.subjectTitle,
          kind: inferKind(msg.threadId),
          lastText: msg.text,
          lastAt: msg.createdAt,
          count: 1,
        });
      } else {
        existing.count += 1;
        if (msg.createdAt >= existing.lastAt) {
          existing.lastText = msg.text;
          existing.lastAt = msg.createdAt;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
  }, [data.messages, data.vehicleEnquiries]);

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((t) => {
      if (filter !== 'ALL' && t.kind !== filter) return false;
      if (!q) return true;
      return (
        t.subjectTitle.toLowerCase().includes(q) || t.lastText.toLowerCase().includes(q)
      );
    });
  }, [threads, filter, query]);

  const quickBookings = useMemo(() => {
    const existingIds = new Set(threads.map((t) => t.threadId));
    const items: Array<{ threadId: string; subjectTitle: string; kind: 'STAY' | 'RIDE'; ref: string }> = [];

    for (const b of data.bookings) {
      const tid = `booking_${b.id}`;
      if (!existingIds.has(tid) && b.status !== 'CANCELLED') {
        items.push({ threadId: tid, subjectTitle: b.stayTitle, kind: 'STAY', ref: b.bookingRef });
      }
    }
    for (const v of data.vehicleEnquiries) {
      const tid = `booking_${v.id}`;
      if (!existingIds.has(tid) && v.status !== 'CANCELLED') {
        items.push({ threadId: tid, subjectTitle: v.vehicleTitle, kind: 'RIDE', ref: v.bookingRef });
      }
    }
    return items.slice(0, 6);
  }, [data.bookings, data.vehicleEnquiries, threads]);

  const activeMessages = chatTarget
    ? data.messages.filter((m) => m.threadId === chatTarget.threadId)
    : [];

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.narrow }]}>
          {!asTab ? (
            <Pressable onPress={goBack} style={styles.backBtn} accessibilityLabel="Go back" hitSlop={8}>
              <Ionicons name="arrow-back" size={20} color={colors.ink} />
            </Pressable>
          ) : null}
          {asTab ? (
            <HsText variant="display" style={{ flex: 1, fontSize: 26 }}>
              Messages
            </HsText>
          ) : (
            <HsText variant="heading" style={{ flex: 1 }}>
              Messages
            </HsText>
          )}
          {threads.length > 0 ? (
            <View style={styles.countPill}>
              <HsText variant="monoBold" color={colors.muted} style={{ fontSize: 11 }}>
                {`${threads.length} ${threads.length === 1 ? 'chat' : 'chats'}`}
              </HsText>
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          {
            paddingBottom: asTab
              ? hasRail
                ? 32
                : Math.max(insets.bottom, 12) + 84
              : Math.max(insets.bottom, 24),
          },
        ]}
      >
        <View style={{ width: '100%', maxWidth: maxWidths.narrow, gap: 14 }}>
          {!isSignedIn ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="chatbubbles-outline" size={28} color={colors.primary} />
              </View>
              <HsText variant="heading" style={{ textAlign: 'center' }}>
                Sign in to message hosts
              </HsText>
              <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
                Ask stay hosts about check-in, amenities, or attached yellow-plate rides.
              </HsText>
              <Pressable onPress={() => openAuthPrompt()} style={styles.primaryBtn}>
                <HsText variant="label" color={colors.inkInverse}>
                  Sign in with +91 phone
                </HsText>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.searchWrap}>
                <Ionicons name="search" size={16} color={colors.muted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search host or ride messages..."
                  placeholderTextColor={colors.muted}
                  style={styles.searchInput}
                />
              </View>

              <View style={styles.filterRow}>
                {([
                  ['ALL', 'All'],
                  ['STAY', 'Stays'],
                  ['RIDE', 'Rides'],
                ] as const).map(([key, label]) => {
                  const active = filter === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setFilter(key)}
                      style={[styles.filterChip, active && styles.filterChipActive]}
                    >
                      <HsText variant="caption" color={active ? colors.inkInverse : colors.muted} style={{ fontWeight: '700' }}>
                        {label}
                      </HsText>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.privacyBanner}>
                <Ionicons name="shield-checkmark" size={16} color={colors.secondarySoftInk} />
                <HsText variant="caption" color={colors.secondarySoftInk} style={{ flex: 1 }}>
                  Keep chats inside Hopstay for booking protection. Direct contact opens after confirmation.
                </HsText>
              </View>

              {filteredThreads.length > 0 ? (
                <View style={styles.listCard}>
                  {filteredThreads.map((t, idx) => (
                    <React.Fragment key={t.threadId}>
                      {idx > 0 ? <View style={styles.divider} /> : null}
                      <Pressable
                        onPress={() =>
                          setChatTarget({ threadId: t.threadId, subjectTitle: t.subjectTitle })
                        }
                        style={styles.threadRow}
                      >
                        <View
                          style={[
                            styles.threadAvatar,
                            { backgroundColor: t.kind === 'RIDE' ? colors.plateYellow : colors.primarySoft },
                          ]}
                        >
                          <Ionicons
                            name={t.kind === 'RIDE' ? 'bicycle-outline' : 'home-outline'}
                            size={20}
                            color={t.kind === 'RIDE' ? colors.plateInk : colors.primary}
                          />
                        </View>
                        <View style={{ flex: 1, gap: 3 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <HsText variant="label" numberOfLines={1} style={{ flex: 1 }}>
                              {t.subjectTitle}
                            </HsText>
                            <HsText variant="mono" color={colors.muted} style={{ fontSize: 10 }}>
                              {formatShortDate(t.lastAt)}
                            </HsText>
                          </View>
                          <HsText variant="caption" color={colors.muted} numberOfLines={1}>
                            {t.lastText}
                          </HsText>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <View style={styles.rolePill}>
                              <HsText variant="caption" color={colors.muted} style={{ fontSize: 10, fontWeight: '700' }}>
                                {t.kind === 'RIDE' ? 'Ride partner' : 'Stay host'}
                              </HsText>
                            </View>
                            <HsText variant="mono" color={colors.muted} style={{ fontSize: 10 }}>
                              {`${t.count} ${t.count === 1 ? 'msg' : 'msgs'}`}
                            </HsText>
                          </View>
                        </View>
                      </Pressable>
                    </React.Fragment>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyCard}>
                  <Ionicons name="chatbubble-ellipses-outline" size={30} color={colors.muted} />
                  <HsText variant="subheading">
                    {threads.length === 0 ? 'No conversations yet' : 'No matching chats'}
                  </HsText>
                  <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
                    Open any stay or yellow-plate ride and tap Message host / partner to ask a question.
                  </HsText>
                  {threads.length === 0 ? (
                    <Pressable
                      onPress={() => {
                        setActiveTab('EXPLORE');
                        if (!asTab) goBack();
                      }}
                      style={styles.darkBtn}
                    >
                      <HsText variant="label" color={colors.inkInverse}>
                        Explore stays & rides
                      </HsText>
                    </Pressable>
                  ) : null}
                </View>
              )}

              {quickBookings.length > 0 ? (
                <View style={{ gap: 8 }}>
                  <HsText variant="subheading">Start a chat for your bookings</HsText>
                  <View style={styles.listCard}>
                    {quickBookings.map((item, idx) => (
                      <React.Fragment key={item.threadId}>
                        {idx > 0 ? <View style={styles.divider} /> : null}
                        <Pressable
                          onPress={() =>
                            setChatTarget({
                              threadId: item.threadId,
                              subjectTitle: item.subjectTitle,
                            })
                          }
                          style={styles.quickRow}
                        >
                          <View
                            style={[
                              styles.quickAvatar,
                              { backgroundColor: item.kind === 'RIDE' ? colors.plateYellow : colors.secondarySoft },
                            ]}
                          >
                            <Ionicons
                              name={item.kind === 'RIDE' ? 'bicycle-outline' : 'home-outline'}
                              size={16}
                              color={item.kind === 'RIDE' ? colors.plateInk : colors.secondarySoftInk}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <HsText variant="label" numberOfLines={1}>
                              {item.subjectTitle}
                            </HsText>
                            <HsText variant="mono" color={colors.muted} style={{ fontSize: 11 }}>
                              {item.ref}
                            </HsText>
                          </View>
                          <View style={styles.msgPill}>
                            <HsText variant="caption" color={colors.primary} style={{ fontWeight: '700' }}>
                              Message
                            </HsText>
                          </View>
                        </Pressable>
                      </React.Fragment>
                    ))}
                  </View>
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>

      <ChatModal
        visible={Boolean(chatTarget)}
        subjectTitle={chatTarget?.subjectTitle ?? 'Messages'}
        viewerRole="TRAVELLER"
        messages={activeMessages}
        onSend={(text) => {
          if (!chatTarget) return;
          sendChatMessage({
            threadId: chatTarget.threadId,
            subjectTitle: chatTarget.subjectTitle,
            sender: 'TRAVELLER',
            text,
          });
        }}
        onClose={() => setChatTarget(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingHorizontal: spacing.md,
    paddingBottom: 12,
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPill: {
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    minHeight: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 14,
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    minHeight: 34,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.secondarySoft,
    borderRadius: radii.md,
    padding: 12,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.lg,
  },
  threadAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rolePill: {
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: 22,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBtn: {
    marginTop: 6,
    backgroundColor: colors.ink,
    borderRadius: radii.pill,
    paddingHorizontal: 20,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  quickAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgPill: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
});
