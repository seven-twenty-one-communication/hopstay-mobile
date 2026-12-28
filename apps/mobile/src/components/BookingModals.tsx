import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii, spacing } from '../theme/tokens';
import { addDaysIso, formatPaiseInr, formatShortDate, todayIsoDate } from '../data/money';
import {
  BookingRecord,
  ChatMessage,
  DlClass,
  KycDocType,
  PaymentMethod,
  VehicleEnquiryRecord,
} from '../types/models';
import { HsText } from './Primitives';

/* ==================== DIGILOCKER KYC + DRIVING LICENCE MODAL ==================== */
export function DigiLockerKycModal({
  visible,
  requireDrivingLicence = false,
  requiredVehicleClass = 'BOTH',
  initialKycVerified = false,
  initialDlVerified = false,
  onComplete,
  onClose,
}: {
  visible: boolean;
  requireDrivingLicence?: boolean;
  requiredVehicleClass?: DlClass;
  initialKycVerified?: boolean;
  initialDlVerified?: boolean;
  onComplete: (result: {
    docType: KycDocType;
    last4: string;
    kycMaskedRef: string;
    dlMaskedRef?: string;
    dlClass?: DlClass;
  }) => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<'DOC' | 'OTP' | 'DL'>(
    initialKycVerified && requireDrivingLicence && !initialDlVerified ? 'DL' : 'DOC'
  );
  const [docType, setDocType] = useState<KycDocType>('AADHAAR');
  const [last4, setLast4] = useState('4821');
  const [otp, setOtp] = useState('');
  const [consent, setConsent] = useState(true);
  const [dlNumber, setDlNumber] = useState('MH01 20210048291');
  const [dlClass, setDlClass] = useState<DlClass>(requiredVehicleClass);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const clean4 = (last4.replace(/\D/g, '').slice(-4) || '4821').padStart(4, '0');
  const maskedRef = `DL-${docType.slice(0, 3)}-XXXX-${clean4}`;

  const handleVerifyOtp = () => {
    if (!consent) {
      setError('Consent is required to fetch masked verification status.');
      return;
    }
    if (!/^\d{4}(\d{2})?$/.test(otp)) {
      setError('Enter a 4- or 6-digit OTP (e.g. 123456).');
      return;
    }
    setError(null);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (requireDrivingLicence && !initialDlVerified) {
        setStep('DL');
      } else {
        onComplete({ docType, last4: clean4, kycMaskedRef: maskedRef });
      }
    }, 550);
  };

  const handleVerifyDl = () => {
    const clean = dlNumber.replace(/\s+/g, '').toUpperCase();
    if (clean.length < 8) {
      setError('Enter a valid Driving Licence number.');
      return;
    }
    setError(null);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      onComplete({
        docType,
        last4: clean4,
        kycMaskedRef: maskedRef,
        dlMaskedRef: `${clean.slice(0, 4)}-XXXX-${clean.slice(-4)}`,
        dlClass,
      });
    }, 550);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={styles.greenIcon}>
                <Ionicons name="shield-checkmark" size={20} color={colors.secondary} />
              </View>
              <View style={{ flex: 1 }}>
                <HsText variant="heading">
                  {step === 'DL' ? 'Driving Licence Check' : 'DigiLocker Verification'}
                </HsText>
                <HsText variant="caption" color={colors.muted}>
                  Required before booking · masked status only
                </HsText>
              </View>
            </View>
            <Pressable onPress={onClose} hitSlop={8} accessibilityLabel="Close verification">
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          {step === 'DOC' ? (
            <View style={{ gap: 12 }}>
              <HsText variant="caption" color={colors.muted}>
                Verify identity without storing raw Aadhaar numbers or document scans.
              </HsText>
              <View style={styles.chipGrid}>
                {([
                  ['AADHAAR', 'Aadhaar'],
                  ['PASSPORT', 'Passport'],
                  ['VOTER_ID', 'Voter ID'],
                ] as const).map(([key, label]) => {
                  const active = docType === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setDocType(key)}
                      style={[styles.selectChip, active && styles.selectChipGreen]}
                    >
                      <HsText variant="label" color={active ? colors.ink : colors.muted} style={{ fontSize: 12 }}>
                        {label}
                      </HsText>
                    </Pressable>
                  );
                })}
              </View>
              <View style={{ gap: 4 }}>
                <HsText variant="caption" color={colors.ink}>
                  Last 4 digits (demo reference)
                </HsText>
                <TextInput
                  value={last4}
                  onChangeText={(v) => setLast4(v.replace(/\D/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.inputMono}
                />
              </View>
              <Pressable
                onPress={() => {
                  setError(null);
                  setStep('OTP');
                }}
                style={styles.greenBtn}
              >
                <HsText variant="label" color={colors.inkInverse}>
                  Continue to DigiLocker OTP
                </HsText>
              </Pressable>
            </View>
          ) : null}

          {step === 'OTP' ? (
            <View style={{ gap: 12 }}>
              <View style={styles.infoBox}>
                <HsText variant="caption" color={colors.muted}>
                  {`Simulated OTP sent for ${maskedRef}. Enter 123456 to verify.`}
                </HsText>
              </View>
              <TextInput
                value={otp}
                onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="123456"
                placeholderTextColor={colors.muted}
                style={[styles.inputMono, { textAlign: 'center', fontSize: 20, letterSpacing: 6 }]}
                autoFocus
              />
              <Pressable
                onPress={() => setConsent((c) => !c)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
              >
                <Ionicons
                  name={consent ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={consent ? colors.secondary : colors.muted}
                />
                <HsText variant="caption" color={colors.muted} style={{ flex: 1 }}>
                  I consent to share only masked verification status with Hopstay.
                </HsText>
              </Pressable>
              {error ? (
                <HsText variant="caption" color={colors.error}>
                  {error}
                </HsText>
              ) : null}
              <Pressable onPress={handleVerifyOtp} disabled={busy} style={styles.greenBtn}>
                {busy ? (
                  <ActivityIndicator color={colors.inkInverse} />
                ) : (
                  <HsText variant="label" color={colors.inkInverse}>
                    Verify identity
                  </HsText>
                )}
              </Pressable>
            </View>
          ) : null}

          {step === 'DL' ? (
            <View style={{ gap: 12 }}>
              <View style={[styles.infoBox, { backgroundColor: colors.secondarySoft }]}>
                <HsText variant="caption" color={colors.secondarySoftInk}>
                  Identity verified · Add valid Indian Driving Licence
                </HsText>
              </View>
              <TextInput
                value={dlNumber}
                onChangeText={(v) => setDlNumber(v.toUpperCase())}
                autoCapitalize="characters"
                placeholder="MH01 20210048291"
                placeholderTextColor={colors.muted}
                style={styles.inputMono}
              />
              <View style={styles.chipGrid}>
                {([
                  ['MCWG', '2-Wheeler'],
                  ['LMV', '4-Wheeler'],
                  ['BOTH', 'Both'],
                ] as const).map(([key, label]) => {
                  const active = dlClass === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setDlClass(key)}
                      style={[styles.selectChip, active && styles.selectChipDark]}
                    >
                      <HsText variant="label" color={active ? colors.inkInverse : colors.muted} style={{ fontSize: 12 }}>
                        {label}
                      </HsText>
                    </Pressable>
                  );
                })}
              </View>
              {error ? (
                <HsText variant="caption" color={colors.error}>
                  {error}
                </HsText>
              ) : null}
              <Pressable onPress={handleVerifyDl} disabled={busy} style={styles.greenBtn}>
                {busy ? (
                  <ActivityIndicator color={colors.inkInverse} />
                ) : (
                  <HsText variant="label" color={colors.inkInverse}>
                    Verify Driving Licence
                  </HsText>
                )}
              </Pressable>
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ==================== RAZORPAY-STYLE PAYMENT MODAL ==================== */
export function PaymentModal({
  visible,
  title,
  subtitle,
  amountPaise,
  onPaid,
  onClose,
}: {
  visible: boolean;
  title: string;
  subtitle: string;
  amountPaise: number;
  onPaid: (method: PaymentMethod) => void;
  onClose: () => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('aarav@okhdfcbank');
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onPaid(method);
    }, 800);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={processing ? () => {} : onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={processing ? undefined : onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="caption" color={colors.secondary}>
                Simulated Secure Checkout
              </HsText>
              <HsText variant="heading" numberOfLines={1}>
                {title}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                {subtitle}
              </HsText>
            </View>
            <Pressable onPress={onClose} disabled={processing} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <View style={{ gap: 8 }}>
            {([
              ['UPI', 'UPI (GPay · PhonePe · Paytm)', 'phone-portrait-outline'],
              ['CARD', 'Credit / Debit Card', 'card-outline'],
              ['NETBANKING', 'Netbanking (HDFC · ICICI · SBI)', 'business-outline'],
            ] as const).map(([key, label, icon]) => {
              const active = method === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setMethod(key)}
                  style={[styles.payRow, active && styles.payRowActive]}
                >
                  <Ionicons name={icon} size={18} color={active ? colors.primary : colors.muted} />
                  <HsText variant="label" style={{ flex: 1 }}>
                    {label}
                  </HsText>
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={active ? colors.primary : colors.border}
                  />
                </Pressable>
              );
            })}
          </View>

          {method === 'UPI' ? (
            <TextInput
              value={upiId}
              onChangeText={setUpiId}
              placeholder="name@okhdfcbank"
              placeholderTextColor={colors.muted}
              style={[styles.inputMono, { marginTop: 10 }]}
            />
          ) : null}

          <Pressable
            onPress={handlePay}
            disabled={processing}
            style={[styles.primaryBtn, { marginTop: 14 }]}
          >
            {processing ? (
              <ActivityIndicator color={colors.inkInverse} />
            ) : (
              <HsText variant="label" color={colors.inkInverse}>
                {`Pay ${formatPaiseInr(amountPaise)} now`}
              </HsText>
            )}
          </Pressable>
          <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center', marginTop: 8 }}>
            No real money is charged. Connect Razorpay SDK when live APIs go live.
          </HsText>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ==================== GST TAX INVOICE MODAL (Native Share) ==================== */
export function TaxInvoiceModal({
  visible,
  stayBooking,
  rideBooking,
  onClose,
}: {
  visible: boolean;
  stayBooking?: BookingRecord;
  rideBooking?: VehicleEnquiryRecord;
  onClose: () => void;
}) {
  const isStay = Boolean(stayBooking);
  const ref = stayBooking?.bookingRef ?? rideBooking?.bookingRef ?? 'HOP';
  const paymentRef = stayBooking?.paymentRef ?? rideBooking?.paymentRef ?? 'PAY-DEMO';
  const paymentMethod = stayBooking?.paymentMethod ?? rideBooking?.paymentMethod ?? 'UPI';
  const gstTotal = stayBooking ? stayBooking.gstPaise : 0;
  const cgst = Math.trunc(gstTotal / 2);
  const sgst = gstTotal - cgst;
  const slab = stayBooking?.gstSlabPercent ?? 12;

  const handleShare = async () => {
    const lines = stayBooking
      ? [
          `Hopstay Tax Invoice (${stayBooking.bookingRef})`,
          stayBooking.stayTitle,
          `${formatShortDate(stayBooking.checkIn)} – ${formatShortDate(stayBooking.checkOut)} (${stayBooking.nights}N)`,
          `Base: ${formatPaiseInr(stayBooking.baseAmountPaise)}`,
          `Cleaning: ${formatPaiseInr(stayBooking.cleaningFeePaise)}`,
          `Service Fee: ${formatPaiseInr(stayBooking.serviceFeePaise)}`,
          `CGST+SGST (${slab}%): ${formatPaiseInr(stayBooking.gstPaise)}`,
          stayBooking.discountPaise ? `Promo (${stayBooking.promoCode}): -${formatPaiseInr(stayBooking.discountPaise)}` : '',
          `Total Paid (${paymentMethod} · ${paymentRef}): ${formatPaiseInr(stayBooking.totalAmountPaise)}`,
        ]
      : rideBooking
      ? [
          `Hopstay Rental Invoice (${rideBooking.bookingRef})`,
          `${rideBooking.vehicleTitle} (${rideBooking.registrationPlate})`,
          `${formatShortDate(rideBooking.pickupDate)} → ${formatShortDate(rideBooking.returnDate)} (${rideBooking.days}d)`,
          `Rental: ${formatPaiseInr(rideBooking.dailyRatePaise * rideBooking.days)}`,
          rideBooking.discountPaise ? `Promo (${rideBooking.promoCode}): -${formatPaiseInr(rideBooking.discountPaise)}` : '',
          `Security Deposit (Refundable): ${formatPaiseInr(rideBooking.securityDepositPaise)}`,
          `Total Charged (${paymentMethod} · ${paymentRef}): ${formatPaiseInr(rideBooking.totalAmountPaise + rideBooking.securityDepositPaise)}`,
        ]
      : [];
    await Share.share({ message: lines.filter(Boolean).join('\n') });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading">Tax Invoice</HsText>
              <HsText variant="mono" color={colors.muted} style={{ fontSize: 11 }}>
                {`${ref} · ${paymentRef} (${paymentMethod})`}
              </HsText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <View style={styles.infoBox}>
            <HsText variant="label">Hopstay Hospitality Pvt. Ltd.</HsText>
            <HsText variant="caption" color={colors.muted}>
              {`SAC: ${isStay ? '996311 (Short-term Stay)' : '996601 (Vehicle Rental)'} · GSTIN: 27AABCH1234F1Z5 (Demo)`}
            </HsText>
          </View>

          {stayBooking ? (
            <View style={{ gap: 6, marginTop: 12 }}>
              <HsText variant="subheading">{stayBooking.stayTitle}</HsText>
              <InvRow label="Accommodation base" val={formatPaiseInr(stayBooking.baseAmountPaise)} />
              <InvRow label="Cleaning fee" val={formatPaiseInr(stayBooking.cleaningFeePaise)} />
              <InvRow label="Service fee (5%)" val={formatPaiseInr(stayBooking.serviceFeePaise)} />
              {stayBooking.discountPaise ? (
                <InvRow label={`Promo (${stayBooking.promoCode})`} val={`-${formatPaiseInr(stayBooking.discountPaise)}`} />
              ) : null}
              <InvRow label={`CGST (${slab / 2}%)`} val={formatPaiseInr(cgst)} />
              <InvRow label={`SGST (${slab / 2}%)`} val={formatPaiseInr(sgst)} />
              <View style={styles.divider} />
              <InvRow label="Total Paid" val={formatPaiseInr(stayBooking.totalAmountPaise)} bold />
            </View>
          ) : rideBooking ? (
            <View style={{ gap: 6, marginTop: 12 }}>
              <HsText variant="subheading">{`${rideBooking.vehicleTitle} (${rideBooking.registrationPlate})`}</HsText>
              <InvRow label="Rental charge" val={formatPaiseInr(rideBooking.dailyRatePaise * rideBooking.days)} />
              {rideBooking.discountPaise ? (
                <InvRow label={`Promo (${rideBooking.promoCode})`} val={`-${formatPaiseInr(rideBooking.discountPaise)}`} />
              ) : null}
              <InvRow label="Refundable security deposit" val={formatPaiseInr(rideBooking.securityDepositPaise)} />
              <View style={styles.divider} />
              <InvRow
                label="Total Charged"
                val={formatPaiseInr(rideBooking.totalAmountPaise + rideBooking.securityDepositPaise)}
                bold
              />
            </View>
          ) : null}

          <Pressable onPress={handleShare} style={[styles.darkBtn, { marginTop: 16 }]}>
            <Ionicons name="share-outline" size={18} color={colors.inkInverse} />
            <HsText variant="label" color={colors.inkInverse}>
              Share / Save Receipt
            </HsText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function InvRow({ label, val, bold }: { label: string; val: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <HsText variant={bold ? 'subheading' : 'caption'} color={bold ? colors.ink : colors.muted}>
        {label}
      </HsText>
      <HsText variant={bold ? 'monoBold' : 'mono'} color={colors.ink}>
        {val}
      </HsText>
    </View>
  );
}

/* ==================== RATE & REVIEW MODAL ==================== */
export function ReviewModal({
  visible,
  title,
  onSubmit,
  onClose,
}: {
  visible: boolean;
  title: string;
  onSubmit: (rating: number, comment: string) => void;
  onClose: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading">Rate & review</HsText>
              <HsText variant="caption" color={colors.muted}>
                {title}
              </HsText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 10 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                <Ionicons
                  name={n <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color={n <= rating ? '#F59E0B' : colors.border}
                />
              </Pressable>
            ))}
          </View>

          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Share how the stay, host, or ride handover went..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={3}
            style={[styles.inputMono, { minHeight: 88, textAlignVertical: 'top', fontFamily: fonts.body }]}
          />

          <Pressable
            onPress={() => {
              onSubmit(rating, comment);
              setComment('');
            }}
            style={[styles.primaryBtn, { marginTop: 14 }]}
          >
            <HsText variant="label" color={colors.inkInverse}>
              Submit review
            </HsText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ==================== IN-APP HOST <-> GUEST CHAT MODAL ==================== */
export function ChatModal({
  visible,
  subjectTitle,
  viewerRole,
  messages,
  onSend,
  onClose,
}: {
  visible: boolean;
  subjectTitle: string;
  viewerRole: 'TRAVELLER' | 'PARTNER';
  messages: ChatMessage[];
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const quickReplies =
    viewerRole === 'TRAVELLER'
      ? ["What's the check-in process?", 'Is the scooty ready?', 'Parking available?']
      : ['Gate code is 4412.', 'Ride is fueled at the bay.', 'Happy to help!'];

  const submit = (text?: string) => {
    const val = (text ?? draft).trim();
    if (!val) return;
    onSend(val);
    if (!text) setDraft('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { maxHeight: '82%', paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading" numberOfLines={1}>
                {subjectTitle}
              </HsText>
              <HsText variant="caption" color={colors.muted}>
                {viewerRole === 'TRAVELLER' ? 'Direct message with host' : 'Reply to guest'}
              </HsText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView style={styles.chatList} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
            {messages.length === 0 ? (
              <HsText variant="caption" color={colors.muted} style={{ textAlign: 'center', marginVertical: 20 }}>
                No messages yet. Tap a quick reply below to start.
              </HsText>
            ) : (
              messages.map((m) => {
                const mine = m.sender === viewerRole;
                return (
                  <View key={m.id} style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
                    <HsText variant="caption" color={mine ? colors.inkInverse : colors.ink}>
                      {m.text}
                    </HsText>
                  </View>
                );
              })
            )}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
            {quickReplies.map((q) => (
              <Pressable key={q} onPress={() => submit(q)} style={styles.quickChip}>
                <HsText variant="caption" color={colors.ink}>
                  {q}
                </HsText>
              </Pressable>
            ))}
          </ScrollView>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Write a message..."
              placeholderTextColor={colors.muted}
              style={[styles.inputMono, { flex: 1, fontFamily: fonts.body, borderRadius: radii.pill }]}
            />
            <Pressable onPress={() => submit()} style={styles.sendBtn} accessibilityLabel="Send message">
              <Ionicons name="send" size={18} color={colors.inkInverse} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ==================== PARTNER BLOCKED DATES MODAL ==================== */
export function BlockedDatesModal({
  visible,
  stayTitle,
  blockedDates,
  onToggle,
  onClose,
}: {
  visible: boolean;
  stayTitle: string;
  blockedDates: string[];
  onToggle: (isoDate: string) => void;
  onClose: () => void;
}) {
  const today = todayIsoDate();
  const days = Array.from({ length: 21 }, (_, idx) => addDaysIso(today, idx));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <HsText variant="heading">Blocked dates</HsText>
              <HsText variant="caption" color={colors.muted}>
                {`${stayTitle} · Tap to block/unblock`}
              </HsText>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <View style={styles.dateGrid}>
            {days.map((iso) => {
              const blocked = blockedDates.includes(iso);
              return (
                <Pressable
                  key={iso}
                  onPress={() => onToggle(iso)}
                  style={[styles.dateCell, blocked && styles.dateCellBlocked]}
                >
                  <HsText variant="monoBold" color={blocked ? colors.error : colors.ink} style={{ fontSize: 11 }}>
                    {formatShortDate(iso)}
                  </HsText>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={onClose} style={[styles.darkBtn, { marginTop: 14 }]}>
            <HsText variant="label" color={colors.inkInverse}>
              Done
            </HsText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(27,28,26,0.58)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.xl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  greenIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipGrid: { flexDirection: 'row', gap: 8 },
  selectChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectChipGreen: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondarySoft,
  },
  selectChipDark: {
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  inputMono: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    backgroundColor: colors.canvas,
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.ink,
  },
  infoBox: {
    backgroundColor: colors.surfaceLow,
    borderRadius: radii.md,
    padding: 12,
    gap: 2,
  },
  greenBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.canvas,
  },
  payRowActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  divider: { height: 1, backgroundColor: colors.borderSubtle, marginVertical: 6 },
  chatList: {
    maxHeight: 240,
    backgroundColor: colors.canvas,
    borderRadius: radii.md,
    paddingHorizontal: 10,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  bubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.ink,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderBottomLeftRadius: 4,
  },
  quickChip: {
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateCell: {
    width: '31%',
    minHeight: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateCellBlocked: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
});
