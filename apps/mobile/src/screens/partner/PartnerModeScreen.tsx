import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, maxWidths, radii, spacing } from '../../theme/tokens';
import { formatPaiseInr, formatRupeesInr, formatShortDate } from '../../data/money';
import { resolveImageSource } from '../../data/assets';
import { useHopstay } from '../../state/HopstayContext';
import {
  HostListingRecord,
  PartnerFocus,
  PartnerGuideRecord,
  PartnerTab,
  PartnerVehicleRecord,
} from '../../types/models';
import { ConfirmModal, HsText, StatusPill, YellowPlateBadge } from '../../components/Primitives';
import { BlockedDatesModal, ChatModal } from '../../components/BookingModals';
import { GuideFormModal, RideWizardModal, StayWizardModal } from './PartnerWizards';

export function PartnerModeScreen() {
  const insets = useSafeAreaInsets();
  const {
    data,
    profile,
    partnerTab,
    setPartnerTab,
    setPartnerFocus,
    exitPartnerMode,
    signOut,
    saveHostListing,
    toggleHostListingStatus,
    deleteHostListing,
    savePartnerVehicle,
    togglePartnerVehicleStatus,
    deletePartnerVehicle,
    savePartnerGuide,
    togglePartnerGuideStatus,
    deletePartnerGuide,
    updateStayBookingStatus,
    updateVehicleBookingStatus,
    toggleBlockedDate,
    sendChatMessage,
  } = useHopstay();

  const [showFocusPicker, setShowFocusPicker] = useState(data.partnerFocus === 'UNSET');
  const [stayModalOpen, setStayModalOpen] = useState(false);
  const [editingStay, setEditingStay] = useState<HostListingRecord | null>(null);
  const [blockedStay, setBlockedStay] = useState<{ id: string; title: string } | null>(null);
  const [chatTarget, setChatTarget] = useState<{ threadId: string; subjectTitle: string } | null>(null);
  const [rideModalOpen, setRideModalOpen] = useState(false);
  const [editingRide, setEditingRide] = useState<PartnerVehicleRecord | null>(null);
  const [attachStayId, setAttachStayId] = useState<string | null>(null);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState<PartnerGuideRecord | null>(null);
  const [bookingFilter, setBookingFilter] = useState<'ALL' | 'STAYS' | 'RIDES'>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'STAY' | 'RIDE' | 'GUIDE'; id: string; label: string } | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const liveStays = data.hostListings.filter((l) => l.status === 'LIVE').length;
  const liveRides = data.partnerVehicles.filter((v) => v.status === 'LIVE').length;
  const totalBookings = data.bookings.length + data.vehicleEnquiries.length;

  const stayTitleById = new Map(data.hostListings.map((s) => [s.id, s.title]));

  const threadMap = new Map<string, { threadId: string; subjectTitle: string; lastText: string; count: number }>();
  for (const m of data.messages) {
    const prev = threadMap.get(m.threadId);
    threadMap.set(m.threadId, {
      threadId: m.threadId,
      subjectTitle: m.subjectTitle,
      lastText: m.text,
      count: (prev?.count ?? 0) + 1,
    });
  }
  const threads = Array.from(threadMap.values());
  const activeMessages = chatTarget
    ? data.messages.filter((m) => m.threadId === chatTarget.threadId)
    : [];

  const selectFocus = (focus: PartnerFocus) => {
    setPartnerFocus(focus);
    setShowFocusPicker(false);
  };

  const tabs: Array<{ id: PartnerTab; label: string; count: number }> = [
    { id: 'STAYS', label: 'Stays', count: data.hostListings.length },
    { id: 'RIDES', label: 'Rides', count: data.partnerVehicles.length },
    { id: 'EXPLORE', label: 'Explore', count: data.partnerGuides.length },
    { id: 'BOOKINGS', label: 'Bookings', count: totalBookings },
    { id: 'MESSAGES', label: 'Messages', count: threads.length },
  ];

  return (
    <View style={styles.root}>
      {/* Dedicated #1B1C1A Partner Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={[styles.headerInner, { maxWidth: maxWidths.wide }]}>
          <View style={styles.headerTopRow}>
            <View style={styles.brandRow}>
              <View style={styles.emblem}>
                <Ionicons name="business" size={16} color={colors.inkInverse} />
              </View>
              <View style={{ flex: 1 }}>
                <HsText variant="heading" color={colors.inkInverse}>
                  Partner mode
                </HsText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <HsText variant="caption" color="rgba(255,255,255,0.75)" numberOfLines={1}>
                    {profile?.displayName || 'Hopstay Partner'}
                  </HsText>
                  <Pressable onPress={() => setShowFocusPicker((v) => !v)} hitSlop={8}>
                    <HsText variant="caption" color={colors.plateYellow}>
                      · Change focus
                    </HsText>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={exitPartnerMode}
                style={styles.travellingPill}
                testID="partner_travelling_btn"
              >
                <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 12 }}>
                  Travelling
                </HsText>
              </Pressable>
              <Pressable
                onPress={() => setConfirmSignOut(true)}
                style={styles.signOutBtn}
                accessibilityLabel="Sign out"
                hitSlop={8}
              >
                <Ionicons name="log-out-outline" size={18} color={colors.inkInverse} />
              </Pressable>
            </View>
          </View>

          {/* 3 Translucent KPI Tiles */}
          <View style={styles.kpiRow}>
            <View style={styles.kpiTile}>
              <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 19 }}>
                {liveStays}
              </HsText>
              <HsText variant="caption" color="rgba(255,255,255,0.7)">
                Live stays
              </HsText>
            </View>
            <View style={styles.kpiTile}>
              <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 19 }}>
                {liveRides}
              </HsText>
              <HsText variant="caption" color="rgba(255,255,255,0.7)">
                Live rides
              </HsText>
            </View>
            <View style={styles.kpiTile}>
              <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 19 }}>
                {totalBookings}
              </HsText>
              <HsText variant="caption" color="rgba(255,255,255,0.7)">
                Bookings
              </HsText>
            </View>
          </View>

          {/* 4 Partner Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
            {tabs.map((t) => {
              const active = partnerTab === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setPartnerTab(t.id)}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                  testID={`partner_tab_${t.id.toLowerCase()}`}
                >
                  <HsText variant="label" color={active ? colors.ink : 'rgba(255,255,255,0.82)'} style={{ fontSize: 13 }}>
                    {`${t.label} (${t.count})`}
                  </HsText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollBody, { paddingBottom: Math.max(insets.bottom, 28) }]}>
        <View style={{ width: '100%', maxWidth: maxWidths.wide, gap: 14 }}>
          {/* Inline First-Time Focus Picker */}
          {showFocusPicker ? (
            <View style={styles.focusCard}>
              <HsText variant="subheading" style={{ marginBottom: 4 }}>
                What do you want to manage?
              </HsText>
              <HsText variant="caption" color={colors.muted} style={{ marginBottom: 12 }}>
                Persisted locally and changeable anytime via "· Change focus".
              </HsText>
              <View style={{ gap: 8 }}>
                {([
                  { id: 'STAYS', title: 'Host a stay', sub: 'Stays + optional attached rides' },
                  { id: 'RIDES', title: 'Rent vehicles', sub: 'Standalone scooties, bikes & cars' },
                  { id: 'BOTH', title: 'Both stays & rides', sub: 'Full partner hub + local guides' },
                ] as const).map((opt) => (
                  <Pressable
                    key={opt.id}
                    onPress={() => selectFocus(opt.id)}
                    style={[styles.focusOpt, data.partnerFocus === opt.id && styles.focusOptActive]}
                  >
                    <View style={{ flex: 1 }}>
                      <HsText variant="label">{opt.title}</HsText>
                      <HsText variant="caption" color={colors.muted}>{opt.sub}</HsText>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* STAYS TAB */}
          {partnerTab === 'STAYS' ? (
            <>
              <View style={styles.sectionHeader}>
                <HsText variant="heading">Your stays</HsText>
                <Pressable
                  onPress={() => {
                    setEditingStay(null);
                    setStayModalOpen(true);
                  }}
                  style={styles.addBtn}
                  testID="partner_add_stay_btn"
                >
                  <Ionicons name="add" size={18} color={colors.inkInverse} />
                  <HsText variant="label" color={colors.inkInverse}>Add stay</HsText>
                </Pressable>
              </View>

              {data.hostListings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <HsText variant="subheading">No stays listed yet</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Published stays merge live into Traveller Explore & Ask Me.
                  </HsText>
                </View>
              ) : (
                data.hostListings.map((stay) => (
                  <View key={stay.id} style={styles.listingCard}>
                    <View style={styles.listingTop}>
                      <Image
                        source={resolveImageSource(stay.photoUris[0], 'goa')}
                        style={styles.thumb}
                      />
                      <View style={{ flex: 1, gap: 3 }}>
                        <View style={styles.betweenRow}>
                          <HsText variant="subheading" numberOfLines={1} style={{ flex: 1 }}>
                            {stay.title}
                          </HsText>
                          <StatusPill status={stay.status} />
                        </View>
                        <HsText variant="caption" color={colors.muted}>
                          {`${stay.cityName} · ${stay.propertyType} · ${stay.bedrooms} BR`}
                        </HsText>
                        <HsText variant="monoBold" style={{ fontSize: 14 }}>
                          {`${formatPaiseInr(stay.nightlyPricePaise)} / night`}
                        </HsText>
                      </View>
                    </View>

                    <View style={styles.dualRow}>
                      <Pressable
                        onPress={() => {
                          setEditingRide(null);
                          setAttachStayId(stay.id);
                          setRideModalOpen(true);
                        }}
                        style={[styles.attachRideBtn, { flex: 1 }]}
                      >
                        <Ionicons name="bicycle-outline" size={16} color={colors.secondary} />
                        <HsText variant="label" color={colors.secondary} style={{ fontSize: 12 }}>
                          + Attach ride
                        </HsText>
                      </Pressable>
                      <Pressable
                        onPress={() => setBlockedStay({ id: stay.id, title: stay.title })}
                        style={styles.blockedBtn}
                      >
                        <Ionicons name="calendar-outline" size={15} color={colors.ink} />
                        <HsText variant="label" color={colors.ink} style={{ fontSize: 12 }}>
                          {`Blocked (${(data.blockedDatesByStay[stay.id] ?? []).length})`}
                        </HsText>
                      </Pressable>
                    </View>

                    <View style={styles.actionRow}>
                      <Pressable onPress={() => toggleHostListingStatus(stay.id)} style={styles.actionBtn}>
                        <HsText variant="caption" style={{ fontWeight: '700' }}>
                          {stay.status === 'LIVE' ? 'Pause' : 'Publish'}
                        </HsText>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setEditingStay(stay);
                          setStayModalOpen(true);
                        }}
                        style={styles.actionBtn}
                      >
                        <HsText variant="caption" style={{ fontWeight: '700' }}>Edit</HsText>
                      </Pressable>
                      <Pressable
                        onPress={() => setDeleteTarget({ kind: 'STAY', id: stay.id, label: stay.title })}
                        style={[styles.actionBtn, styles.deleteBtn]}
                      >
                        <HsText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>
                          Delete
                        </HsText>
                      </Pressable>
                    </View>
                  </View>
                ))
              )}
            </>
          ) : null}

          {/* RIDES TAB */}
          {partnerTab === 'RIDES' ? (
            <>
              <View style={styles.sectionHeader}>
                <HsText variant="heading">Your rides</HsText>
                <Pressable
                  onPress={() => {
                    setEditingRide(null);
                    setAttachStayId(null);
                    setRideModalOpen(true);
                  }}
                  style={styles.addBtn}
                  testID="partner_add_ride_btn"
                >
                  <Ionicons name="add" size={18} color={colors.inkInverse} />
                  <HsText variant="label" color={colors.inkInverse}>Add ride</HsText>
                </Pressable>
              </View>

              {data.partnerVehicles.length === 0 ? (
                <View style={styles.emptyBox}>
                  <HsText variant="subheading">No vehicles listed yet</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Add host-linked rides or standalone commercial yellow-plate rentals.
                  </HsText>
                </View>
              ) : (
                data.partnerVehicles.map((v) => {
                  const linkedTitle = v.linkedStayId ? stayTitleById.get(v.linkedStayId) : undefined;
                  return (
                    <View key={v.id} style={styles.listingCard}>
                      <View style={styles.listingTop}>
                        <Image
                          source={resolveImageSource(v.photoUris[0], 'scooter')}
                          style={styles.thumb}
                        />
                        <View style={{ flex: 1, gap: 4 }}>
                          <View style={styles.betweenRow}>
                            <HsText variant="subheading" numberOfLines={1} style={{ flex: 1 }}>
                              {v.title}
                            </HsText>
                            <StatusPill status={v.status} />
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                            <YellowPlateBadge plate={v.registrationPlate} compact />
                            <View
                              style={[
                                styles.linkBadge,
                                { backgroundColor: linkedTitle ? colors.secondary : colors.plateYellow },
                              ]}
                            >
                              <HsText
                                variant="caption"
                                color={linkedTitle ? colors.inkInverse : colors.plateInk}
                                style={{ fontSize: 10, fontWeight: '700' }}
                              >
                                {linkedTitle ? `Linked: ${linkedTitle}` : 'Standalone · Yellow-plate'}
                              </HsText>
                            </View>
                          </View>
                          <HsText variant="monoBold">
                            {`${formatPaiseInr(v.dailyRatePaise)} / day`}
                          </HsText>
                        </View>
                      </View>
                      <View style={styles.actionRow}>
                        <Pressable onPress={() => togglePartnerVehicleStatus(v.id)} style={styles.actionBtn}>
                          <HsText variant="caption" style={{ fontWeight: '700' }}>
                            {v.status === 'LIVE' ? 'Pause' : 'Publish'}
                          </HsText>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setEditingRide(v);
                            setAttachStayId(v.linkedStayId);
                            setRideModalOpen(true);
                          }}
                          style={styles.actionBtn}
                        >
                          <HsText variant="caption" style={{ fontWeight: '700' }}>Edit</HsText>
                        </Pressable>
                        <Pressable
                          onPress={() => setDeleteTarget({ kind: 'RIDE', id: v.id, label: v.title })}
                          style={[styles.actionBtn, styles.deleteBtn]}
                        >
                          <HsText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>
                            Delete
                          </HsText>
                        </Pressable>
                      </View>
                    </View>
                  );
                })
              )}
            </>
          ) : null}

          {/* EXPLORE GUIDES TAB */}
          {partnerTab === 'EXPLORE' ? (
            <>
              <View style={styles.sectionHeader}>
                <HsText variant="heading">Explore guides</HsText>
                <Pressable
                  onPress={() => {
                    setEditingGuide(null);
                    setGuideModalOpen(true);
                  }}
                  style={styles.addBtn}
                  testID="partner_add_guide_btn"
                >
                  <Ionicons name="add" size={18} color={colors.inkInverse} />
                  <HsText variant="label" color={colors.inkInverse}>Add guide</HsText>
                </Pressable>
              </View>

              {data.partnerGuides.length === 0 ? (
                <View style={styles.emptyBox}>
                  <HsText variant="subheading">No local guides yet</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Publish Spots, Dining, or Experiences directly into Home & Destination Guides.
                  </HsText>
                </View>
              ) : (
                data.partnerGuides.map((g) => (
                  <View key={g.id} style={styles.listingCard}>
                    <View style={styles.listingTop}>
                      <Image source={resolveImageSource(g.photoUris[0], 'jaipur')} style={styles.thumb} />
                      <View style={{ flex: 1, gap: 3 }}>
                        <View style={styles.betweenRow}>
                          <HsText variant="subheading" numberOfLines={1} style={{ flex: 1 }}>{g.title}</HsText>
                          <StatusPill status={g.status} />
                        </View>
                        <HsText variant="caption" color={colors.muted}>
                          {`${g.guideType} · ${g.cityName} · ${g.categoryLabel}`}
                        </HsText>
                        <HsText variant="monoBold">{formatRupeesInr(g.priceRupees)}</HsText>
                      </View>
                    </View>
                    <View style={styles.actionRow}>
                      <Pressable onPress={() => togglePartnerGuideStatus(g.id)} style={styles.actionBtn}>
                        <HsText variant="caption" style={{ fontWeight: '700' }}>
                          {g.status === 'LIVE' ? 'Pause' : 'Publish'}
                        </HsText>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          setEditingGuide(g);
                          setGuideModalOpen(true);
                        }}
                        style={styles.actionBtn}
                      >
                        <HsText variant="caption" style={{ fontWeight: '700' }}>Edit</HsText>
                      </Pressable>
                      <Pressable
                        onPress={() => setDeleteTarget({ kind: 'GUIDE', id: g.id, label: g.title })}
                        style={[styles.actionBtn, styles.deleteBtn]}
                      >
                        <HsText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>
                          Delete
                        </HsText>
                      </Pressable>
                    </View>
                  </View>
                ))
              )}
            </>
          ) : null}

          {/* BOOKINGS TAB */}
          {partnerTab === 'BOOKINGS' ? (
            <>
              <View style={styles.filterRow}>
                {(['ALL', 'STAYS', 'RIDES'] as const).map((f) => (
                  <Pressable
                    key={f}
                    onPress={() => setBookingFilter(f)}
                    style={[styles.filterChip, bookingFilter === f && styles.filterChipActive]}
                  >
                    <HsText variant="caption" color={bookingFilter === f ? colors.inkInverse : colors.ink}>
                      {f === 'ALL' ? 'All' : f === 'STAYS' ? 'Stays' : 'Rides'}
                    </HsText>
                  </Pressable>
                ))}
              </View>

              {(bookingFilter === 'ALL' || bookingFilter === 'STAYS') &&
                data.bookings.map((b) => (
                  <View key={b.id} style={styles.listingCard}>
                    <View style={styles.betweenRow}>
                      <HsText variant="monoBold">{b.bookingRef}</HsText>
                      <StatusPill status={b.status} />
                    </View>
                    <HsText variant="subheading">{b.stayTitle}</HsText>
                    <HsText variant="caption" color={colors.muted}>
                      {`${formatShortDate(b.checkIn)} – ${formatShortDate(b.checkOut)} · ${b.guests} guests · ${formatPaiseInr(b.totalAmountPaise)}`}
                    </HsText>
                    <View style={styles.actionRow}>
                      <Pressable onPress={() => updateStayBookingStatus(b.id, 'CONFIRMED')} style={styles.actionBtn}>
                        <HsText variant="caption" color={colors.secondary} style={{ fontWeight: '700' }}>Accept</HsText>
                      </Pressable>
                      <Pressable onPress={() => updateStayBookingStatus(b.id, 'COMPLETED')} style={styles.actionBtn}>
                        <HsText variant="caption" style={{ fontWeight: '700' }}>Complete</HsText>
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setChatTarget({
                            threadId: `booking_${b.id}`,
                            subjectTitle: `${b.stayTitle} (${b.bookingRef})`,
                          })
                        }
                        style={styles.actionBtn}
                      >
                        <HsText variant="caption" style={{ fontWeight: '700' }}>Message</HsText>
                      </Pressable>
                      <Pressable onPress={() => updateStayBookingStatus(b.id, 'CANCELLED')} style={[styles.actionBtn, styles.deleteBtn]}>
                        <HsText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>Cancel</HsText>
                      </Pressable>
                    </View>
                  </View>
                ))}

              {(bookingFilter === 'ALL' || bookingFilter === 'RIDES') &&
                data.vehicleEnquiries.map((r) => (
                  <View key={r.id} style={styles.listingCard}>
                    <View style={styles.betweenRow}>
                      <HsText variant="monoBold">{r.bookingRef}</HsText>
                      <StatusPill status={r.status} />
                    </View>
                    <HsText variant="subheading">{r.vehicleTitle}</HsText>
                    <HsText variant="caption" color={colors.muted}>
                      {`${r.registrationPlate} · ${formatShortDate(r.pickupDate)} → ${formatShortDate(r.returnDate)} · ${formatPaiseInr(r.totalAmountPaise)}`}
                    </HsText>
                    <View style={styles.actionRow}>
                      <Pressable onPress={() => updateVehicleBookingStatus(r.id, 'CONFIRMED')} style={styles.actionBtn}>
                        <HsText variant="caption" color={colors.secondary} style={{ fontWeight: '700' }}>Accept</HsText>
                      </Pressable>
                      <Pressable onPress={() => updateVehicleBookingStatus(r.id, 'COMPLETED')} style={styles.actionBtn}>
                        <HsText variant="caption" style={{ fontWeight: '700' }}>Complete</HsText>
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setChatTarget({
                            threadId: `booking_${r.id}`,
                            subjectTitle: `${r.vehicleTitle} (${r.bookingRef})`,
                          })
                        }
                        style={styles.actionBtn}
                      >
                        <HsText variant="caption" style={{ fontWeight: '700' }}>Message</HsText>
                      </Pressable>
                      <Pressable onPress={() => updateVehicleBookingStatus(r.id, 'CANCELLED')} style={[styles.actionBtn, styles.deleteBtn]}>
                        <HsText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>Cancel</HsText>
                      </Pressable>
                    </View>
                  </View>
                ))}

              {totalBookings === 0 ? (
                <View style={styles.emptyBox}>
                  <HsText variant="subheading">No bookings yet</HsText>
                  <HsText variant="caption" color={colors.muted}>
                    Traveller reservations for stays and rides appear here live.
                  </HsText>
                </View>
              ) : null}
            </>
          ) : null}

          {/* MESSAGES TAB */}
          {partnerTab === 'MESSAGES' ? (
            <>
              <HsText variant="heading">Guest messages</HsText>
              {threads.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Ionicons name="chatbubbles-outline" size={28} color={colors.muted} />
                  <HsText variant="subheading">No conversations yet</HsText>
                  <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center' }}>
                    Messages from guests on stay pages or bookings appear here.
                  </HsText>
                </View>
              ) : (
                threads.map((t) => (
                  <Pressable
                    key={t.threadId}
                    onPress={() => setChatTarget({ threadId: t.threadId, subjectTitle: t.subjectTitle })}
                    style={styles.listingCard}
                  >
                    <View style={styles.betweenRow}>
                      <HsText variant="subheading" numberOfLines={1} style={{ flex: 1 }}>
                        {t.subjectTitle}
                      </HsText>
                      <View style={styles.msgCountPill}>
                        <HsText variant="monoBold" color={colors.inkInverse} style={{ fontSize: 10 }}>
                          {String(t.count)}
                        </HsText>
                      </View>
                    </View>
                    <HsText variant="caption" color={colors.muted} numberOfLines={1}>
                      {t.lastText}
                    </HsText>
                  </Pressable>
                ))
              )}
            </>
          ) : null}
        </View>
      </ScrollView>

      {/* Modals */}
      {stayModalOpen ? (
        <StayWizardModal
          visible={stayModalOpen}
          editing={editingStay}
          onClose={() => setStayModalOpen(false)}
          onSave={saveHostListing}
        />
      ) : null}

      {rideModalOpen ? (
        <RideWizardModal
          visible={rideModalOpen}
          editing={editingRide}
          preLinkedStayId={attachStayId}
          stays={data.hostListings.map((s) => ({ id: s.id, title: s.title, cityName: s.cityName }))}
          onClose={() => setRideModalOpen(false)}
          onSave={savePartnerVehicle}
        />
      ) : null}

      {guideModalOpen ? (
        <GuideFormModal
          visible={guideModalOpen}
          editing={editingGuide}
          onClose={() => setGuideModalOpen(false)}
          onSave={savePartnerGuide}
        />
      ) : null}

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.kind.toLowerCase()}?`}
        message={
          deleteTarget?.kind === 'STAY'
            ? `Deleting "${deleteTarget.label}" will automatically unlink any attached rides or guides so they stay live as standalone city-wide listings.`
            : `Remove "${deleteTarget?.label}" permanently from your Partner listings?`
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            if (deleteTarget.kind === 'STAY') deleteHostListing(deleteTarget.id);
            else if (deleteTarget.kind === 'RIDE') deletePartnerVehicle(deleteTarget.id);
            else deletePartnerGuide(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />

      <ConfirmModal
        visible={confirmSignOut}
        title="Sign out?"
        message="You will exit Partner mode and return to the sign-in screen."
        confirmLabel="Sign out"
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={() => {
          setConfirmSignOut(false);
          signOut();
        }}
      />

      <BlockedDatesModal
        visible={Boolean(blockedStay)}
        stayTitle={blockedStay?.title ?? ''}
        blockedDates={blockedStay ? data.blockedDatesByStay[blockedStay.id] ?? [] : []}
        onToggle={(isoDate) => {
          if (blockedStay) toggleBlockedDate(blockedStay.id, isoDate);
        }}
        onClose={() => setBlockedStay(null)}
      />

      <ChatModal
        visible={Boolean(chatTarget)}
        subjectTitle={chatTarget?.subjectTitle ?? 'Messages'}
        viewerRole="PARTNER"
        messages={activeMessages}
        onSend={(text) => {
          if (!chatTarget) return;
          sendChatMessage({
            threadId: chatTarget.threadId,
            subjectTitle: chatTarget.subjectTitle,
            sender: 'PARTNER',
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
    backgroundColor: colors.ink,
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
    alignItems: 'center',
  },
  headerInner: { width: '100%', gap: 14 },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  emblem: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  travellingPill: {
    backgroundColor: colors.glassPartner,
    borderWidth: 1,
    borderColor: colors.glassPartnerBorder,
    paddingHorizontal: 14,
    minHeight: 36,
    borderRadius: radii.pill,
    justifyContent: 'center',
  },
  signOutBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.glassPartner,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiTile: {
    flex: 1,
    backgroundColor: colors.glassPartner,
    borderRadius: radii.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.glassPartnerBorder,
  },
  tabRow: { gap: 8 },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.glassPartner,
  },
  tabPillActive: { backgroundColor: colors.inkInverse },
  scrollBody: { padding: spacing.lg, alignItems: 'center' },
  focusCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  focusOpt: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceLow,
  },
  focusOptActive: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primary },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    minHeight: 40,
    borderRadius: radii.pill,
  },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  listingCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  listingTop: { flexDirection: 'row', gap: 12 },
  thumb: { width: 72, height: 72, borderRadius: radii.md, backgroundColor: colors.surfaceLow },
  betweenRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  dualRow: { flexDirection: 'row', gap: 8 },
  attachRideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    borderRadius: radii.md,
    backgroundColor: colors.secondarySoft,
  },
  blockedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  msgCountPill: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.pill },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: { backgroundColor: colors.errorSoft },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.surfaceLow },
  filterChipActive: { backgroundColor: colors.ink },
});
