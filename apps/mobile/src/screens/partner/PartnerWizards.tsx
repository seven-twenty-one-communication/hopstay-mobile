import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, maxWidths, radii, spacing } from '../../theme/tokens';
import { AMENITY_OPTIONS, CITIES } from '../../data/catalog';
import { formatPaiseInr, paiseToRupeesRounded, rupeesToPaise } from '../../data/money';
import {
  GuideType,
  HostListingRecord,
  PartnerGuideRecord,
  PartnerVehicleRecord,
  StayCategory,
  VehicleType,
} from '../../types/models';
import { resolveImageSource } from '../../data/assets';
import { HsText } from '../../components/Primitives';

/**
 * Full-resolution multi-photo picker (quality: 1 — never lossy compress uploads).
 */
async function pickFullResPhotos(multiple = true): Promise<string[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: multiple,
    quality: 1, // Preserve full original resolution
    exif: false,
  });
  if (result.canceled || !result.assets) return [];
  return result.assets.map((a) => a.uri).filter(Boolean);
}

/* ==================== 4-STEP STAY WIZARD ==================== */
export function StayWizardModal({
  visible,
  editing,
  onClose,
  onSave,
}: {
  visible: boolean;
  editing?: HostListingRecord | null;
  onClose: () => void;
  onSave: (payload: Omit<HostListingRecord, 'id' | 'createdAt'> & { id?: string }) => void;
}) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [propertyType, setPropertyType] = useState(editing?.propertyType ?? 'Entire villa');
  const [cityName, setCityName] = useState(editing?.cityName ?? 'Goa');
  const [category, setCategory] = useState<StayCategory>(editing?.category ?? 'BEACHFRONT');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [priceRupees, setPriceRupees] = useState(
    editing ? String(paiseToRupeesRounded(editing.nightlyPricePaise)) : '5500'
  );
  const [bedrooms, setBedrooms] = useState(editing?.bedrooms ?? 2);
  const [maxGuests, setMaxGuests] = useState(editing?.maxGuests ?? 4);
  const [amenities, setAmenities] = useState<string[]>(
    editing?.amenities ?? ['High-speed Wi-Fi', 'AC']
  );
  const [photoUris, setPhotoUris] = useState<string[]>(editing?.photoUris ?? []);

  const stepTitles = ['Basics', 'Pricing & capacity', 'Amenities & photos', 'Review & publish'];

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handlePickPhotos = async () => {
    const picked = await pickFullResPhotos(true);
    if (picked.length > 0) setPhotoUris((prev) => [...prev, ...picked]);
  };

  const handlePublish = () => {
    const numericRupees = Math.max(500, Number(priceRupees.replace(/\D/g, '')) || 5500);
    onSave({
      id: editing?.id,
      title: title.trim() || `${cityName} Boutique Stay`,
      propertyType,
      cityName,
      category,
      description: description.trim(),
      nightlyPricePaise: rupeesToPaise(numericRupees),
      bedrooms,
      maxGuests,
      amenities,
      photoUris,
      status: 'LIVE',
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={8}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <HsText variant="subheading">
              {editing ? 'Edit stay' : 'Add a stay'}
            </HsText>
            <HsText variant="caption" color={colors.muted}>
              {`Step ${step + 1} of 4 · ${stepTitles[step]}`}
            </HsText>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / 4) * 100}%` }]} />
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {step === 0 ? (
              <View style={styles.formStack}>
                <HsText variant="label">Listing title</HsText>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g. Assagao Laterite Courtyard Villa"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />

                <HsText variant="label">City</HsText>
                <View style={styles.chipWrap}>
                  {CITIES.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => setCityName(c)}
                      style={[styles.chip, cityName === c && styles.chipActive]}
                    >
                      <HsText variant="caption" color={cityName === c ? colors.inkInverse : colors.ink}>
                        {c}
                      </HsText>
                    </Pressable>
                  ))}
                </View>

                <HsText variant="label">Property type</HsText>
                <View style={styles.chipWrap}>
                  {['Entire villa', 'Mountain cabin', 'Heritage haveli', 'Boutique studio', 'Estate bungalow'].map((pt) => (
                    <Pressable
                      key={pt}
                      onPress={() => setPropertyType(pt)}
                      style={[styles.chip, propertyType === pt && styles.chipActive]}
                    >
                      <HsText variant="caption" color={propertyType === pt ? colors.inkInverse : colors.ink}>
                        {pt}
                      </HsText>
                    </Pressable>
                  ))}
                </View>

                <HsText variant="label">Category</HsText>
                <View style={styles.chipWrap}>
                  {(['BEACHFRONT', 'HERITAGE', 'HILL_RETREAT', 'WORKATION', 'ESTATES', 'FAMILY'] as StayCategory[]).map((cat) => (
                    <Pressable
                      key={cat}
                      onPress={() => setCategory(cat)}
                      style={[styles.chip, category === cat && styles.chipActive]}
                    >
                      <HsText variant="caption" color={category === cat ? colors.inkInverse : colors.ink}>
                        {cat.replace('_', ' ')}
                      </HsText>
                    </Pressable>
                  ))}
                </View>

                <HsText variant="label">Description</HsText>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Describe the courtyard, light, views, and neighbourhood..."
                  placeholderTextColor={colors.muted}
                  style={[styles.input, styles.textArea]}
                  multiline
                />
              </View>
            ) : null}

            {step === 1 ? (
              <View style={styles.formStack}>
                <HsText variant="label">Nightly rate (INR ₹)</HsText>
                <TextInput
                  value={priceRupees}
                  onChangeText={(v) => setPriceRupees(v.replace(/\D/g, ''))}
                  keyboardType="number-pad"
                  style={[styles.input, { fontFamily: fonts.monoBold, fontSize: 18 }]}
                />
                <HsText variant="caption" color={colors.muted}>
                  {`Stored as integer paise: ${rupeesToPaise(Number(priceRupees) || 0)} paise`}
                </HsText>

                <View style={styles.stepperRow}>
                  <HsText variant="label">Bedrooms</HsText>
                  <View style={styles.stepper}>
                    <Pressable onPress={() => setBedrooms((b) => Math.max(1, b - 1))} style={styles.stepBtn}>
                      <Ionicons name="remove" size={18} color={colors.ink} />
                    </Pressable>
                    <HsText variant="monoBold" style={{ minWidth: 28, textAlign: 'center' }}>{bedrooms}</HsText>
                    <Pressable onPress={() => setBedrooms((b) => Math.min(12, b + 1))} style={styles.stepBtn}>
                      <Ionicons name="add" size={18} color={colors.ink} />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.stepperRow}>
                  <HsText variant="label">Max guests</HsText>
                  <View style={styles.stepper}>
                    <Pressable onPress={() => setMaxGuests((g) => Math.max(1, g - 1))} style={styles.stepBtn}>
                      <Ionicons name="remove" size={18} color={colors.ink} />
                    </Pressable>
                    <HsText variant="monoBold" style={{ minWidth: 28, textAlign: 'center' }}>{maxGuests}</HsText>
                    <Pressable onPress={() => setMaxGuests((g) => Math.min(20, g + 1))} style={styles.stepBtn}>
                      <Ionicons name="add" size={18} color={colors.ink} />
                    </Pressable>
                  </View>
                </View>
              </View>
            ) : null}

            {step === 2 ? (
              <View style={styles.formStack}>
                <HsText variant="label">Amenities</HsText>
                <View style={styles.chipWrap}>
                  {AMENITY_OPTIONS.map((a) => {
                    const active = amenities.includes(a);
                    return (
                      <Pressable
                        key={a}
                        onPress={() => toggleAmenity(a)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <HsText variant="caption" color={active ? colors.inkInverse : colors.ink}>
                          {a}
                        </HsText>
                      </Pressable>
                    );
                  })}
                </View>

                <HsText variant="label" style={{ marginTop: 12 }}>
                  Full-resolution photos (quality: 1)
                </HsText>
                <Pressable onPress={handlePickPhotos} style={styles.photoPickerBtn}>
                  <Ionicons name="images-outline" size={20} color={colors.primary} />
                  <HsText variant="label" color={colors.primary}>
                    Add photos from library
                  </HsText>
                </Pressable>
                {photoUris.length > 0 ? (
                  <View style={styles.photoGrid}>
                    {photoUris.map((uri, idx) => (
                      <View key={`${uri}_${idx}`} style={styles.photoThumbWrap}>
                        <Image source={resolveImageSource(uri)} style={styles.photoThumb} />
                        <Pressable
                          onPress={() => setPhotoUris((prev) => prev.filter((_, i) => i !== idx))}
                          style={styles.removePhotoBtn}
                        >
                          <Ionicons name="close" size={14} color={colors.inkInverse} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {step === 3 ? (
              <View style={styles.reviewCard}>
                <HsText variant="heading">{title.trim() || `${cityName} Boutique Stay`}</HsText>
                <HsText variant="caption" color={colors.muted}>
                  {`${propertyType} · ${cityName} · ${bedrooms} BR · Up to ${maxGuests} guests`}
                </HsText>
                <HsText variant="monoBold" color={colors.primary} style={{ fontSize: 18, marginTop: 4 }}>
                  {`${formatPaiseInr(rupeesToPaise(Number(priceRupees) || 5500))} / night`}
                </HsText>
                <HsText variant="caption" color={colors.muted}>
                  {`${amenities.length} amenities · ${photoUris.length} uploaded photo(s)`}
                </HsText>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <Pressable
            onPress={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
            style={styles.secondaryBtn}
          >
            <HsText variant="label">{step === 0 ? 'Cancel' : 'Back'}</HsText>
          </Pressable>
          <Pressable
            onPress={() => (step === 3 ? handlePublish() : setStep((s) => s + 1))}
            style={styles.primaryBtn}
          >
            <HsText variant="label" color={colors.inkInverse}>
              {step === 3 ? 'Publish live' : 'Next'}
            </HsText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/* ==================== 4-STEP RIDE WIZARD ==================== */
export function RideWizardModal({
  visible,
  editing,
  preLinkedStayId,
  stays,
  onClose,
  onSave,
}: {
  visible: boolean;
  editing?: PartnerVehicleRecord | null;
  preLinkedStayId?: string | null;
  stays: Array<{ id: string; title: string; cityName: string }>;
  onClose: () => void;
  onSave: (payload: Omit<PartnerVehicleRecord, 'id' | 'createdAt'> & { id?: string }) => void;
}) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [vehicleType, setVehicleType] = useState<VehicleType>(editing?.vehicleType ?? 'SCOOTER');
  const [cityName, setCityName] = useState(editing?.cityName ?? 'Goa');
  const [registrationPlate, setRegistrationPlate] = useState(editing?.registrationPlate ?? 'GA 03 Z 9012');
  const [commercialPlate, setCommercialPlate] = useState(editing?.commercialPlate ?? true);
  const [pickupHubLabel, setPickupHubLabel] = useState(editing?.pickupHubLabel ?? 'Main hub gate');
  const [rateRupees, setRateRupees] = useState(
    editing ? String(paiseToRupeesRounded(editing.dailyRatePaise)) : '500'
  );
  const [depositRupees, setDepositRupees] = useState(
    editing ? String(paiseToRupeesRounded(editing.securityDepositPaise)) : '1000'
  );
  const [helmets, setHelmets] = useState(editing?.helmetsIncluded ?? 2);
  const [linkedStayId, setLinkedStayId] = useState<string | null>(
    editing ? editing.linkedStayId : preLinkedStayId ?? null
  );
  const [photoUris, setPhotoUris] = useState<string[]>(editing?.photoUris ?? []);

  const stepTitles = ['Basics', 'Plate, pickup & pricing', 'Photos & stay link', 'Review & publish'];

  const handlePickPhotos = async () => {
    const picked = await pickFullResPhotos(true);
    if (picked.length > 0) setPhotoUris((prev) => [...prev, ...picked]);
  };

  const handleSave = () => {
    onSave({
      id: editing?.id,
      title: title.trim() || (vehicleType === 'CAR' ? 'Self-Drive Hatchback' : 'Honda Activa 6G'),
      vehicleType,
      cityName,
      registrationPlate: registrationPlate.trim().toUpperCase() || 'GA 03 Z 0000',
      commercialPlate,
      pickupHubLabel: pickupHubLabel.trim() || `${cityName} Central Hub`,
      dailyRatePaise: rupeesToPaise(Math.max(100, Number(rateRupees.replace(/\D/g, '')) || 500)),
      securityDepositPaise: rupeesToPaise(Math.max(0, Number(depositRupees.replace(/\D/g, '')) || 1000)),
      helmetsIncluded: vehicleType === 'CAR' ? 0 : helmets,
      photoUris,
      linkedStayId,
      status: 'LIVE',
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={8}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <HsText variant="subheading">
              {editing ? 'Edit ride' : 'Add a ride'}
            </HsText>
            <HsText variant="caption" color={colors.muted}>
              {`Step ${step + 1} of 4 · ${stepTitles[step]}`}
            </HsText>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / 4) * 100}%`, backgroundColor: colors.secondary }]} />
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {step === 0 ? (
              <View style={styles.formStack}>
                <HsText variant="label">Vehicle model</HsText>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g. Honda Activa 6G / Thar 4x4"
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />

                <HsText variant="label">Vehicle type</HsText>
                <View style={styles.chipWrap}>
                  {(['SCOOTER', 'BIKE', 'CAR'] as VehicleType[]).map((t) => (
                    <Pressable
                      key={t}
                      onPress={() => setVehicleType(t)}
                      style={[styles.chip, vehicleType === t && styles.chipActive]}
                    >
                      <HsText variant="caption" color={vehicleType === t ? colors.inkInverse : colors.ink}>
                        {t}
                      </HsText>
                    </Pressable>
                  ))}
                </View>

                <HsText variant="label">City</HsText>
                <View style={styles.chipWrap}>
                  {CITIES.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => setCityName(c)}
                      style={[styles.chip, cityName === c && styles.chipActive]}
                    >
                      <HsText variant="caption" color={cityName === c ? colors.inkInverse : colors.ink}>
                        {c}
                      </HsText>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {step === 1 ? (
              <View style={styles.formStack}>
                <HsText variant="label">Registration plate</HsText>
                <TextInput
                  value={registrationPlate}
                  onChangeText={setRegistrationPlate}
                  autoCapitalize="characters"
                  style={[styles.input, { fontFamily: fonts.monoBold }]}
                />

                <View style={styles.stepperRow}>
                  <View style={{ flex: 1 }}>
                    <HsText variant="label">Commercial yellow plate</HsText>
                    <HsText variant="caption" color={colors.muted}>
                      Required for standalone rental vehicles in India
                    </HsText>
                  </View>
                  <Switch
                    value={commercialPlate}
                    onValueChange={setCommercialPlate}
                    trackColor={{ false: colors.border, true: colors.plateYellow }}
                    thumbColor={colors.ink}
                  />
                </View>

                <HsText variant="label">Pickup hub label</HsText>
                <TextInput
                  value={pickupHubLabel}
                  onChangeText={setPickupHubLabel}
                  style={styles.input}
                />

                <HsText variant="label">Daily rate (INR ₹)</HsText>
                <TextInput
                  value={rateRupees}
                  onChangeText={(v) => setRateRupees(v.replace(/\D/g, ''))}
                  keyboardType="number-pad"
                  style={[styles.input, { fontFamily: fonts.monoBold }]}
                />

                <HsText variant="label">Security deposit (INR ₹)</HsText>
                <TextInput
                  value={depositRupees}
                  onChangeText={(v) => setDepositRupees(v.replace(/\D/g, ''))}
                  keyboardType="number-pad"
                  style={[styles.input, { fontFamily: fonts.monoBold }]}
                />

                {vehicleType !== 'CAR' ? (
                  <View style={styles.stepperRow}>
                    <HsText variant="label">Helmets included</HsText>
                    <View style={styles.stepper}>
                      <Pressable onPress={() => setHelmets((h) => Math.max(0, h - 1))} style={styles.stepBtn}>
                        <Ionicons name="remove" size={18} color={colors.ink} />
                      </Pressable>
                      <HsText variant="monoBold">{helmets}</HsText>
                      <Pressable onPress={() => setHelmets((h) => Math.min(4, h + 1))} style={styles.stepBtn}>
                        <Ionicons name="add" size={18} color={colors.ink} />
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </View>
            ) : null}

            {step === 2 ? (
              <View style={styles.formStack}>
                <HsText variant="label">Link to a stay (optional)</HsText>
                <View style={{ gap: 8 }}>
                  <Pressable
                    onPress={() => setLinkedStayId(null)}
                    style={[styles.linkOption, linkedStayId === null && styles.linkOptionActive]}
                  >
                    <HsText variant="label">Standalone · City-wide</HsText>
                    <HsText variant="caption" color={colors.muted}>
                      Appears under Nearby Yellow-plate Local Vendors
                    </HsText>
                  </Pressable>
                  {stays.map((st) => (
                    <Pressable
                      key={st.id}
                      onPress={() => setLinkedStayId(st.id)}
                      style={[styles.linkOption, linkedStayId === st.id && styles.linkOptionActive]}
                    >
                      <HsText variant="label" numberOfLines={1}>{st.title}</HsText>
                      <HsText variant="caption" color={colors.secondary}>
                        {`${st.cityName} · On-site host ride`}
                      </HsText>
                    </Pressable>
                  ))}
                </View>

                <HsText variant="label" style={{ marginTop: 12 }}>
                  Vehicle photos (full resolution · quality: 1)
                </HsText>
                <Pressable onPress={handlePickPhotos} style={styles.photoPickerBtn}>
                  <Ionicons name="images-outline" size={20} color={colors.primary} />
                  <HsText variant="label" color={colors.primary}>
                    Add vehicle photos
                  </HsText>
                </Pressable>
                {photoUris.length > 0 ? (
                  <View style={styles.photoGrid}>
                    {photoUris.map((uri, idx) => (
                      <View key={`${uri}_${idx}`} style={styles.photoThumbWrap}>
                        <Image source={resolveImageSource(uri)} style={styles.photoThumb} />
                        <Pressable
                          onPress={() => setPhotoUris((prev) => prev.filter((_, i) => i !== idx))}
                          style={styles.removePhotoBtn}
                        >
                          <Ionicons name="close" size={14} color={colors.inkInverse} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {step === 3 ? (
              <View style={styles.reviewCard}>
                <HsText variant="heading">{title.trim() || vehicleType}</HsText>
                <HsText variant="mono" color={colors.muted}>{registrationPlate.toUpperCase()}</HsText>
                <HsText variant="monoBold" color={colors.secondary} style={{ fontSize: 18, marginTop: 4 }}>
                  {`${formatPaiseInr(rupeesToPaise(Number(rateRupees) || 500))} / day`}
                </HsText>
                <HsText variant="caption" color={colors.muted}>
                  {linkedStayId
                    ? `Linked to stay: ${stays.find((s) => s.id === linkedStayId)?.title ?? 'Host stay'}`
                    : 'Standalone · Yellow-plate city-wide'}
                </HsText>
              </View>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <Pressable
            onPress={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
            style={styles.secondaryBtn}
          >
            <HsText variant="label">{step === 0 ? 'Cancel' : 'Back'}</HsText>
          </Pressable>
          <Pressable
            onPress={() => (step === 3 ? handleSave() : setStep((s) => s + 1))}
            style={styles.primaryBtn}
          >
            <HsText variant="label" color={colors.inkInverse}>
              {step === 3 ? 'Publish ride' : 'Next'}
            </HsText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/* ==================== EXPLORE GUIDE FORM MODAL ==================== */
export function GuideFormModal({
  visible,
  editing,
  onClose,
  onSave,
}: {
  visible: boolean;
  editing?: PartnerGuideRecord | null;
  onClose: () => void;
  onSave: (payload: Omit<PartnerGuideRecord, 'id' | 'createdAt'> & { id?: string }) => void;
}) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState(editing?.title ?? '');
  const [guideType, setGuideType] = useState<GuideType>(editing?.guideType ?? 'SPOT');
  const [cityName, setCityName] = useState(editing?.cityName ?? 'Goa');
  const [categoryLabel, setCategoryLabel] = useState(editing?.categoryLabel ?? 'Local favourite');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [priceRupees, setPriceRupees] = useState(editing ? String(editing.priceRupees) : '0');
  const [publishLive, setPublishLive] = useState(editing ? editing.status === 'LIVE' : true);
  const [photoUris, setPhotoUris] = useState<string[]>(editing?.photoUris ?? []);

  const handlePickCover = async () => {
    const picked = await pickFullResPhotos(false);
    if (picked[0]) setPhotoUris([picked[0]]);
  };

  const handleSubmit = () => {
    onSave({
      id: editing?.id,
      title: title.trim() || `${cityName} Local Guide`,
      guideType,
      cityName,
      categoryLabel: categoryLabel.trim() || guideType,
      description: description.trim() || 'Partner recommended local highlight.',
      priceRupees: Math.max(0, Number(priceRupees.replace(/\D/g, '')) || 0),
      photoUris,
      linkedStayId: editing?.linkedStayId ?? null,
      status: publishLive ? 'LIVE' : 'PAUSED',
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={8}>
            <Ionicons name="close" size={22} color={colors.ink} />
          </Pressable>
          <HsText variant="subheading">{editing ? 'Edit Explore guide' : 'New Explore guide'}</HsText>
        </View>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <View style={styles.formStack}>
              <HsText variant="label">Type</HsText>
              <View style={styles.chipWrap}>
                {(['SPOT', 'DINING', 'EXPERIENCE'] as GuideType[]).map((gt) => (
                  <Pressable
                    key={gt}
                    onPress={() => setGuideType(gt)}
                    style={[styles.chip, guideType === gt && styles.chipActive]}
                  >
                    <HsText variant="caption" color={guideType === gt ? colors.inkInverse : colors.ink}>
                      {gt}
                    </HsText>
                  </Pressable>
                ))}
              </View>

              <HsText variant="label">Title</HsText>
              <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="e.g. Secret Sunset Cliff" placeholderTextColor={colors.muted} />

              <HsText variant="label">City</HsText>
              <View style={styles.chipWrap}>
                {CITIES.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setCityName(c)}
                    style={[styles.chip, cityName === c && styles.chipActive]}
                  >
                    <HsText variant="caption" color={cityName === c ? colors.inkInverse : colors.ink}>
                      {c}
                    </HsText>
                  </Pressable>
                ))}
              </View>

              <HsText variant="label">Category tag</HsText>
              <TextInput value={categoryLabel} onChangeText={setCategoryLabel} style={styles.input} />

              <HsText variant="label">Description</HsText>
              <TextInput value={description} onChangeText={setDescription} style={[styles.input, styles.textArea]} multiline />

              <HsText variant="label">Entry fee / price (₹, 0 = Free)</HsText>
              <TextInput
                value={priceRupees}
                onChangeText={(v) => setPriceRupees(v.replace(/\D/g, ''))}
                keyboardType="number-pad"
                style={[styles.input, { fontFamily: fonts.monoBold }]}
              />

              <Pressable onPress={handlePickCover} style={styles.photoPickerBtn}>
                <Ionicons name="image-outline" size={20} color={colors.primary} />
                <HsText variant="label" color={colors.primary}>
                  {photoUris.length > 0 ? 'Replace cover photo (full res)' : 'Pick cover photo (full res)'}
                </HsText>
              </Pressable>

              <View style={styles.stepperRow}>
                <HsText variant="label">Publish live to Home & Destination Guides</HsText>
                <Switch value={publishLive} onValueChange={setPublishLive} trackColor={{ true: colors.secondary }} />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <Pressable onPress={onClose} style={styles.secondaryBtn}>
            <HsText variant="label">Cancel</HsText>
          </Pressable>
          <Pressable onPress={handleSubmit} style={styles.primaryBtn}>
            <HsText variant="label" color={colors.inkInverse}>
              Save guide
            </HsText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBar: { height: 4, backgroundColor: colors.surfaceLow, width: '100%' },
  progressFill: { height: 4, backgroundColor: colors.primary },
  body: { padding: spacing.lg, maxWidth: maxWidths.narrow, width: '100%', alignSelf: 'center', paddingBottom: 36 },
  formStack: { gap: 12 },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  textArea: { minHeight: 88, textAlignVertical: 'top', paddingTop: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.surfaceLow },
  chipActive: { backgroundColor: colors.ink },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, gap: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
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
  photoPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoThumbWrap: { width: 84, height: 84, borderRadius: radii.md, overflow: 'hidden', position: 'relative' },
  photoThumb: { width: '100%', height: '100%' },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(27,28,26,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkOption: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
  },
  linkOptionActive: { borderColor: colors.secondary, backgroundColor: colors.secondarySoft },
  reviewCard: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    borderRadius: radii.xl,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    flex: 1.4,
    minHeight: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
