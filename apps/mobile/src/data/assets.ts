import { ImageSourcePropType } from 'react-native';
import { ImageRef } from '../types/models';

export const BUNDLED_IMAGES = {
  goa: require('../../assets/images/goa_beach_villa_1798179168134.jpg') as ImageSourcePropType,
  manali: require('../../assets/images/manali_mountain_cabin_1798179168174.jpg') as ImageSourcePropType,
  jaipur: require('../../assets/images/jaipur_heritage_haveli_1798179168958.jpg') as ImageSourcePropType,
  udaipur: require('../../assets/images/udaipur_lakeside_suite_1798179169869.jpg') as ImageSourcePropType,
  coorg: require('../../assets/images/coorg_coffee_estate_1798179168529.jpg') as ImageSourcePropType,
  scooter: require('../../assets/images/india_coastal_scooter_1798179169922.jpg') as ImageSourcePropType,
};

export type BundledImageKey = keyof typeof BUNDLED_IMAGES;

export function resolveImageSource(ref: ImageRef | undefined, fallbackKey: BundledImageKey = 'goa'): ImageSourcePropType {
  if (!ref) return BUNDLED_IMAGES[fallbackKey];
  if (typeof ref === 'number') return ref;
  if (typeof ref === 'string') {
    if (ref in BUNDLED_IMAGES) {
      return BUNDLED_IMAGES[ref as BundledImageKey];
    }
    if (
      ref.startsWith('file://') ||
      ref.startsWith('content://') ||
      ref.startsWith('ph://') ||
      ref.startsWith('http://') ||
      ref.startsWith('https://') ||
      ref.startsWith('data:image/')
    ) {
      return { uri: ref };
    }
    return BUNDLED_IMAGES[fallbackKey];
  }
  return ref;
}

export const HERO_SLIDES = [
  { city: 'Goa', caption: 'Sunlit coastal villas with scooties ready', image: BUNDLED_IMAGES.goa },
  { city: 'Manali', caption: 'Cedar mountain cabins in the Himalayas', image: BUNDLED_IMAGES.manali },
  { city: 'Jaipur', caption: 'Restored pink-city courtyard havelis', image: BUNDLED_IMAGES.jaipur },
  { city: 'Udaipur', caption: 'Lakeside suites with golden terrace views', image: BUNDLED_IMAGES.udaipur },
];
