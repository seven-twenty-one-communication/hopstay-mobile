import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, maxWidths, radii, shadows, spacing } from '../theme/tokens';
import { HERO_SLIDES } from '../data/assets';
import { isValidIndianPhone } from '../data/money';
import { useHopstay } from '../state/HopstayContext';
import { HsText } from '../components/Primitives';

export function WelcomeAuthScreen({ asModal = false, onClose }: { asModal?: boolean; onClose?: () => void }) {
  const insets = useSafeAreaInsets();
  const { signInWithPhone, continueAsGuest } = useHopstay();

  const [slideIdx, setSlideIdx] = useState(0);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [consent, setConsent] = useState(true);
  const [resendTimer, setResendTimer] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const activeSlide = HERO_SLIDES[slideIdx];
  const phoneDigits = phone.replace(/\D/g, '').slice(0, 10);

  const handleRequestOtp = () => {
    setError(null);
    if (!isValidIndianPhone(phoneDigits)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (!consent) {
      setError('Please accept the Terms & Privacy Policy to continue.');
      return;
    }
    setOtpStep(true);
    setOtp('');
    setResendTimer(30);
  };

  const handleVerifyOtp = () => {
    setError(null);
    const cleaned = otp.replace(/\D/g, '');
    if (cleaned.length < 4) {
      setError('Enter the 4- or 6-digit OTP (use 1234 for instant demo).');
      return;
    }
    signInWithPhone(phoneDigits, name);
    onClose?.();
  };

  return (
    <View style={styles.root}>
      {/* Sunlit destination hero */}
      <View style={styles.heroWrap}>
        <Image source={activeSlide.image} style={styles.heroImg} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(27,28,26,0.28)', 'rgba(27,28,26,0.08)', 'rgba(27,28,26,0.72)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.heroTopRow, { paddingTop: Math.max(insets.top, 16) }]}>
          <View style={styles.brandBadge}>
            <View style={styles.brandDot} />
            <HsText variant="heading" color={colors.inkInverse} style={{ fontSize: 18 }}>
              Hopstay
            </HsText>
          </View>
          {asModal && onClose ? (
            <Pressable
              onPress={onClose}
              style={styles.modalClose}
              accessibilityLabel="Close sign in"
              hitSlop={8}
            >
              <Ionicons name="close" size={22} color={colors.inkInverse} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.heroCaption}>
          <HsText variant="caption" color="rgba(255,255,255,0.85)" style={{ letterSpacing: 1.2 }}>
            STAY · EXPLORE · RIDE
          </HsText>
          <HsText variant="display" color={colors.inkInverse}>
            {activeSlide.city}
          </HsText>
          <HsText variant="body" color="rgba(255,255,255,0.9)">
            {activeSlide.caption}
          </HsText>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollInner,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.authCard, shadows.pill]}>
            <HsText variant="heading" style={{ marginBottom: 4 }}>
              {otpStep ? 'Enter verification code' : 'Welcome to Hopstay'}
            </HsText>
            <HsText variant="caption" color={colors.muted} style={{ marginBottom: 16 }}>
              {otpStep
                ? `Sent to +91 ${phoneDigits}. Demo accepts any 4–6 digits.`
                : 'One login for Traveller & Partner mode. No Aadhaar/PAN required to sign up.'}
            </HsText>

            {!otpStep ? (
              <>
                <HsText variant="label" style={styles.fieldLabel}>
                  Your name (optional)
                </HsText>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Aarav Sharma"
                  placeholderTextColor={colors.muted}
                  style={styles.inputBox}
                  testID="auth_name_input"
                />

                <HsText variant="label" style={[styles.fieldLabel, { marginTop: 12 }]}>
                  Indian mobile number
                </HsText>
                <View style={styles.phoneRow}>
                  <View style={styles.countryCode}>
                    <HsText variant="monoBold">+91</HsText>
                  </View>
                  <TextInput
                    value={phoneDigits}
                    onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    placeholderTextColor={colors.muted}
                    keyboardType="phone-pad"
                    maxLength={10}
                    style={[styles.inputBox, styles.monoInput, { flex: 1 }]}
                    testID="auth_phone_input"
                  />
                </View>

                <Pressable
                  onPress={() => setConsent((c) => !c)}
                  style={styles.consentRow}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: consent }}
                  testID="auth_consent_checkbox"
                >
                  <Ionicons
                    name={consent ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={consent ? colors.primary : colors.muted}
                  />
                  <HsText variant="caption" color={colors.muted} style={{ flex: 1 }}>
                    I agree to Hopstay Terms, Guest Cancellation Policy, and local yellow-plate ride guidelines.
                  </HsText>
                </Pressable>

                {error ? (
                  <View style={styles.errorBox}>
                    <HsText variant="caption" color={colors.error}>
                      {error}
                    </HsText>
                  </View>
                ) : null}

                <Pressable
                  onPress={handleRequestOtp}
                  style={styles.primaryBtn}
                  android_ripple={{ color: colors.primaryPressed }}
                  testID="auth_request_otp_btn"
                >
                  <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 15 }}>
                    Send OTP
                  </HsText>
                </Pressable>
              </>
            ) : (
              <>
                <HsText variant="label" style={styles.fieldLabel}>
                  4 or 6-digit OTP
                </HsText>
                <TextInput
                  value={otp}
                  onChangeText={(v) => setOtp(v.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • •"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.inputBox, styles.otpInput]}
                  autoFocus
                  testID="auth_otp_input"
                />

                <View style={styles.otpMetaRow}>
                  <Pressable onPress={() => setOtpStep(false)} hitSlop={8}>
                    <HsText variant="caption" color={colors.primary}>
                      Change number
                    </HsText>
                  </Pressable>
                  <Pressable
                    disabled={resendTimer > 0}
                    onPress={() => setResendTimer(30)}
                    hitSlop={8}
                  >
                    <HsText
                      variant="mono"
                      color={resendTimer > 0 ? colors.muted : colors.primary}
                      style={{ fontSize: 12 }}
                    >
                      {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                    </HsText>
                  </Pressable>
                </View>

                {error ? (
                  <View style={styles.errorBox}>
                    <HsText variant="caption" color={colors.error}>
                      {error}
                    </HsText>
                  </View>
                ) : null}

                <Pressable
                  onPress={handleVerifyOtp}
                  style={styles.primaryBtn}
                  android_ripple={{ color: colors.primaryPressed }}
                  testID="auth_verify_otp_btn"
                >
                  <HsText variant="label" color={colors.inkInverse} style={{ fontSize: 15 }}>
                    Verify & continue
                  </HsText>
                </Pressable>
              </>
            )}

            {!asModal ? (
              <Pressable
                onPress={continueAsGuest}
                style={styles.guestBtn}
                testID="auth_guest_btn"
              >
                <HsText variant="label" color={colors.ink}>
                  Continue as Guest
                </HsText>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  heroWrap: {
    height: '38%',
    minHeight: 240,
    maxHeight: 360,
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroTopRow: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(27,28,26,0.42)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  modalClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(27,28,26,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCaption: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 34,
    gap: 2,
  },
  scrollInner: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginTop: -24,
  },
  authCard: {
    width: '100%',
    maxWidth: maxWidths.auth,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  fieldLabel: {
    marginBottom: 6,
  },
  inputBox: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.canvas,
  },
  monoInput: {
    fontFamily: fonts.mono,
    letterSpacing: 0.6,
  },
  otpInput: {
    fontFamily: fonts.monoBold,
    fontSize: 22,
    letterSpacing: 8,
    textAlign: 'center',
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  countryCode: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 14,
  },
  otpMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  errorBox: {
    marginTop: 12,
    backgroundColor: colors.errorSoft,
    padding: 10,
    borderRadius: radii.md,
  },
  primaryBtn: {
    marginTop: 16,
    minHeight: 50,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestBtn: {
    marginTop: 10,
    minHeight: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
